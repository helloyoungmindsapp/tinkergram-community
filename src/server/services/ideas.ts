import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { IDEA_CONSENT_STATUS } from "@/config/ideas";
import { fieldErrors, ideaSchema, submissionKeySchema } from "@/lib/validation";
import { env } from "../env";
import { checkUpload, type CheckedUpload } from "../files";
import { consumeRateLimit, looksLikeSpam, withLock } from "../guards";
import { IDEA_COLUMNS, col, ensureHeaderOnce, storage } from "../storage";
import { BAD_REQUEST, INVALID, SPAM, TOO_MANY, fail, istTimestamp, istYear, logError, type Result } from "./result";

const C = (name: (typeof IDEA_COLUMNS)[number]) => col(IDEA_COLUMNS, name);

/** SI-2026-00001, … — numbered per year, one higher than the year's highest existing ID. */
export function nextIdeaReference(rows: string[][], year: string): string {
  let max = 0;
  const pattern = new RegExp(`^SI-${year}-(\\d{5,})$`);
  for (const row of rows) {
    const m = pattern.exec(row[C("Submission ID")]?.trim() ?? "");
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `SI-${year}-${String(max + 1).padStart(5, "0")}`;
}

export const ORPHAN_JOURNAL = "orphaned-uploads.jsonl";

/**
 * Records a Drive file that could not be linked to a sheet row and could not be deleted,
 * so it is never silently left behind. `npm run google:check` reports these for clean-up.
 */
async function journalOrphan(entry: { submissionId: string; fileId: string; reason: string }) {
  try {
    const dir = path.resolve(env().LOCAL_DATA_DIR);
    await mkdir(dir, { recursive: true });
    await appendFile(path.join(dir, ORPHAN_JOURNAL), `${JSON.stringify({ at: new Date().toISOString(), ...entry })}\n`);
  } catch (err) {
    logError("idea.orphan_journal_failed", entry, err);
  }
}

async function removeOrJournal(fileId: string, submissionId: string, reason: string) {
  const { files } = storage();
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      await files.remove(fileId);
      return;
    } catch (err) {
      if (attempt === 1) logError("idea.cleanup_failed", { submissionId, fileId }, err);
    }
  }
  logError("idea.orphaned_upload", { submissionId, fileId, reason });
  await journalOrphan({ submissionId, fileId, reason });
}

const DRIVE_DOWN = fail(
  503,
  "DRIVE_UNAVAILABLE",
  "We couldn't upload your file right now, so your idea hasn't been submitted yet. Please try again in a few minutes.",
);
const SHEETS_DOWN = fail(
  503,
  "STORAGE_UNAVAILABLE",
  "We couldn't save your idea right now, so it hasn't been submitted yet. Please try again in a few minutes.",
);

export type IdeaInput = { fields: Record<string, unknown>; file: { name: string; data: Buffer } | null };

export async function submitIdea(input: IdeaInput, ctx: { ip: string; now?: Date }): Promise<Result<{ reference: string }>> {
  const raw = input.fields;
  if (looksLikeSpam(raw.website, raw.startedAt)) return SPAM;
  const key = submissionKeySchema.safeParse(raw.submissionKey);
  if (!key.success) return BAD_REQUEST;
  const parsed = ideaSchema.safeParse(raw);
  const errors = parsed.success ? {} : fieldErrors(parsed.error);
  let upload: CheckedUpload | null = null;
  if (input.file) {
    const checked = checkUpload(input.file.name, input.file.data);
    if (checked.ok) upload = checked.file;
    else errors.file = checked.message;
  }
  if (!parsed.success || Object.keys(errors).length) return INVALID(errors);
  if (!consumeRateLimit("idea", ctx.ip) || !consumeRateLimit("ideaGlobal", "all")) return TOO_MANY;

  const data = parsed.data;
  const submissionKey = key.data;
  const { ideas, files } = storage();

  return withLock("ideas", async () => {
    let rows: string[][];
    try {
      await ensureHeaderOnce(ideas, IDEA_COLUMNS);
      rows = await ideas.readRows();
    } catch (err) {
      logError("idea.read_failed", {}, err);
      return SHEETS_DOWN;
    }

    const replay = rows.find((r) => r[C("Submission Key")] === submissionKey);
    if (replay) return { ok: true, reference: replay[C("Submission ID")] };

    const sameIdea = rows.some(
      (r) =>
        r[C("Parent Email")]?.trim().toLowerCase() === data.guardianEmail &&
        r[C("Idea Title")]?.trim().toLowerCase() === data.ideaTitle.toLowerCase(),
    );
    if (sameIdea) {
      return fail(409, "DUPLICATE", "We've already received an idea with this title from this email. Try a different title for a new idea!");
    }

    const now = ctx.now ?? new Date();
    const year = istYear(now);
    const reference = nextIdeaReference(rows, year);

    // 1. File first: if Drive is unavailable nothing is recorded.
    let fileId = "";
    if (upload) {
      try {
        ({ fileId } = await files.upload({
          name: `${reference} - ${upload.name}`,
          mimeType: upload.mimeType,
          data: upload.data,
          folder: year,
          description: `TinkerGram silly idea ${reference}`,
          submissionId: reference,
        }));
      } catch (err) {
        logError("idea.upload_failed", { reference }, err);
        return DRIVE_DOWN;
      }
      // 2. Privacy: the file must not be reachable by link (e.g. if someone shared the folder publicly).
      let isPublic: boolean;
      try {
        isPublic = await files.isPubliclyShared(fileId);
      } catch (err) {
        logError("idea.permission_check_failed", { reference, fileId }, err);
        await removeOrJournal(fileId, reference, "permission check failed");
        return DRIVE_DOWN;
      }
      if (isPublic) {
        logError("idea.folder_is_public", { reference, fileId });
        await removeOrJournal(fileId, reference, "folder is publicly shared");
        return fail(503, "STORAGE_MISCONFIGURED", "We couldn't store your file safely right now. Our team has been alerted — please try again later.");
      }
    }

    // 3. Record in the sheet.
    const record: Record<(typeof IDEA_COLUMNS)[number], string | number> = {
      "Submission ID": reference,
      "Submission Date": istTimestamp(now),
      "Student Name": data.studentName,
      Age: data.age,
      "Parent Email": data.guardianEmail,
      "Idea Title": data.ideaTitle,
      "Idea Description": data.ideaDescription,
      "Original Filename": upload?.name ?? "",
      "Google Drive File ID": fileId,
      "File Type": upload?.mimeType ?? "",
      "File Size": upload?.size ?? "",
      "Consent Status": IDEA_CONSENT_STATUS,
      "Submission Key": submissionKey,
    };
    try {
      await ideas.appendRow(IDEA_COLUMNS.map((c) => record[c]));
    } catch (err) {
      const landed = await ideas
        .readRows()
        .then((after) => after.some((r) => r[C("Submission Key")] === submissionKey))
        .catch(() => false);
      if (landed) return { ok: true, reference };
      logError("idea.append_failed", { reference, fileId: fileId || undefined }, err);
      // 4. Never leave an unrecorded upload behind: delete it, or journal it for the team.
      if (fileId) await removeOrJournal(fileId, reference, "sheet append failed");
      return SHEETS_DOWN;
    }
    return { ok: true, reference };
  });
}
