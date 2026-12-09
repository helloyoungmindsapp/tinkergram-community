import type { SubmissionBackend, SubmitResult } from "./types";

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
    const data: unknown = await res.json().catch(() => null);
    return isResult(data) ? data : SERVER_ERROR;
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

export const appsScriptBackend: SubmissionBackend = {
  submitMembership: (input) => post({ type: "membership", ...input }),
  async submitIdea(input, file) {
    let attachment: { name: string; base64: string } | null = null;
    if (file) {
      try {
        attachment = { name: file.name, base64: await fileToBase64(file) };
      } catch {
        return { ok: false, code: "FILE_UNREADABLE", message: "We couldn't read that file. Please choose it again.", fields: { file: "We couldn't read that file. Please choose it again." } };
      }
    }
    return post({ type: "idea", ...input, file: attachment });
  },
};
