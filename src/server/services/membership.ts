import { CONSENT_STATUS, GUARDIAN_VERIFICATION_PENDING } from "@/config/membership";
import { fieldErrors, membershipSchema, submissionKeySchema } from "@/lib/validation";
import { env } from "../env";
import { consumeRateLimit, looksLikeSpam, withLock } from "../guards";
import { MEMBERSHIP_COLUMNS, col, ensureHeaderOnce, storage } from "../storage";
import { BAD_REQUEST, INVALID, SPAM, TOO_MANY, fail, istTimestamp, logError, type Result } from "./result";

const C = (name: (typeof MEMBERSHIP_COLUMNS)[number]) => col(MEMBERSHIP_COLUMNS, name);

/** TG000001, TG000002, … — one higher than any reference already in the sheet. */
export function nextMembershipReference(rows: string[][]): string {
  let max = 0;
  for (const row of rows) {
    const m = /^TG(\d{6,})$/.exec(row[C("Membership Reference")]?.trim() ?? "");
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `TG${String(max + 1).padStart(6, "0")}`;
}

const sameText = (a: string | undefined, b: string) => (a ?? "").trim().toLowerCase() === b.trim().toLowerCase();

const STORAGE_DOWN = fail(
  503,
  "STORAGE_UNAVAILABLE",
  "We couldn't save your registration right now, so nothing has been submitted. Please try again in a few minutes.",
);

export async function registerMember(
  raw: Record<string, unknown>,
  ctx: { ip: string; now?: Date },
): Promise<Result<{ reference: string }>> {
  if (looksLikeSpam(raw.website, raw.startedAt)) return SPAM;
  const key = submissionKeySchema.safeParse(raw.submissionKey);
  if (!key.success) return BAD_REQUEST;
  const parsed = membershipSchema.safeParse(raw);
  if (!parsed.success) return INVALID(fieldErrors(parsed.error));
  if (!consumeRateLimit("membership", ctx.ip)) return TOO_MANY;

  const data = parsed.data;
  const submissionKey = key.data;
  const { members } = storage();

  return withLock("membership", async () => {
    let rows: string[][];
    try {
      await ensureHeaderOnce(members, MEMBERSHIP_COLUMNS);
      rows = await members.readRows();
    } catch (err) {
      logError("membership.read_failed", {}, err);
      return STORAGE_DOWN;
    }

    // Same form submitted again (double click, retry after a timeout): return the original result.
    const replay = rows.find((r) => r[C("Submission Key")] === submissionKey);
    if (replay) return { ok: true, reference: replay[C("Membership Reference")] };

    const duplicate = rows.some(
      (r) => sameText(r[C("Parent/Guardian Email")], data.guardianEmail) && sameText(r[C("Student Name")], data.studentName),
    );
    if (duplicate) {
      return fail(
        409,
        "DUPLICATE",
        "This student is already registered with this parent/guardian email. If you need to change any details, please contact us.",
      );
    }

    const now = ctx.now ?? new Date();
    const reference = nextMembershipReference(rows);
    const record: Record<(typeof MEMBERSHIP_COLUMNS)[number], string | number> = {
      "Membership Reference": reference,
      "Registration Date": istTimestamp(now),
      "Student Name": data.studentName,
      Age: data.age,
      "Parent/Guardian Name": data.guardianName,
      "Parent/Guardian Email": data.guardianEmail,
      Phone: data.phoneE164,
      City: data.city,
      State: data.state,
      "Parent Expectations": data.parentExpectations,
      "Consent Status": CONSENT_STATUS.declared,
      "Consent Policy Version": env().CONSENT_POLICY_VERSION,
      "Consent Timestamp": istTimestamp(now),
      "Guardian Verification": GUARDIAN_VERIFICATION_PENDING,
      "Submission Key": submissionKey,
    };

    try {
      await members.appendRow(MEMBERSHIP_COLUMNS.map((c) => record[c]));
    } catch (err) {
      // The append may have reached Google even though the response did not reach us.
      const landed = await members
        .readRows()
        .then((after) => after.some((r) => r[C("Submission Key")] === submissionKey))
        .catch(() => false);
      if (landed) return { ok: true, reference };
      logError("membership.append_failed", { reference }, err);
      return STORAGE_DOWN;
    }
    return { ok: true, reference };
  });
}
