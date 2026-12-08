import { Prisma } from "@/generated/prisma/client";
import { fieldErrors, registrationSchema, emailSchema, tokenSchema } from "@/lib/validation";
import { hashPassword } from "../crypto";
import { db } from "../db";
import { alreadyRegisteredEmail, sendEmail, verificationEmail } from "../email";
import { env } from "../env";
import { RATE_LIMITS, consumeRateLimit } from "../rate-limit";
import { fail, TOO_MANY, type Result } from "./result";
import { consumeGuardianToken, issueGuardianToken } from "./tokens";

/** Consent method recorded when the guardian ticks the declarations on the online form. */
export const ONLINE_CONSENT_METHOD = "online_declaration";

/**
 * Same response whether the email is new or already registered, so the form
 * cannot be used to discover who has an account. The existing account holder
 * receives an email explaining how to log in instead.
 */
const REGISTERED_RESPONSE = {
  ok: true as const,
  message:
    "Thank you! We've sent a confirmation link to the parent/guardian email address. Please open it within 24 hours to continue.",
};

export async function registerMember(raw: unknown, clientIp: string): Promise<Result<{ message: string }>> {
  if (!(await consumeRateLimit(db(), `register:ip:${clientIp}`, RATE_LIMITS.register))) return TOO_MANY;

  const parsed = registrationSchema.safeParse(raw);
  if (!parsed.success) {
    return fail(400, "INVALID_INPUT", "Please check the highlighted fields.", fieldErrors(parsed.error));
  }
  const data = parsed.data;
  const e = env();

  // Hash first so both branches take similar time.
  const passwordHash = await hashPassword(data.password);

  const existing = await db().guardian.findUnique({ where: { email: data.guardianEmail }, select: { id: true } });
  if (existing) {
    await sendEmail(alreadyRegisteredEmail(data.guardianEmail, `${e.APP_URL}/login`, `${e.APP_URL}/forgot-password`));
    return REGISTERED_RESPONSE;
  }
  let token: string;
  try {
    token = await db().$transaction(async (tx) => {
      const guardian = await tx.guardian.create({
        data: {
          fullName: data.guardianName,
          email: data.guardianEmail,
          phone: data.phoneE164,
          passwordHash,
        },
      });
      const student = await tx.student.create({
        data: {
          guardianId: guardian.id,
          fullName: data.studentName,
          age: data.age,
          city: data.city,
          state: data.state,
          parentConcerns: data.parentConcerns ?? null,
        },
      });
      await tx.consent.create({
        data: {
          guardianId: guardian.id,
          studentId: student.id,
          consentStatus: "GIVEN",
          consentMethod: ONLINE_CONSENT_METHOD,
          policyVersion: e.CONSENT_POLICY_VERSION,
          consentTimestamp: new Date(),
        },
      });
      return issueGuardianToken(tx, guardian.id, "EMAIL_VERIFICATION");
    });
  } catch (err) {
    // Two simultaneous submissions with the same email: the unique index wins.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") return REGISTERED_RESPONSE;
    throw err;
  }

  await sendEmail(
    verificationEmail(data.guardianEmail, data.guardianName, data.studentName, `${e.APP_URL}/verify-email?token=${token}`),
  );
  return REGISTERED_RESPONSE;
}

/**
 * Confirms the guardian's email. Then, depending on GUARDIAN_VERIFICATION_MODE:
 *  - manual_review: student moves to PENDING_GUARDIAN_VERIFICATION and waits for an administrator.
 *  - email_only: consent is marked VERIFIED (method "email_only") and the membership activates.
 */
export async function verifyEmail(rawToken: unknown, clientIp: string): Promise<Result<{ activated: boolean }>> {
  if (!(await consumeRateLimit(db(), `verify:ip:${clientIp}`, RATE_LIMITS.verifyToken))) return TOO_MANY;
  const token = tokenSchema.safeParse(rawToken);
  const invalid = fail(400, "INVALID_TOKEN", "This confirmation link is invalid or has expired. You can request a new one.");
  if (!token.success) return invalid;

  const guardianId = await consumeGuardianToken(token.data, "EMAIL_VERIFICATION");
  if (!guardianId) return invalid;

  const emailOnly = env().GUARDIAN_VERIFICATION_MODE === "email_only";
  const now = new Date();
  await db().$transaction(async (tx) => {
    await tx.guardian.update({ where: { id: guardianId }, data: { emailVerifiedAt: now } });
    await tx.student.updateMany({
      where: { guardianId, membershipStatus: "PENDING_EMAIL_VERIFICATION" },
      data: emailOnly
        ? { membershipStatus: "ACTIVE", activatedAt: now }
        : { membershipStatus: "PENDING_GUARDIAN_VERIFICATION" },
    });
    if (emailOnly) {
      await tx.consent.updateMany({
        where: { guardianId, consentStatus: "GIVEN" },
        data: { consentStatus: "VERIFIED", verificationMethod: "email_only", verificationTimestamp: now },
      });
    }
  });
  return { ok: true, activated: emailOnly };
}

/** Sends a fresh confirmation link. Always answers the same way. */
export async function resendVerification(rawEmail: unknown, clientIp: string): Promise<Result<{ message: string }>> {
  if (!(await consumeRateLimit(db(), `resend:ip:${clientIp}`, RATE_LIMITS.resendVerification))) return TOO_MANY;
  const generic = {
    ok: true as const,
    message: "If that email belongs to an account that still needs confirming, we've sent a new link.",
  };
  const email = emailSchema.safeParse(rawEmail);
  if (!email.success) return fail(400, "INVALID_INPUT", "Please enter a valid email address.", { email: "Please enter a valid email address." });

  const guardian = await db().guardian.findUnique({
    where: { email: email.data },
    select: { id: true, fullName: true, emailVerifiedAt: true, students: { select: { fullName: true }, take: 1 } },
  });
  if (!guardian || guardian.emailVerifiedAt) return generic;

  const token = await db().$transaction((tx) => issueGuardianToken(tx, guardian.id, "EMAIL_VERIFICATION"));
  await sendEmail(
    verificationEmail(
      email.data,
      guardian.fullName,
      guardian.students[0]?.fullName ?? "your child",
      `${env().APP_URL}/verify-email?token=${token}`,
    ),
  );
  return generic;
}
