import { type NextRequest } from "next/server";
import { MAX_UPLOAD_BYTES } from "@/config/ideas";
import { badRequest, clientIp, failureResponse, forbiddenOrigin, isSameOrigin, serverError } from "@/server/http";
import { submitIdea } from "@/server/services/ideas";

export const dynamic = "force-dynamic";

/** Room for the text fields and multipart framing on top of the file itself. */
const MAX_REQUEST_BYTES = MAX_UPLOAD_BYTES + 256 * 1024;
const TEXT_FIELDS = ["studentName", "age", "guardianEmail", "ideaTitle", "ideaDescription", "submissionKey", "startedAt", "website"];

/** POST /api/ideas — multipart form with an optional single attachment. Write-only. */
export async function POST(req: NextRequest) {
  try {
    if (!isSameOrigin(req)) return forbiddenOrigin();
    if (!(req.headers.get("content-type") ?? "").includes("multipart/form-data")) return badRequest();
    const length = Number(req.headers.get("content-length") ?? NaN);
    if (!Number.isFinite(length) || length > MAX_REQUEST_BYTES) {
      return Response.json(
        { ok: false, code: "TOO_LARGE", message: "That upload is too large. Files can be up to 10 MB.", fields: { file: "Files can be up to 10 MB." } },
        { status: 413 },
      );
    }

    let form: FormData;
    try {
      form = await req.formData();
    } catch {
      return badRequest();
    }
    const fields: Record<string, unknown> = {};
    for (const name of TEXT_FIELDS) {
      const v = form.get(name);
      if (typeof v === "string") fields[name] = v.slice(0, 10_000);
    }
    fields.guardianConsent = form.get("guardianConsent") === "on" || form.get("guardianConsent") === "true";

    const entries = form.getAll("file").filter((f): f is File => typeof f !== "string" && f.size > 0);
    if (entries.length > 1) return Response.json({ ok: false, code: "INVALID", message: "Please attach one file only.", fields: { file: "Please attach one file only." } }, { status: 400 });
    const file = entries[0] ? { name: entries[0].name, data: Buffer.from(await entries[0].arrayBuffer()) } : null;

    const result = await submitIdea({ fields, file }, { ip: clientIp(req) });
    if (!result.ok) return failureResponse(result);
    return Response.json({ ok: true, reference: result.reference }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return serverError(err);
  }
}
