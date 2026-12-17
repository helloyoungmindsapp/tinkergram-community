import type { IdeaInput, MembershipInput, SubmissionBackend, SubmitResult, VerifyInput } from "./types";

/**
 * Google Apps Script web app (apps-script/ in this repository), deployed from the YoungMinds Google
 * account. The URL is public by design (it is called from visitors' browsers); it carries no
 * credentials. Set NEXT_PUBLIC_APPS_SCRIPT_URL at build time: the TEST web app for local and preview
 * builds, the production one (GitHub variable APPS_SCRIPT_URL) only for the live site.
 */
export const APPS_SCRIPT_URL = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL?.trim() ?? "";

const NETWORK_ERROR: SubmitResult = {
  ok: false,
  code: "NETWORK",
  message: "We couldn't reach the server. Check your connection and try again.",
};
const SERVER_ERROR: SubmitResult = { ok: false, code: "SERVER_ERROR", message: "Something went wrong. Please try again." };
const NOT_CONFIGURED: SubmitResult = { ok: false, code: "NOT_CONFIGURED", message: "Submissions aren't open yet. Please try again later." };
const UNREADABLE = "We couldn't read that file. Please choose it again.";

/** Uploads can take a while on slow mobile connections. */
const TIMEOUT_MS = 120_000;

function isResult(v: unknown): v is SubmitResult {
  if (!v || typeof v !== "object") return false;
  const r = v as Record<string, unknown>;
  return r.ok === true ? typeof r.reference === "string" : r.ok === false && typeof r.code === "string" && typeof r.message === "string";
}

/** File → base64 (no "data:…;base64," prefix). Uses the File's bytes, so it works in browsers and in Node tests. */
export async function fileToBase64(file: Blob): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let out = "";
  for (let i = 0; i < bytes.length; i += 0x8000) out += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(out);
}

/** Only the fields a request needs: empty optional values are left out, never sent as "". */
function compact(body: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(body).filter(([, v]) => v !== undefined && v !== "" && !(Array.isArray(v) && v.length === 0)));
}

/** The exact `membership` request (docs/BACKEND-API.md). */
export function membershipRequest(input: MembershipInput): Record<string, unknown> {
  const self = input.registeredBy === "student";
  const shared = {
    type: "membership",
    registeredBy: input.registeredBy,
    studentName: input.studentName,
    age: input.age,
    school: input.school.trim(),
    city: input.city,
    state: input.state,
    parentExpectations: input.parentExpectations,
    interests: input.interests,
    source: input.source,
    activityId: input.activityId,
    acceptPolicies: input.acceptPolicies,
  };
  const who = self
    ? {
        studentEmail: input.studentEmail.trim(),
        // The country code travels only with a number.
        studentCountryCode: input.studentPhone.trim() ? input.studentCountryCode : "",
        studentPhone: input.studentPhone.trim(),
        selfConsent: input.selfConsent,
      }
    : {
        guardianName: input.guardianName,
        guardianEmail: input.guardianEmail,
        countryCode: input.countryCode,
        phone: input.phone,
        confirmGuardian: input.confirmGuardian,
      };
  return { ...compact({ ...shared, ...who }), website: input.website, fillMs: input.fillMs, submissionKey: input.submissionKey };
}

/** The exact `verifyMember` request. */
export function verifyRequest(input: VerifyInput): Record<string, unknown> {
  return { type: "verifyMember", memberId: input.memberId.trim().toUpperCase(), contact: input.contact.trim(), website: input.website };
}

/** The exact `idea` request, files already encoded. */
export function ideaRequest(input: IdeaInput, files: { name: string; base64: string }[]): Record<string, unknown> {
  const id = input.identity;
  const who =
    id.kind === "member"
      ? { memberId: id.memberId.trim().toUpperCase(), memberContact: id.memberContact.trim() }
      : { studentName: id.studentName, age: id.age, guardianEmail: id.guardianEmail };
  const text = input.ideaDescription
    ? { ideaDescription: input.ideaDescription }
    : { problemNoticed: input.problemNoticed, proposedSolution: input.proposedSolution };
  return {
    type: "idea",
    ...compact({
      ...who,
      ideaTitle: input.ideaTitle,
      ...text,
      submissionType: input.submissionType,
      challengeId: input.submissionType === "challenge" ? input.challengeId : "",
      files,
    }),
    publicationConsent: input.publicationConsent,
    // Exactly one consent is sent: the student's own (18–19) or the parent/guardian's.
    ...(input.selfConsent ? { selfConsent: true } : { guardianConsent: input.guardianConsent }),
    website: input.website,
    fillMs: input.fillMs,
    submissionKey: input.submissionKey,
  };
}

/**
 * The Apps Script client. Requests are POSTed as text/plain, a "simple" request: browsers skip the
 * CORS preflight, which Apps Script cannot answer. Apps Script replies with a redirect to
 * script.googleusercontent.com, which answers with Access-Control-Allow-Origin: *, so the JSON result
 * can be read (checked against the TEST web app). Personal data travels only in the request body.
 */
export function createAppsScriptBackend(url: string, fetchImpl: typeof fetch = (...a) => fetch(...a)): SubmissionBackend {
  async function post(body: Record<string, unknown>): Promise<SubmitResult> {
    if (!url) return NOT_CONFIGURED;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetchImpl(url, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(body),
        redirect: "follow",
        credentials: "omit",
        signal: controller.signal,
      });
      const data: unknown = await res.json().catch(() => null);
      return isResult(data) ? data : SERVER_ERROR;
    } catch {
      return NETWORK_ERROR;
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    submitMembership: (input) => post(membershipRequest(input)),
    async verifyMember(input) {
      const res = await post(verifyRequest(input));
      // Only "confirmed" counts as confirmed.
      if (res.ok && res.verified !== true) return SERVER_ERROR;
      return res;
    },
    async submitIdea(input, files) {
      const encoded: { name: string; base64: string }[] = [];
      for (const [i, f] of files.entries()) {
        try {
          encoded.push({ name: f.name, base64: await fileToBase64(f) });
        } catch {
          return { ok: false, code: "FILE_UNREADABLE", message: UNREADABLE, fields: { files: files.length > 1 ? `File ${i + 1}: ${UNREADABLE}` : UNREADABLE } };
        }
      }
      return post(ideaRequest(input, encoded));
    },
  };
}

export const appsScriptBackend: SubmissionBackend = createAppsScriptBackend(APPS_SCRIPT_URL);
