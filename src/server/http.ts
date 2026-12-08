import { NextResponse, type NextRequest } from "next/server";
import { env } from "./env";
import type { Failure } from "./services/result";

/**
 * Client IP for rate limiting. Nginx sets X-Real-IP to the connecting address
 * (see deploy/nginx/tinkergram.conf), so it cannot be spoofed by the client as
 * long as the app only listens on 127.0.0.1 behind Nginx.
 */
export function clientIp(req: NextRequest): string {
  return (
    req.headers.get("x-real-ip")?.trim() ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

/**
 * CSRF protection for state-changing requests: the browser-supplied Origin
 * (or Sec-Fetch-Site) must show the request came from our own pages.
 * There are no cookies or sessions, but this still stops other sites posting forms on a visitor's behalf.
 */
export function isSameOrigin(req: NextRequest): boolean {
  const allowed = new Set([new URL(env().APP_URL).origin]);
  if (env().NODE_ENV !== "production") allowed.add(req.nextUrl.origin);
  const origin = req.headers.get("origin");
  if (origin) return allowed.has(origin);
  return req.headers.get("sec-fetch-site") === "same-origin";
}

const MAX_BODY_BYTES = 16 * 1024;

/** Reads a JSON (or form-encoded) body with a size cap. Returns null if unreadable. */
export async function readBody(req: NextRequest): Promise<Record<string, unknown> | null> {
  const length = Number(req.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) return null;
  const text = await req.text();
  if (text.length > MAX_BODY_BYTES) return null;
  const type = req.headers.get("content-type") ?? "";
  try {
    if (type.includes("application/json")) {
      const parsed = JSON.parse(text);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
    }
    if (type.includes("application/x-www-form-urlencoded")) {
      return Object.fromEntries(new URLSearchParams(text));
    }
  } catch {
    return null;
  }
  return null;
}

export const forbiddenOrigin = () =>
  NextResponse.json({ ok: false, code: "BAD_ORIGIN", message: "Request blocked." }, { status: 403 });

export const badRequest = () =>
  NextResponse.json({ ok: false, code: "BAD_REQUEST", message: "Invalid request." }, { status: 400 });

export function failureResponse(f: Failure) {
  const { ok, code, message, fields } = f;
  return NextResponse.json({ ok, code, message, fields }, { status: f.status });
}

/** Standard prologue for JSON POST handlers: origin check + body parse. */
export async function guardPost(req: NextRequest): Promise<{ body: Record<string, unknown> } | { response: NextResponse }> {
  if (!isSameOrigin(req)) return { response: forbiddenOrigin() };
  const body = await readBody(req);
  if (!body) return { response: badRequest() };
  return { body };
}

/** Logs unexpected errors without leaking details (or personal data) to the client. */
export function serverError(err: unknown) {
  console.error("[tinkergram] unexpected error", err instanceof Error ? err.message : err);
  return NextResponse.json(
    { ok: false, code: "SERVER_ERROR", message: "Something went wrong on our side. Please try again." },
    { status: 500 },
  );
}
