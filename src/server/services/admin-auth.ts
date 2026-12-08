import { z } from "zod";
import type { AdminRole } from "@/generated/prisma/client";
import { emailSchema, fieldErrors, loginSchema, passwordSchema, tokenSchema } from "@/lib/validation";
import { generateToken, hashPassword, hashToken, verifyAgainstDummy, verifyPassword } from "../crypto";
import { db } from "../db";
import { env } from "../env";
import { RATE_LIMITS, clearRateLimit, consumeRateLimit } from "../rate-limit";
import { fail, TOO_MANY, type Result } from "./result";

/**
 * Role-based access control. Admin accounts are separate from guardian accounts
 * (own table, own session table, own cookie), so a guardian session can never
 * be used to reach the admin area.
 */
export const PERMISSIONS = {
  "dashboard:read": ["SUPER_ADMIN", "ADMIN", "VIEWER"],
  "members:read": ["SUPER_ADMIN", "ADMIN", "VIEWER"],
  /** Guardian contact details and parent concerns. */
  "members:read_sensitive": ["SUPER_ADMIN", "ADMIN"],
  "members:update": ["SUPER_ADMIN", "ADMIN"],
  "members:export": ["SUPER_ADMIN", "ADMIN"],
} as const satisfies Record<string, readonly AdminRole[]>;

export type Permission = keyof typeof PERMISSIONS;

export function can(role: AdminRole, permission: Permission): boolean {
  return (PERMISSIONS[permission] as readonly AdminRole[]).includes(role);
}

export type AdminIdentity = { id: string; name: string; email: string; role: AdminRole };

const INVALID = fail(401, "INVALID_CREDENTIALS", "That email and password combination is not correct.");

export async function adminLogin(raw: unknown, clientIp: string): Promise<Result<{ token: string; expiresAt: Date }>> {
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) return fail(400, "INVALID_INPUT", "Please enter your email and password.", fieldErrors(parsed.error));
  const { email, password } = parsed.data;

  const ipOk = await consumeRateLimit(db(), `admin-login:ip:${clientIp}`, RATE_LIMITS.adminLogin);
  const emailOk = await consumeRateLimit(db(), `admin-login:email:${email}`, RATE_LIMITS.adminLogin);
  if (!ipOk || !emailOk) return TOO_MANY;

  const admin = await db().admin.findUnique({ where: { email } });
  if (!admin || !admin.passwordHash || !admin.isActive) {
    await verifyAgainstDummy(password);
    return INVALID;
  }
  if (!(await verifyPassword(admin.passwordHash, password))) {
    await audit(admin.id, "admin.login_failed", `admin:${admin.email}`);
    return INVALID;
  }

  await clearRateLimit(db(), `admin-login:email:${email}`);
  const token = generateToken();
  const expiresAt = new Date(Date.now() + env().ADMIN_SESSION_TTL_HOURS * 3_600_000);
  await db().$transaction([
    db().adminSession.create({ data: { id: hashToken(token), adminId: admin.id, expiresAt } }),
    db().admin.update({ where: { id: admin.id }, data: { lastLoginAt: new Date() } }),
  ]);
  await audit(admin.id, "admin.login", `admin:${admin.email}`);
  return { ok: true, token, expiresAt };
}

/** Admin sessions have a fixed lifetime (no sliding renewal). */
export async function validateAdminSession(token: string | undefined): Promise<AdminIdentity | null> {
  if (!token || token.length > 100) return null;
  const session = await db().adminSession.findUnique({
    where: { id: hashToken(token) },
    include: { admin: { select: { id: true, name: true, email: true, role: true, isActive: true } } },
  });
  if (!session) return null;
  if (session.expiresAt.getTime() <= Date.now() || !session.admin.isActive) {
    await db().adminSession.deleteMany({ where: { id: session.id } });
    return null;
  }
  const { id, name, email, role } = session.admin;
  return { id, name, email, role };
}

export async function adminLogout(token: string | undefined): Promise<void> {
  if (!token) return;
  await db().adminSession.deleteMany({ where: { id: hashToken(token) } });
}

// ---------------------------------------------------------------------------
// Provisioning: admins are created only from the server command line
// (scripts/create-admin.ts). The script prints a one-time setup link; the new
// admin chooses their own password there. No default credentials exist.
// ---------------------------------------------------------------------------

export const ADMIN_SETUP_TTL_HOURS = 48;

export async function provisionAdmin(input: { email: string; name: string; role: AdminRole }): Promise<{ setupUrl: string; created: boolean }> {
  const email = emailSchema.parse(input.email);
  const name = z.string().trim().min(2).max(120).parse(input.name);
  const token = generateToken();
  const data = {
    setupTokenHash: hashToken(token),
    setupTokenExpiresAt: new Date(Date.now() + ADMIN_SETUP_TTL_HOURS * 3_600_000),
  };
  const existing = await db().admin.findUnique({ where: { email } });
  if (existing) {
    // Re-issuing a setup link resets the password and signs the admin out everywhere.
    await db().$transaction([
      db().admin.update({ where: { id: existing.id }, data: { ...data, passwordHash: null, role: input.role, isActive: true } }),
      db().adminSession.deleteMany({ where: { adminId: existing.id } }),
    ]);
  } else {
    await db().admin.create({ data: { email, name, role: input.role, ...data } });
  }
  await audit(null, existing ? "admin.setup_reissued" : "admin.provisioned", `admin:${email}`, { role: input.role, via: "cli" });
  return { setupUrl: `${env().APP_URL}/admin/setup?token=${token}`, created: !existing };
}

const setupSchema = z
  .object({ token: tokenSchema, password: passwordSchema, confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match." });

export async function completeAdminSetup(raw: unknown, clientIp: string): Promise<Result> {
  if (!(await consumeRateLimit(db(), `admin-setup:ip:${clientIp}`, RATE_LIMITS.verifyToken))) return TOO_MANY;
  const parsed = setupSchema.safeParse(raw);
  const invalid = fail(400, "INVALID_TOKEN", "This setup link is invalid or has expired. Ask a super-admin to issue a new one.");
  if (!parsed.success) {
    const fields = fieldErrors(parsed.error);
    return fields.token ? invalid : fail(400, "INVALID_INPUT", "Please check the highlighted fields.", fields);
  }
  const passwordHash = await hashPassword(parsed.data.password);
  // Single statement: checks and clears the token atomically.
  const { count } = await db().admin.updateMany({
    where: { setupTokenHash: hashToken(parsed.data.token), setupTokenExpiresAt: { gt: new Date() }, isActive: true },
    data: { passwordHash, setupTokenHash: null, setupTokenExpiresAt: null },
  });
  if (count !== 1) return invalid;
  await audit(null, "admin.setup_completed", null);
  return { ok: true };
}

export async function audit(adminId: string | null, action: string, affectedRecord: string | null, details?: Record<string, unknown>) {
  await db().auditLog.create({
    data: { adminId, action, affectedRecord, details: details ? JSON.parse(JSON.stringify(details)) : undefined },
  });
}
