import { createSign } from "node:crypto";
import { readFileSync } from "node:fs";
import { env } from "../env";
import { readOAuthCredentials } from "./oauth";

/**
 * Minimal server-side Google API client (OAuth token + authorised fetch with retries).
 * Credentials are read from the server environment / a key file outside the web root and
 * never leave the server. Nothing in this folder may be imported by client components.
 */

export const TOKEN_URL = "https://oauth2.googleapis.com/token";
/** Service-account mode only (Workspace Shared Drive). OAuth uses the scopes granted at authorisation (see oauth.ts). */
const SERVICE_ACCOUNT_SCOPES = ["https://www.googleapis.com/auth/spreadsheets", "https://www.googleapis.com/auth/drive"];

export class GoogleApiError extends Error {
  constructor(
    readonly service: "auth" | "sheets" | "drive",
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "GoogleApiError";
  }
  /** Worth retrying: rate limited, server error, or no response at all (status 0). */
  get retriable() {
    return this.status === 0 || this.status === 429 || this.status >= 500;
  }
}

let token: { value: string; expiresAt: number } | null = null;

/** For tests. */
export function resetGoogleTokenCache() {
  token = null;
}

const base64url = (input: string | Buffer) => Buffer.from(input).toString("base64url");

function serviceAccountAssertion(): string {
  const file = env().GOOGLE_SERVICE_ACCOUNT_KEY_FILE!;
  const key = JSON.parse(readFileSync(file, "utf8")) as { client_email?: string; private_key?: string };
  if (!key.client_email || !key.private_key) throw new GoogleApiError("auth", 0, "Service account key file is incomplete");
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64url(
    JSON.stringify({ iss: key.client_email, scope: SERVICE_ACCOUNT_SCOPES.join(" "), aud: TOKEN_URL, iat: now, exp: now + 3600 }),
  );
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${claims}`);
  return `${header}.${claims}.${base64url(signer.sign(key.private_key))}`;
}

async function accessToken(): Promise<string> {
  if (token && token.expiresAt > Date.now() + 60_000) return token.value;
  const e = env();
  let body: URLSearchParams;
  if (e.GOOGLE_AUTH_MODE === "service_account") {
    body = new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: serviceAccountAssertion() });
  } else {
    let creds;
    try {
      creds = readOAuthCredentials();
    } catch (err) {
      throw new GoogleApiError("auth", 0, `Google OAuth credentials unreadable: ${(err as Error).message}`);
    }
    body = new URLSearchParams({
      grant_type: "refresh_token",
      client_id: creds.client_id,
      client_secret: creds.client_secret,
      refresh_token: creds.refresh_token,
    });
  }
  let res: Response;
  try {
    res = await fetch(TOKEN_URL, { method: "POST", body, signal: AbortSignal.timeout(15_000) });
  } catch {
    throw new GoogleApiError("auth", 0, "Google sign-in service unreachable");
  }
  if (!res.ok) {
    const error = ((await res.json().catch(() => ({}))) as { error?: string }).error;
    if (error === "invalid_grant") {
      // Revoked in the Google account, password-change policy, or (Testing-mode apps) expired after 7 days.
      throw new GoogleApiError("auth", res.status, "Google refresh token was revoked or expired: run `npm run google:authorize` again");
    }
    throw new GoogleApiError("auth", res.status, `Google token request failed (${res.status}${error ? ` ${error}` : ""})`);
  }
  const data = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!data.access_token) throw new GoogleApiError("auth", 0, "Google token response had no access token");
  token = { value: data.access_token, expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000 };
  return token.value;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Authorised request to a Google API. Retries rate limits, server errors and network failures
 * (unless `retries` is 0, used for non-idempotent uploads) and throws GoogleApiError otherwise.
 */
export async function googleFetch(
  service: "sheets" | "drive",
  url: string,
  init: RequestInit & { retries?: number; timeoutMs?: number } = {},
): Promise<Response> {
  const { retries = 2, timeoutMs = 20_000, ...rest } = init;
  let lastError: GoogleApiError | null = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    if (attempt > 0) await sleep(env().GOOGLE_RETRY_BASE_MS * 2 ** (attempt - 1));
    let res: Response;
    try {
      const headers = new Headers(rest.headers);
      headers.set("Authorization", `Bearer ${await accessToken()}`);
      res = await fetch(url, { ...rest, headers, signal: AbortSignal.timeout(timeoutMs) });
    } catch (err) {
      lastError = err instanceof GoogleApiError ? err : new GoogleApiError(service, 0, `${service} request failed: no response`);
      if (err instanceof GoogleApiError && !err.retriable) throw err;
      continue;
    }
    if (res.ok) return res;
    if (res.status === 401) token = null; // expired/revoked token: fetch a new one on retry
    lastError = new GoogleApiError(service, res.status, `${service} request failed (${res.status})`);
    if (!lastError.retriable && res.status !== 401) throw lastError;
  }
  throw lastError ?? new GoogleApiError(service, 0, `${service} request failed`);
}
