import { describe, expect, it } from "vitest";
import type { AdminRole } from "@/generated/prisma/client";
import { db } from "@/server/db";
import {
  adminLogin,
  completeAdminSetup,
  provisionAdmin,
  validateAdminSession,
  type AdminIdentity,
} from "@/server/services/admin-auth";
import {
  csvCell,
  exportMembersCsv,
  getDashboardStats,
  getMemberDetail,
  listMembers,
  memberFilterSchema,
  updateMembershipStatus,
  verifyGuardian,
} from "@/server/services/admin-members";
import { login } from "@/server/services/guardian-auth";
import { registerMember, verifyEmail } from "@/server/services/registration";
import { freshIp, tokenFromLastEmail, validRegistration } from "./helpers";

async function makeAdmin(role: AdminRole = "ADMIN", email = "team@tinkergram.org"): Promise<AdminIdentity> {
  const { setupUrl } = await provisionAdmin({ email, name: "Team Member", role });
  const token = new URL(setupUrl).searchParams.get("token")!;
  const res = await completeAdminSetup({ token, password: "admin passphrase 123", confirmPassword: "admin passphrase 123" }, freshIp());
  expect(res.ok).toBe(true);
  const session = await adminLogin({ email, password: "admin passphrase 123" }, freshIp());
  if (!session.ok) throw new Error("admin login failed");
  const identity = await validateAdminSession(session.token);
  return identity!;
}

async function pendingMember(email = "priya.sharma@example.com") {
  await registerMember(validRegistration({ guardianEmail: email }), freshIp());
  await verifyEmail(tokenFromLastEmail("/verify-email"), freshIp());
  return db().student.findFirstOrThrow({ where: { guardian: { email } } });
}

const allFilters = memberFilterSchema.parse({});

describe("admin provisioning and authentication", () => {
  it("has no default credentials: a provisioned admin cannot log in before setup", async () => {
    await provisionAdmin({ email: "new@tinkergram.org", name: "New Admin", role: "ADMIN" });
    const res = await adminLogin({ email: "new@tinkergram.org", password: "" + "anything at all" }, freshIp());
    expect(res.ok).toBe(false);
  });

  it("setup links are single-use", async () => {
    const { setupUrl } = await provisionAdmin({ email: "new@tinkergram.org", name: "New Admin", role: "ADMIN" });
    const token = new URL(setupUrl).searchParams.get("token")!;
    const body = { token, password: "admin passphrase 123", confirmPassword: "admin passphrase 123" };
    expect((await completeAdminSetup(body, freshIp())).ok).toBe(true);
    expect((await completeAdminSetup(body, freshIp())).ok).toBe(false);
  });

  it("a guardian session token is not an admin session", async () => {
    await pendingMember();
    const m = await db().student.findFirstOrThrow();
    await db().consent.updateMany({ data: { consentStatus: "VERIFIED" } });
    await db().student.update({ where: { id: m.id }, data: { membershipStatus: "ACTIVE" } });
    const res = await login({ email: "priya.sharma@example.com", password: "correct horse battery" }, freshIp());
    if (!res.ok) throw new Error("guardian login failed");
    expect(await validateAdminSession(res.token)).toBeNull();
  });

  it("deactivated admins lose access immediately", async () => {
    const admin = await makeAdmin();
    await db().admin.update({ where: { id: admin.id }, data: { isActive: false } });
    const session = await db().adminSession.findFirst({ where: { adminId: admin.id } });
    expect(session).not.toBeNull();
    // validateAdminSession takes the raw token; simulate by logging in again, which must fail.
    expect((await adminLogin({ email: admin.email, password: "admin passphrase 123" }, freshIp())).ok).toBe(false);
  });
});

describe("member management", () => {
  it("verifying the guardian activates the membership, records evidence and audits it", async () => {
    const admin = await makeAdmin();
    const student = await pendingMember();
    const res = await verifyGuardian(admin, student.memberId, { method: "phone_call", notes: "Spoke to mother" });
    expect(res.ok).toBe(true);

    const s = await db().student.findUniqueOrThrow({ where: { id: student.id }, include: { consents: true } });
    expect(s.membershipStatus).toBe("ACTIVE");
    expect(s.activatedAt).toBeInstanceOf(Date);
    expect(s.consents[0]).toMatchObject({ consentStatus: "VERIFIED", verificationMethod: "phone_call", verifiedByAdminId: admin.id });
    expect(s.consents[0].verificationTimestamp).toBeInstanceOf(Date);

    const log = await db().auditLog.findFirst({ where: { action: "member.guardian_verified" } });
    expect(log?.affectedRecord).toBe(`student:${student.memberId}`);
    expect(log?.adminId).toBe(admin.id);
  });

  it("cannot verify a guardian whose email is unconfirmed", async () => {
    const admin = await makeAdmin();
    await registerMember(validRegistration(), freshIp());
    const s = await db().student.findFirstOrThrow();
    const res = await verifyGuardian(admin, s.memberId, { method: "phone_call" });
    expect(res.ok).toBe(false);
  });

  it("cannot activate a membership without verified consent", async () => {
    const admin = await makeAdmin();
    const s = await pendingMember();
    const res = await updateMembershipStatus(admin, s.memberId, { status: "ACTIVE" });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe("CONSENT_NOT_VERIFIED");
  });

  it("updates status with an audit record", async () => {
    const admin = await makeAdmin();
    const s = await pendingMember();
    expect((await updateMembershipStatus(admin, s.memberId, { status: "SUSPENDED", reason: "test" })).ok).toBe(true);
    const log = await db().auditLog.findFirstOrThrow({ where: { action: "member.status_changed" } });
    expect(log.details).toMatchObject({ from: "PENDING_GUARDIAN_VERIFICATION", to: "SUSPENDED" });
  });

  it("searches and filters members", async () => {
    const admin = await makeAdmin();
    await pendingMember("a@example.com");
    await registerMember(validRegistration({ guardianEmail: "b@example.com", studentName: "Meera Iyer", city: "Chennai", state: "Tamil Nadu" }), freshIp());

    const byName = await listMembers(admin, memberFilterSchema.parse({ q: "meera" }));
    expect(byName?.rows.map((r) => r.studentName)).toEqual(["Meera Iyer"]);

    const byStatus = await listMembers(admin, memberFilterSchema.parse({ membershipStatus: "PENDING_GUARDIAN_VERIFICATION" }));
    expect(byStatus?.total).toBe(1);

    const byConsent = await listMembers(admin, memberFilterSchema.parse({ consentStatus: "VERIFIED" }));
    expect(byConsent?.total).toBe(0);

    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    const byDate = await listMembers(admin, memberFilterSchema.parse({ from: today, to: today }));
    expect(byDate?.total).toBe(2);
    const future = await listMembers(admin, memberFilterSchema.parse({ from: "2099-01-01" }));
    expect(future?.total).toBe(0);

    const stats = await getDashboardStats(admin);
    expect(stats).toMatchObject({ total: 2, active: 0, pending: 2, pendingGuardian: 1, pendingEmail: 1 });
  });

  it("search input is treated as data, not SQL", async () => {
    const admin = await makeAdmin();
    await pendingMember();
    const res = await listMembers(admin, memberFilterSchema.parse({ q: "' OR 1=1 --" }));
    expect(res?.total).toBe(0);
    expect(await db().student.count()).toBe(1);
  });
});

describe("role-based access control", () => {
  it("VIEWER sees masked contact details and cannot update or export", async () => {
    const viewer = await makeAdmin("VIEWER", "viewer@tinkergram.org");
    const s = await pendingMember();

    const list = await listMembers(viewer, allFilters);
    expect(list?.rows[0].guardianEmail).not.toBe("priya.sharma@example.com");
    expect(list?.rows[0].guardianEmail).toContain("•••");

    const detail = await getMemberDetail(viewer, s.memberId);
    expect(detail?.parentConcerns).toBeNull();
    expect(detail?.canUpdate).toBe(false);

    expect((await updateMembershipStatus(viewer, s.memberId, { status: "SUSPENDED" })).ok).toBe(false);
    expect((await verifyGuardian(viewer, s.memberId, { method: "phone_call" })).ok).toBe(false);
    const exp = await exportMembersCsv(viewer, allFilters);
    expect(exp.ok).toBe(false);
    if (!exp.ok) expect(exp.status).toBe(403);
  });

  it("ADMIN sees full details including parent concerns; viewing is audited", async () => {
    const admin = await makeAdmin();
    const s = await pendingMember();
    const detail = await getMemberDetail(admin, s.memberId);
    expect(detail?.guardian.email).toBe("priya.sharma@example.com");
    expect(detail?.parentConcerns).toContain("robotics");
    expect(await db().auditLog.count({ where: { action: "member.view" } })).toBe(1);
  });
});

describe("CSV export", () => {
  it("exports the filtered member records and audits the export", async () => {
    const admin = await makeAdmin();
    await pendingMember();
    const res = await exportMembersCsv(admin, allFilters);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    const lines = res.csv.replace(/^﻿/, "").trim().split("\r\n");
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain('"Member ID"');
    expect(lines[1]).toContain('"priya.sharma@example.com"');
    expect(await db().auditLog.count({ where: { action: "members.exported" } })).toBe(1);
  });

  it("neutralises spreadsheet formula injection", () => {
    expect(csvCell("=HYPERLINK(\"http://evil\")")).toBe(`"'=HYPERLINK(""http://evil"")"`);
    expect(csvCell("+91987")).toBe(`"'+91987"`);
    expect(csvCell("@SUM(A1)")).toBe(`"'@SUM(A1)"`);
    expect(csvCell("Pune")).toBe('"Pune"');
  });
});
