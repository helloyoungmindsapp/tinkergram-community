import { createHash, randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { env } from "../env";

/**
 * OAuth 2.0 for the YoungMinds Google account (server side only).
 *
 * The account owner authorises TinkerGram once on Google's own consent screen
 * (`npm run google:authorize`). Google returns a refresh token, which is stored in a
 * credentials file on the server and used by the backend to get short-lived access tokens.
 * Website visitors never sign in to Google and never see any token.
 */

export const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";

/**
 * Least privilege: `drive.file` lets TinkerGram see and change ONLY the files and folders it
 * created itself (its spreadsheets, its folder and the uploads). It cannot list, read or change
 * anything else in the YoungMinds Drive or any other spreadsheet. Google classes it as non-sensitive,
 * so the consent screen can be published without Google's app verification.
 */
export const DEFAULT_SCOPES = ["https://www.googleapis.com/auth/drive.file"] as const;

/**
 * Optional, only if you approve reusing spreadsheets that already exist in the account:
 * `spreadsheets` grants read/write to ALL Google Sheets in the account (a "sensitive" scope).
 */
export const EXISTING_SPREADSHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets";

export type OAuthCredentials = {
  type: "authorized_user";
  client_id: string;
  client_secret: string;
  refresh_token: string;
  /** Informational: which scopes and account were authorised, and when. */
  scopes?: string[];
  account?: string;
  authorized_at?: string;
};

/** Credentials from GOOGLE_OAUTH_CREDENTIALS_FILE, or from the three inline variables. */
export function readOAuthCredentials(): OAuthCredentials {
  const e = env();
  if (e.GOOGLE_OAUTH_CREDENTIALS_FILE) {
    const data = JSON.parse(readFileSync(e.GOOGLE_OAUTH_CREDENTIALS_FILE, "utf8")) as Partial<OAuthCredentials>;
    if (!data.client_id || !data.client_secret || !data.refresh_token) {
      throw new Error("Google OAuth credentials file is incomplete; run `npm run google:authorize` again");
    }
    return data as OAuthCredentials;
  }
  return {
    type: "authorized_user",
    client_id: e.GOOGLE_OAUTH_CLIENT_ID!,
    client_secret: e.GOOGLE_OAUTH_CLIENT_SECRET!,
    refresh_token: e.GOOGLE_OAUTH_REFRESH_TOKEN!,
  };
}

/** Reads the "Desktop app" client JSON downloaded from Google Cloud ({"installed": {...}}). */
export function parseClientSecretFile(json: string): { client_id: string; client_secret: string } {
  const data = JSON.parse(json) as Record<string, { client_id?: string; client_secret?: string; redirect_uris?: string[] }>;
  const client = data.installed ?? data.web;
  if (!client?.client_id || !client.client_secret) {
    throw new Error("Not a Google OAuth client file. Download the JSON of a 'Desktop app' OAuth client.");
  }
  if (!data.installed) {
    throw new Error("This is a 'Web application' client. Create an OAuth client of type 'Desktop app' instead.");
  }
  return { client_id: client.client_id, client_secret: client.client_secret };
}

/** PKCE verifier/challenge pair (RFC 7636). */
export function pkcePair() {
  const verifier = randomBytes(48).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  return { verifier, challenge };
}

export function buildConsentUrl(opts: { clientId: string; redirectUri: string; scopes: readonly string[]; state: string; codeChallenge: string; loginHint?: string }) {
  const url = new URL(AUTH_URL);
  url.search = new URLSearchParams({
    client_id: opts.clientId,
    redirect_uri: opts.redirectUri,
    response_type: "code",
    scope: opts.scopes.join(" "),
    // offline + consent: Google returns a refresh token so the server can work without the owner present.
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "false",
    state: opts.state,
    code_challenge: opts.codeChallenge,
    code_challenge_method: "S256",
    ...(opts.loginHint ? { login_hint: opts.loginHint } : {}),
  }).toString();
  return url.toString();
}
