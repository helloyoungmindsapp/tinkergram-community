import { z } from "zod";

/**
 * Server-side environment, validated once on first use.
 * Never import this file from a Client Component: it holds secrets.
 * Every variable is documented in docs/ENVIRONMENT.md and .env.example.
 */
const optionalString = z
  .string()
  .optional()
  .transform((s) => (s && s.trim() ? s.trim() : undefined));

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  /** Canonical public origin, e.g. https://tinkergram.org — used for the CSRF origin check. */
  APP_URL: z.url().default("http://localhost:3000"),

  /**
   * google: Google Sheets + Google Drive (required in production).
   * local: JSON files and an uploads folder on disk — development only, so the site works without credentials.
   */
  STORAGE_DRIVER: z.enum(["google", "local"]).default("local"),
  LOCAL_DATA_DIR: z.string().default(".local-data"),

  /**
   * oauth (default): the YoungMinds Google account authorised once via Google's consent screen
   *   (npm run google:authorize); the refresh token is kept in GOOGLE_OAUTH_CREDENTIALS_FILE.
   * service_account: only usable with a Google Workspace Shared Drive (not used by TinkerGram today).
   */
  GOOGLE_AUTH_MODE: z.enum(["service_account", "oauth"]).default("oauth"),
  /** JSON file written by `npm run google:authorize` (client ID, client secret, refresh token). Mode 640, outside the app. */
  GOOGLE_OAUTH_CREDENTIALS_FILE: optionalString,
  /** Path to the service-account JSON key, stored outside the app directory (e.g. /etc/tinkergram/google-sa.json). */
  GOOGLE_SERVICE_ACCOUNT_KEY_FILE: optionalString,
  GOOGLE_OAUTH_CLIENT_ID: optionalString,
  GOOGLE_OAUTH_CLIENT_SECRET: optionalString,
  GOOGLE_OAUTH_REFRESH_TOKEN: optionalString,

  /** Membership records: the existing membership spreadsheet and its tab. */
  MEMBERSHIP_SPREADSHEET_ID: optionalString,
  MEMBERSHIP_SHEET_NAME: z.string().default("Members"),
  /** Idea submission records: a separate spreadsheet (recommended) or a separate tab. */
  IDEAS_SPREADSHEET_ID: optionalString,
  IDEAS_SHEET_NAME: z.string().default("Silly Idea Submissions"),
  /** Drive folder "TinkerGram Community / Silly Idea Submissions". Year subfolders are created inside it. */
  IDEAS_DRIVE_FOLDER_ID: optionalString,

  /** Version of the Privacy Policy and Terms the guardian accepts. Bump when they change. */
  CONSENT_POLICY_VERSION: z.string().default("2026-12-v2"),
  /** Set by `npm run google:setup`: the spreadsheet/folder IDs may not exist yet. */
  GOOGLE_SETUP_MODE: z.stringbool().optional(),
  /** Base delay for retrying Google API calls (ms). Tests set 0. */
  GOOGLE_RETRY_BASE_MS: z.coerce.number().int().min(0).default(400),
});

export type Env = z.infer<typeof schema>;

let cached: Env | null = null;

export function env(): Env {
  if (cached) return cached;
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(`Invalid environment configuration:\n${z.prettifyError(parsed.error)}`);
  }
  const e = parsed.data;
  if (e.STORAGE_DRIVER === "google") {
    const missing: string[] = [];
    if (!e.GOOGLE_SETUP_MODE) {
      if (!e.MEMBERSHIP_SPREADSHEET_ID) missing.push("MEMBERSHIP_SPREADSHEET_ID");
      if (!e.IDEAS_SPREADSHEET_ID) missing.push("IDEAS_SPREADSHEET_ID");
      if (!e.IDEAS_DRIVE_FOLDER_ID) missing.push("IDEAS_DRIVE_FOLDER_ID");
    }
    if (e.GOOGLE_AUTH_MODE === "service_account" && !e.GOOGLE_SERVICE_ACCOUNT_KEY_FILE) missing.push("GOOGLE_SERVICE_ACCOUNT_KEY_FILE");
    if (e.GOOGLE_AUTH_MODE === "oauth" && !e.GOOGLE_OAUTH_CREDENTIALS_FILE) {
      const inline = [e.GOOGLE_OAUTH_CLIENT_ID, e.GOOGLE_OAUTH_CLIENT_SECRET, e.GOOGLE_OAUTH_REFRESH_TOKEN];
      if (!inline.every(Boolean)) missing.push("GOOGLE_OAUTH_CREDENTIALS_FILE (or GOOGLE_OAUTH_CLIENT_ID/_SECRET/_REFRESH_TOKEN)");
    }
    if (missing.length) throw new Error(`STORAGE_DRIVER=google needs: ${missing.join(", ")}`);
    if (e.MEMBERSHIP_SPREADSHEET_ID === e.IDEAS_SPREADSHEET_ID && e.MEMBERSHIP_SHEET_NAME === e.IDEAS_SHEET_NAME) {
      throw new Error("Membership and idea records must be stored in different spreadsheets or tabs");
    }
  }
  if (e.NODE_ENV === "production") {
    if (e.STORAGE_DRIVER !== "google") throw new Error("STORAGE_DRIVER must be 'google' in production");
    if (!e.APP_URL.startsWith("https://")) throw new Error("APP_URL must use https in production");
  }
  cached = e;
  return e;
}

/** For tests that change process.env between cases. */
export function resetEnvCache() {
  cached = null;
}
