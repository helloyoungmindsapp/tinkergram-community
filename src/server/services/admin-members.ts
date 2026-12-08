import { z } from "zod";
import type { ConsentStatus, MembershipStatus, Prisma } from "@/generated/prisma/client";
import { GUARDIAN_VERIFICATION_METHODS, MEMBERSHIP_STATUS_LABELS, CONSENT_STATUS_LABELS } from "@/config/membership";
import { db } from "../db";
import { membershipActivatedEmail, sendEmail } from "../email";
import { env } from "../env";
import { audit, can, type AdminIdentity } from "./admin-auth";
import { fail, type Result } from "./result";

const FORBIDDEN = fail(403, "FORBIDDEN", "Your role does not allow this action.");
const NOT_FOUND = fail(404, "NOT_FOUND", "Member not found.");

const membershipStatuses = Object.keys(MEMBERSHIP_STATUS_LABELS) as [MembershipStatus, ...MembershipStatus[]];
const consentStatuses = Object.keys(CONSENT_STATUS_LABELS) as [ConsentStatus, ...ConsentStatus[]];
const dateParam = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .optional()
  .catch(undefined);

/** Search and filter parameters, parsed leniently from the query string. */
export const memberFilterSchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  membershipStatus: z.enum(membershipStatuses).optional().catch(undefined),
  consentStatus: z.enum(consentStatuses).optional().catch(undefined),
  from: dateParam,
  to: dateParam,
  page: z.coerce.number().int().min(1).max(10_000).default(1).catch(1),
});
export type MemberFilters = z.infer<typeof memberFilterSchema>;

export const PAGE_SIZE = 25;

function whereFor(f: MemberFilters): Prisma.StudentWhereInput {
  const and: Prisma.StudentWhereInput[] = [];
  if (f.q) {
    const contains = { contains: f.q, mode: "insensitive" as const };
    and.push({
      OR: [
        { memberId: contains },
        { fullName: contains },
        { city: contains },
        { guardian: { fullName: contains } },
        { guardian: { email: contains } },
        { guardian: { phone: { contains: f.q.replace(/\s/g, "") } } },
      ],
    });
  }
  if (f.membershipStatus) and.push({ membershipStatus: f.membershipStatus });
  if (f.consentStatus) and.push({ consents: { some: { consentStatus: f.consentStatus } } });
  // Dates are interpreted in India Standard Time (UTC+05:30).
  if (f.from) and.push({ createdAt: { gte: new Date(`${f.from}T00:00:00+05:30`) } });
  if (f.to) and.push({ createdAt: { lt: new Date(new Date(`${f.to}T00:00:00+05:30`).getTime() + 86_400_000) } });
  return and.length ? { AND: and } : {};
}

const listSelect = {
  memberId: true,
  fullName: true,
  age: true,
  city: true,
  state: true,
  membershipStatus: true,
  createdAt: true,
  guardian: { select: { fullName: true, email: true, phone: true } },
  consents: { orderBy: { createdAt: "desc" }, take: 1, select: { consentStatus: true } },
} satisfies Prisma.StudentSelect;

/** Masks contact details for roles without members:read_sensitive. */
const maskEmail = (e: string) => e.replace(/^(.).*(@.*)$/, "$1•••$2");
const maskPhone = (p: string) => p.slice(0, 3) + "•••••" + p.slice(-2);

export async function getDashboardStats(admin: AdminIdentity) {
  if (!can(admin.role, "dashboard:read")) return null;
  const [total, active, pendingEmail, pendingGuardian, recent] = await Promise.all([
    db().student.count(),
    db().student.count({ where: { membershipStatus: "ACTIVE" } }),
    db().student.count({ where: { membershipStatus: "PENDING_EMAIL_VERIFICATION" } }),
    db().student.count({ where: { membershipStatus: "PENDING_GUARDIAN_VERIFICATION" } }),
    db().student.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      select: { memberId: true, fullName: true, city: true, state: true, membershipStatus: true, createdAt: true },
    }),
  ]);
  return { total, active, pending: pendingEmail + pendingGuardian, pendingEmail, pendingGuardian, recent };
}

export async function listMembers(admin: AdminIdentity, filters: MemberFilters) {
  if (!can(admin.role, "members:read")) return null;
  const where = whereFor(filters);
  const [total, rows] = await Promise.all([
    db().student.count({ where }),
    db().student.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (filters.page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: listSelect,
    }),
  ]);
  const sensitive = can(admin.role, "members:read_sensitive");
  return {
    total,
    pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    rows: rows.map((r) => ({
      memberId: r.memberId,
      studentName: r.fullName,
      age: r.age,
      guardianName: r.guardian.fullName,
      guardianEmail: sensitive ? r.guardian.email : maskEmail(r.guardian.email),
      phone: sensitive ? r.guardian.phone : maskPhone(r.guardian.phone),
      city: r.city,
      state: r.state,
      registeredAt: r.createdAt,
      consentStatus: r.consents[0]?.consentStatus ?? null,
      membershipStatus: r.membershipStatus,
    })),
  };
}

export async function getMemberDetail(admin: AdminIdentity, memberId: string) {
  if (!can(admin.role, "members:read")) return null;
  const student = await db().student.findUnique({
    where: { memberId },
    select: {
      memberId: true,
      fullName: true,
      age: true,
      city: true,
      state: true,
      parentConcerns: true,
      membershipStatus: true,
      activatedAt: true,
      createdAt: true,
      updatedAt: true,
      guardian: { select: { fullName: true, email: true, phone: true, emailVerifiedAt: true, createdAt: true } },
      consents: {
        orderBy: { createdAt: "desc" },
        select: {
          consentStatus: true,
          consentMethod: true,
          policyVersion: true,
          consentTimestamp: true,
          verificationMethod: true,
          verificationTimestamp: true,
          verificationNotes: true,
          verifiedByAdmin: { select: { name: true } },
        },
      },
    },
  });
  if (!student) return null;
  const sensitive = can(admin.role, "members:read_sensitive");
  // Viewing an individual record is itself a sensitive action.
  await audit(admin.id, "member.view", `student:${memberId}`, { sensitive });
  return {
    ...student,
    parentConcerns: sensitive ? student.parentConcerns : null,
    guardian: {
      ...student.guardian,
      email: sensitive ? student.guardian.email : maskEmail(student.guardian.email),
      phone: sensitive ? student.guardian.phone : maskPhone(student.guardian.phone),
    },
    canSeeSensitive: sensitive,
    canUpdate: can(admin.role, "members:update"),
  };
}

export const statusUpdateSchema = z.object({
  status: z.enum(membershipStatuses),
  reason: z.string().trim().max(500).optional(),
});

export async function updateMembershipStatus(admin: AdminIdentity, memberId: string, raw: unknown): Promise<Result> {
  if (!can(admin.role, "members:update")) return FORBIDDEN;
  const parsed = statusUpdateSchema.safeParse(raw);
  if (!parsed.success) return fail(400, "INVALID_INPUT", "Choose a valid status.");
  const student = await db().student.findUnique({
    where: { memberId },
    select: { id: true, membershipStatus: true, consents: { where: { consentStatus: "VERIFIED" }, take: 1, select: { id: true } } },
  });
  if (!student) return NOT_FOUND;
  const { status, reason } = parsed.data;
  // A membership cannot be activated without verified guardian consent.
  if (status === "ACTIVE" && student.consents.length === 0) {
    return fail(409, "CONSENT_NOT_VERIFIED", "Verify the guardian before activating this membership.");
  }
  await db().student.update({
    where: { id: student.id },
    data: { membershipStatus: status, ...(status === "ACTIVE" ? { activatedAt: new Date() } : {}) },
  });
  await audit(admin.id, "member.status_changed", `student:${memberId}`, { from: student.membershipStatus, to: status, reason });
  return { ok: true };
}

const methods = Object.keys(GUARDIAN_VERIFICATION_METHODS) as [string, ...string[]];
export const verifyGuardianSchema = z.object({
  method: z.enum(methods, { error: "Choose how the guardian was verified." }),
  notes: z.string().trim().max(1000).optional(),
});

/**
 * Records that an administrator verified the guardian (manual_review mode) and
 * activates the membership. Requires the guardian's email to be confirmed first.
 */
export async function verifyGuardian(admin: AdminIdentity, memberId: string, raw: unknown): Promise<Result> {
  if (!can(admin.role, "members:update")) return FORBIDDEN;
  const parsed = verifyGuardianSchema.safeParse(raw);
  if (!parsed.success) return fail(400, "INVALID_INPUT", "Choose how the guardian was verified.");

  const student = await db().student.findUnique({
    where: { memberId },
    select: {
      id: true,
      fullName: true,
      membershipStatus: true,
      guardian: { select: { email: true, emailVerifiedAt: true } },
      consents: { orderBy: { createdAt: "desc" }, take: 1, select: { id: true, consentStatus: true } },
    },
  });
  if (!student) return NOT_FOUND;
  if (!student.guardian.emailVerifiedAt) {
    return fail(409, "EMAIL_NOT_VERIFIED", "The guardian has not confirmed their email address yet.");
  }
  const consent = student.consents[0];
  if (!consent || !["GIVEN", "VERIFIED"].includes(consent.consentStatus)) {
    return fail(409, "NO_CONSENT", "There is no consent declaration to verify for this member.");
  }
  const now = new Date();
  await db().$transaction([
    db().consent.update({
      where: { id: consent.id },
      data: {
        consentStatus: "VERIFIED",
        verificationMethod: parsed.data.method,
        verificationTimestamp: now,
        verifiedByAdminId: admin.id,
        verificationNotes: parsed.data.notes || null,
      },
    }),
    db().student.update({
      where: { id: student.id },
      data:
        student.membershipStatus === "PENDING_GUARDIAN_VERIFICATION"
          ? { membershipStatus: "ACTIVE", activatedAt: now }
          : {},
    }),
  ]);
  await audit(admin.id, "member.guardian_verified", `student:${memberId}`, { method: parsed.data.method });
  if (student.membershipStatus === "PENDING_GUARDIAN_VERIFICATION") {
    await sendEmail(membershipActivatedEmail(student.guardian.email, student.fullName, memberId, `${env().APP_URL}/dashboard`));
  }
  return { ok: true };
}

// ---------------------------------------------------------------------------
// CSV export
// ---------------------------------------------------------------------------

/**
 * Quotes a CSV cell and neutralises spreadsheet formula injection
 * (cells starting with = + - @ tab or CR are prefixed with an apostrophe).
 */
export function csvCell(value: unknown): string {
  let s = value === null || value === undefined ? "" : value instanceof Date ? value.toISOString() : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

const EXPORT_LIMIT = 50_000;

export async function exportMembersCsv(admin: AdminIdentity, filters: MemberFilters): Promise<Result<{ csv: string; count: number }>> {
  if (!can(admin.role, "members:export")) return FORBIDDEN;
  const rows = await db().student.findMany({
    where: whereFor(filters),
    orderBy: { createdAt: "asc" },
    take: EXPORT_LIMIT,
    select: { ...listSelect, parentConcerns: true },
  });
  const header = [
    "Member ID", "Student Name", "Age", "Parent/Guardian Name", "Guardian Email", "Phone", "City", "State",
    "Registration Date", "Consent Status", "Membership Status", "Parent Expectations and Concerns",
  ];
  const lines = [header.map(csvCell).join(",")];
  for (const r of rows) {
    lines.push(
      [
        r.memberId, r.fullName, r.age, r.guardian.fullName, r.guardian.email, r.guardian.phone, r.city, r.state,
        r.createdAt, r.consents[0]?.consentStatus ?? "", r.membershipStatus, r.parentConcerns,
      ]
        .map(csvCell)
        .join(","),
    );
  }
  await audit(admin.id, "members.exported", null, { count: rows.length, filters: { ...filters, page: undefined } });
  // UTF-8 BOM so Excel shows Indian-language names correctly.
  return { ok: true, csv: "﻿" + lines.join("\r\n") + "\r\n", count: rows.length };
}
