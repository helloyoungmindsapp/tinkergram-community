import { emailSchema, fieldErrors, loginSchema, resetPasswordSchema } from "@/lib/validation";
import { generateToken, hashPassword, hashToken, verifyAgainstDummy, verifyPassword } from "../crypto";
import { db } from "../db";
import { passwordResetEmail, sendEmail } from "../email";
import { env } from "../env";
import { RATE_LIMITS, clearRateLimit, consumeRateLimit } from "../rate-limit";
import { fail, TOO_MANY, type Result } from "./result";
import { consumeGuardianToken, issueGuardianToken } from "./tokens";

/**
 * Guardian authentication: database-backed sessions with random 256-bit tokens.
 * The cookie holds the raw token; the database holds only its SHA-256 hash, so
 * sessions can be revoked instantly (logout, password reset, admin action).
 */

const INVALID_LOGIN = fail(401, "INVALID_CREDENTIALS", "That email and password combination is not correct.");

export async function login(raw: unknown, clientIp: string): Promise<Result<{ token: string; expiresAt: Date }>> {
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) return fail(400, "INVALID_INPUT", "Please enter your email and password.", fieldErrors(parsed.error));
  const { email, password } = parsed.data;

  const ipOk = await consumeRateLimit(db(), `login:ip:${clientIp}`, RATE_LIMITS.login);
  const emailOk = await consumeRateLimit(db(), `login:email:${email}`, RATE_LIMITS.loginEmail);
  if (!ipOk || !emailOk) return TOO_MANY;

  const guardian = await db().guardian.findUnique({
    where: { email },
    select: { id: true, passwordHash: true, emailVerifiedAt: true },
  });
  if (!guardian) {
    await verifyAgainstDummy(password);
    return INVALID_LOGIN;
  }
  if (!(await verifyPassword(guardian.passwordHash, password))) return INVALID_LOGIN;

  // Only revealed after a correct password, so it does not leak account existence.
  if (!guardian.emailVerifiedAt) {
    return fail(403, "EMAIL_NOT_VERIFIED", "Please confirm your email address first. We can send you a new confirmation link.");
  }

  await clearRateLimit(db(), `login:email:${email}`);
  const session = await createSession(guardian.id);
  return { ok: true, ...session };
}

export async function createSession(guardianId: string): Promise<{ token: string; expiresAt: Date }> {
  const token = generateToken();
  const expiresAt = new Date(Date.now() + env().SESSION_TTL_DAYS * 86_400_000);
  await db().session.create({ data: { id: hashToken(token), guardianId, expiresAt } });
  return { token, expiresAt };
}

export type SessionGuardian = { guardianId: string; sessionExpiresAt: Date };

/** Validates a session token. Sessions have a fixed lifetime matching the cookie's expiry. */
export async function validateSession(token: string | undefined): Promise<SessionGuardian | null> {
  if (!token || token.length > 100) return null;
  const id = hashToken(token);
  const session = await db().session.findUnique({ where: { id } });
  if (!session) return null;
  if (session.expiresAt.getTime() <= Date.now()) {
    await db().session.deleteMany({ where: { id } });
    return null;
  }
  return { guardianId: session.guardianId, sessionExpiresAt: session.expiresAt };
}

export async function logout(token: string | undefined): Promise<void> {
  if (!token) return;
  await db().session.deleteMany({ where: { id: hashToken(token) } });
}

// ---------------------------------------------------------------------------
// Password recovery
// ---------------------------------------------------------------------------

export const RESET_REQUESTED_MESSAGE =
  "If an account exists for that email, we've sent a password reset link. It expires in 30 minutes.";

export async function requestPasswordReset(rawEmail: unknown, clientIp: string): Promise<Result<{ message: string }>> {
  if (!(await consumeRateLimit(db(), `reset:ip:${clientIp}`, RATE_LIMITS.passwordReset))) return TOO_MANY;
  const email = emailSchema.safeParse(rawEmail);
  if (!email.success) return fail(400, "INVALID_INPUT", "Please enter a valid email address.", { email: "Please enter a valid email address." });

  const guardian = await db().guardian.findUnique({ where: { email: email.data }, select: { id: true } });
  if (guardian && (await consumeRateLimit(db(), `reset:email:${email.data}`, RATE_LIMITS.passwordReset))) {
    const token = await db().$transaction((tx) => issueGuardianToken(tx, guardian.id, "PASSWORD_RESET"));
    await sendEmail(passwordResetEmail(email.data, `${env().APP_URL}/reset-password?token=${token}`));
  }
  return { ok: true, message: RESET_REQUESTED_MESSAGE };
}

export async function resetPassword(raw: unknown, clientIp: string): Promise<Result> {
  if (!(await consumeRateLimit(db(), `verify:ip:${clientIp}`, RATE_LIMITS.verifyToken))) return TOO_MANY;
  const parsed = resetPasswordSchema.safeParse(raw);
  if (!parsed.success) {
    const fields = fieldErrors(parsed.error);
    if (fields.token) return fail(400, "INVALID_TOKEN", "This reset link is invalid or has expired. Please request a new one.");
    return fail(400, "INVALID_INPUT", "Please check the highlighted fields.", fields);
  }
  const guardianId = await consumeGuardianToken(parsed.data.token, "PASSWORD_RESET");
  if (!guardianId) return fail(400, "INVALID_TOKEN", "This reset link is invalid or has expired. Please request a new one.");

  const passwordHash = await hashPassword(parsed.data.password);
  await db().$transaction([
    db().guardian.update({ where: { id: guardianId }, data: { passwordHash } }),
    // Sign out everywhere: a reset usually means the old password is not trusted.
    db().session.deleteMany({ where: { guardianId } }),
  ]);
  return { ok: true };
}
