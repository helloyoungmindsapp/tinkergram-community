import { z } from "zod";

/**
 * Server-side environment, validated once on first use.
 * Never import this file from a Client Component: it holds secrets.
 * Every variable is documented in docs/ENVIRONMENT.md and .env.example.
 */
const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  /** Canonical public origin, e.g. https://tinkergram.org — used in emails and the CSRF origin check. */
  APP_URL: z.url().default("http://localhost:3000"),

  /** smtp: real delivery. console/file: development only. memory: automated tests only. */
  EMAIL_TRANSPORT: z.enum(["smtp", "console", "file", "memory"]).default("console"),
  EMAIL_FROM: z.string().default("TinkerGram Community <no-reply@tinkergram.org>"),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),

  /**
   * manual_review (default): after the guardian confirms their email, an administrator
   *   verifies the guardian (phone/video call, document or DigiLocker check) before activation.
   * email_only: email confirmation alone activates the membership. NOT verifiable parental
   *   consent on its own; only use if your legal review has approved it.
   */
  GUARDIAN_VERIFICATION_MODE: z.enum(["manual_review", "email_only"]).default("manual_review"),
  /** Version of the Privacy Policy and Terms the guardian accepts. Bump when they change. */
  CONSENT_POLICY_VERSION: z.string().default("2026-12-v1"),
  SESSION_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(14),
  ADMIN_SESSION_TTL_HOURS: z.coerce.number().int().min(1).max(72).default(8),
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
  if (e.NODE_ENV === "production") {
    if (e.EMAIL_TRANSPORT !== "smtp") throw new Error("EMAIL_TRANSPORT must be 'smtp' in production");
    if (!e.SMTP_HOST) throw new Error("SMTP_HOST is required in production");
    if (!e.APP_URL.startsWith("https://")) throw new Error("APP_URL must use https in production");
  }
  cached = e;
  return e;
}

/** For tests that change process.env between cases. */
export function resetEnvCache() {
  cached = null;
}

export const isProduction = () => env().NODE_ENV === "production";
