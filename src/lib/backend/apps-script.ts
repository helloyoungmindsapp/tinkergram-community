import { FORM_CONTRACT } from "@/config/flags";
import type { ActivityInput, IdeaInput, InviteResult, SubmissionBackend, SubmitResult, VerifyInput } from "./types";

/**
 * Google Apps Script web app (apps-script/ in this repository), deployed from the YoungMinds Google
 * account. The URL is public by design (it is called from visitors' browsers); it carries no
 * credentials. Set NEXT_PUBLIC_APPS_SCRIPT_URL at build time.
 */
export const APPS_SCRIPT_URL = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL?.trim() ?? "";

const NETWORK_ERROR: SubmitResult = {
  ok: false,
  code: "NETWORK",
  message: "We couldn't reach the server. Check your connection and try again.",
};
const SERVER_ERROR: SubmitResult = { ok: false, code: "SERVER_ERROR", message: "Something went wrong. Please try again." };
const NOT_CONFIGURED: SubmitResult = { ok: false, code: "NOT_CONFIGURED", message: "Submissions aren't open yet. Please try again later." };

/** Uploads can take a while on slow mobile connections. */
const TIMEOUT_MS = 120_000;

function isResult(v: unknown): v is SubmitResult {
  if (!v || typeof v !== "object") return false;
  const r = v as Record<string, unknown>;
  return r.ok === true ? typeof r.reference === "string" : r.ok === false && typeof r.message === "string";
}

/**
 * Sent as text/plain, a "simple" request: browsers skip the CORS preflight, which Apps Script
 * cannot answer. Apps Script replies with a redirect to a googleusercontent.com URL that allows
 * any origin, so the JSON result can be read.
 */
async function post(body: Record<string, unknown>): Promise<SubmitResult> {
  const data = await send(body);
  return isResult(data) ? data : SERVER_ERROR;
}

async function send(body: Record<string, unknown>): Promise<unknown> {
  if (!APPS_SCRIPT_URL) return NOT_CONFIGURED;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(body),
      redirect: "follow",
      credentials: "omit",
      signal: controller.signal,
    });
    return (await res.json().catch(() => null)) as unknown;
  } catch {
    return NETWORK_ERROR;
  } finally {
    clearTimeout(timer);
  }
}

/** File → base64 (without the "data:…;base64," prefix). */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const s = String(reader.result ?? "");
      resolve(s.slice(s.indexOf(",") + 1));
    };
    reader.onerror = () => reject(reader.error ?? new Error("read failed"));
    reader.readAsDataURL(file);
  });
}

async function attachment(file: File): Promise<{ name: string; base64: string }> {
  return { name: file.name, base64: await fileToBase64(file) };
}

const UNREADABLE = "We couldn't read that file. Please choose it again.";

/** The exact `verifyMember` request the deployed V1 backend accepts. */
export function verifyRequest(input: VerifyInput): Record<string, unknown> {
  return { type: "verifyMember", memberId: input.memberId.trim().toUpperCase(), contact: input.contact.trim(), website: input.website };
}

/**
 * A member's challenge entry (V1 `submitIdea` with memberId): no name, age or email; the backend checks the
 * Member ID and contact against the membership sheet and copies the student's details from there.
 */
export function memberIdeaRequest(input: IdeaInput, file: { name: string; base64: string } | null): Record<string, unknown> {
  const m = input.member!;
  return {
    type: "idea",
    memberId: m.memberId.trim().toUpperCase(),
    memberContact: m.memberContact.trim(),
    submissionType: "challenge",
    challengeId: input.challengeSlug,
    ideaTitle: input.ideaTitle,
    ideaDescription: input.ideaDescription,
    guardianConsent: input.guardianConsent,
    website: input.website,
    fillMs: input.fillMs,
    submissionKey: input.submissionKey,
    file,
  };
}

/** The `activity` request (apps-script/Activities.js). */
export function activityRequest(input: ActivityInput, file: { name: string; base64: string } | null): Record<string, unknown> {
  const { member, contact, ...rest } = input;
  return { type: "activity", ...rest, ...contact, ...(member && { memberId: member.memberId, memberContact: member.memberContact }), file };
}

export const appsScriptBackend: SubmissionBackend = {
  async submitActivity(input, file) {
    let encoded: { name: string; base64: string } | null = null;
    if (file) {
      try {
        encoded = await attachment(file);
      } catch {
        return { ok: false, code: "FILE_UNREADABLE", message: UNREADABLE, fields: { file: UNREADABLE } };
      }
    }
    const res = await post(activityRequest(input, encoded));
    return res.ok ? { ...res, member: (res as { member?: unknown }).member === true } : res;
  },
  async checkActivityMember(input) {
    const res = await post({ ...verifyRequest(input), type: "activityMember" });
    return res.ok ? { ok: true, consentVerified: (res as { consentVerified?: unknown }).consentVerified === true } : res;
  },
  // Contract 1 and 2 send the same fields; with contract 2 guardianEmail may be "".
  submitMembership: (input) => post({ type: "membership", ...input }),
  verifyMember: (input) => post(verifyRequest(input)),
  async communityInvite(input): Promise<InviteResult> {
    const data = await send({ type: "communityInvite", memberId: input.memberId.trim().toUpperCase(), contact: input.contact.trim(), guardianConsent: input.guardianConsent, website: "" });
    if (!isResult(data)) return { ok: false, code: "SERVER_ERROR", message: "Something went wrong. Please try again." };
    if (!data.ok) return data;
    const invite = (data as { invite?: unknown }).invite;
    // Only ever a WhatsApp invitation address, whatever the backend returns.
    if (typeof invite === "string" && /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]+$/.test(invite)) return { ok: true, invite };
    return { ok: false, code: "NOT_READY", message: "The invitation isn't available yet." };
  },
  async submitIdea(input, files) {
    if (input.member) {
      // One file, as the forms collect today (the backend also accepts up to three as `files`).
      let file: { name: string; base64: string } | null = null;
      if (files[0]) {
        try {
          file = await attachment(files[0]);
        } catch {
          return { ok: false, code: "FILE_UNREADABLE", message: UNREADABLE, fields: { file: UNREADABLE } };
        }
      }
      return post(memberIdeaRequest(input, file));
    }
    if (FORM_CONTRACT === 1) {
      // Exactly the request the deployed Apps Script accepts today: one optional file.
      let file: { name: string; base64: string } | null = null;
      if (files[0]) {
        try {
          file = await attachment(files[0]);
        } catch {
          return { ok: false, code: "FILE_UNREADABLE", message: UNREADABLE, fields: { file: UNREADABLE } };
        }
      }
      return post({
        type: "idea",
        studentName: input.studentName,
        age: input.age,
        guardianEmail: input.guardianEmail,
        ideaTitle: input.ideaTitle,
        ideaDescription: input.ideaDescription,
        guardianConsent: input.guardianConsent,
        website: input.website,
        fillMs: input.fillMs,
        submissionKey: input.submissionKey,
        file,
      });
    }
    // Contract 2 (needs the backend update in docs/BACKEND-CHANGES.md).
    const encoded: { name: string; base64: string }[] = [];
    for (const [i, f] of files.entries()) {
      try {
        encoded.push(await attachment(f));
      } catch {
        const field = files.length > 1 ? `file${i + 1}` : "file";
        return { ok: false, code: "FILE_UNREADABLE", message: UNREADABLE, fields: { [field]: UNREADABLE } };
      }
    }
    return post({
      type: "idea",
      studentName: input.studentName,
      age: input.age,
      countryCode: input.countryCode,
      phone: input.phone,
      challengeSlug: input.challengeSlug,
      ideaTitle: input.ideaTitle,
      ideaDescription: input.ideaDescription,
      guardianConsent: input.guardianConsent,
      website: input.website,
      fillMs: input.fillMs,
      submissionKey: input.submissionKey,
      files: encoded,
    });
  },
};
