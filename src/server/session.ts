import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextResponse } from "next/server";
import { isProduction } from "./env";
import { validateAdminSession, type AdminIdentity, type Permission, can } from "./services/admin-auth";
import { validateSession } from "./services/guardian-auth";

/**
 * Cookie handling for the two separate session types.
 * In production the __Host- prefix forces Secure, Path=/ and no Domain, so the
 * cookie can only ever be set by and sent to https://tinkergram.org itself.
 */
const prefix = () => (isProduction() ? "__Host-" : "");
export const guardianCookieName = () => `${prefix()}tg_session`;
export const adminCookieName = () => `${prefix()}tg_admin`;

function baseOptions() {
  return { httpOnly: true, secure: isProduction(), path: "/" } as const;
}

export function setGuardianCookie(res: NextResponse, token: string, expires: Date) {
  // Lax: the cookie is sent when following a link from an email, but not on cross-site POSTs.
  res.cookies.set(guardianCookieName(), token, { ...baseOptions(), sameSite: "lax", expires });
}

export function setAdminCookie(res: NextResponse, token: string, expires: Date) {
  // Strict: the admin area is never entered from another site.
  res.cookies.set(adminCookieName(), token, { ...baseOptions(), sameSite: "strict", expires });
}

export function clearCookie(res: NextResponse, name: string) {
  res.cookies.set(name, "", { ...baseOptions(), sameSite: "lax", maxAge: 0 });
}

// ---------------------------------------------------------------------------
// Data-access helpers for Server Components and Route Handlers
// ---------------------------------------------------------------------------

export async function currentGuardianId(): Promise<string | null> {
  const token = (await cookies()).get(guardianCookieName())?.value;
  const session = await validateSession(token);
  return session?.guardianId ?? null;
}

/** For member pages: redirects to /login when not signed in. */
export async function requireGuardianId(): Promise<string> {
  const id = await currentGuardianId();
  if (!id) redirect("/login?next=/dashboard");
  return id;
}

export async function currentAdmin(): Promise<AdminIdentity | null> {
  const token = (await cookies()).get(adminCookieName())?.value;
  return validateAdminSession(token);
}

/** For admin pages: redirects to the admin login when not signed in as an admin. */
export async function requireAdmin(permission: Permission = "dashboard:read"): Promise<AdminIdentity> {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/login");
  if (!can(admin.role, permission)) redirect("/admin?denied=1");
  return admin;
}

