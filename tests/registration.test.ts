import { describe, expect, it } from "vitest";
import { db } from "@/server/db";
import { memoryOutbox } from "@/server/email";
import { registerMember, resendVerification, verifyEmail } from "@/server/services/registration";
import { freshIp, tokenFromLastEmail, validRegistration } from "./helpers";

describe("registration", () => {
  it("stores guardian, student and consent in PostgreSQL with a TG member ID", async () => {
    const res = await registerMember(validRegistration(), freshIp());
    expect(res.ok).toBe(true);

    const guardian = await db().guardian.findUniqueOrThrow({
      where: { email: "priya.sharma@example.com" },
      include: { students: true, consents: true },
    });
    expect(guardian.fullName).toBe("Priya Sharma");
    expect(guardian.phone).toBe("+919876543210");
    expect(guardian.emailVerifiedAt).toBeNull();

    const [student] = guardian.students;
    expect(student.memberId).toMatch(/^TG\d{6}$/);
    expect(student.age).toBe(12);
    expect(student.state).toBe("Maharashtra");
    expect(student.parentConcerns).toContain("robotics");
    expect(student.membershipStatus).toBe("PENDING_EMAIL_VERIFICATION");

    const [consent] = guardian.consents;
    expect(consent.consentStatus).toBe("GIVEN");
    expect(consent.consentMethod).toBe("online_declaration");
    expect(consent.policyVersion).toBe("test-v1");
    expect(consent.consentTimestamp).toBeInstanceOf(Date);
    expect(consent.verificationTimestamp).toBeNull();

    expect(memoryOutbox).toHaveLength(1);
    expect(memoryOutbox[0].to).toBe("priya.sharma@example.com");
  });

  it("hashes passwords with Argon2id and never stores them in plain text", async () => {
    await registerMember(validRegistration(), freshIp());
    const g = await db().guardian.findUniqueOrThrow({ where: { email: "priya.sharma@example.com" } });
    expect(g.passwordHash.startsWith("$argon2id$")).toBe(true);
    expect(g.passwordHash).not.toContain("correct horse battery");
  });

  it("generates unique, increasing member IDs", async () => {
    await registerMember(validRegistration({ guardianEmail: "a@example.com" }), freshIp());
    await registerMember(validRegistration({ guardianEmail: "b@example.com" }), freshIp());
    const ids = (await db().student.findMany({ orderBy: { createdAt: "asc" } })).map((s) => s.memberId);
    expect(ids).toHaveLength(2);
    expect(Number(ids[1].slice(2))).toBe(Number(ids[0].slice(2)) + 1);
  });

  it.each([
    ["negative age", { age: -3 }, "age"],
    ["too old", { age: 45 }, "age"],
    ["decimal age", { age: 12.5 }, "age"],
    ["non-numeric age", { age: "twelve" }, "age"],
    ["bad email", { guardianEmail: "not-an-email" }, "guardianEmail"],
    ["short Indian mobile", { phone: "98765" }, "phone"],
    ["Indian number starting with 5", { phone: "5876543210" }, "phone"],
    ["unknown state", { state: "Atlantis" }, "state"],
    ["missing student name", { studentName: " " }, "studentName"],
    ["script in name", { studentName: "<script>alert(1)</script>" }, "studentName"],
    ["password mismatch", { confirmPassword: "something else" }, "confirmPassword"],
    ["short password", { password: "short", confirmPassword: "short" }, "password"],
    ["no guardian confirmation", { confirmGuardian: false }, "confirmGuardian"],
    ["policies not accepted", { acceptPolicies: undefined }, "acceptPolicies"],
  ])("rejects %s", async (_label, override, field) => {
    const res = await registerMember(validRegistration(override), freshIp());
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.status).toBe(400);
      expect(res.fields?.[field]).toBeTruthy();
    }
    expect(await db().guardian.count()).toBe(0);
  });

  it("accepts an international number and an empty concerns field", async () => {
    const res = await registerMember(
      validRegistration({ countryCode: "+971", phone: "501234567", parentConcerns: "", state: "Outside India" }),
      freshIp(),
    );
    expect(res.ok).toBe(true);
    const s = await db().student.findFirstOrThrow({ include: { guardian: true } });
    expect(s.guardian.phone).toBe("+971501234567");
    expect(s.parentConcerns).toBeNull();
  });

  it("does not create a duplicate account and does not reveal that the email exists", async () => {
    const first = await registerMember(validRegistration(), freshIp());
    const second = await registerMember(validRegistration({ guardianEmail: "PRIYA.SHARMA@example.com ", studentName: "Other Child" }), freshIp());
    expect(second).toEqual(first);
    expect(await db().guardian.count()).toBe(1);
    expect(await db().student.count()).toBe(1);
    expect(memoryOutbox.at(-1)?.subject).toMatch(/already have/);
  });

  it("rate-limits registrations per IP", async () => {
    const ip = freshIp();
    for (let i = 0; i < 5; i++) await registerMember(validRegistration({ guardianEmail: `p${i}@example.com` }), ip);
    const res = await registerMember(validRegistration({ guardianEmail: "p9@example.com" }), ip);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(429);
  });
});

describe("email verification and guardian-verification workflow", () => {
  it("manual_review: email confirmation moves to PENDING_GUARDIAN_VERIFICATION, not ACTIVE", async () => {
    await registerMember(validRegistration(), freshIp());
    const token = tokenFromLastEmail("/verify-email");
    const res = await verifyEmail(token, freshIp());
    expect(res).toEqual({ ok: true, activated: false });

    const s = await db().student.findFirstOrThrow({ include: { guardian: true, consents: true } });
    expect(s.guardian.emailVerifiedAt).toBeInstanceOf(Date);
    expect(s.membershipStatus).toBe("PENDING_GUARDIAN_VERIFICATION");
    expect(s.consents[0].consentStatus).toBe("GIVEN");
  });

  it("tokens are single-use", async () => {
    await registerMember(validRegistration(), freshIp());
    const token = tokenFromLastEmail("/verify-email");
    expect((await verifyEmail(token, freshIp())).ok).toBe(true);
    expect((await verifyEmail(token, freshIp())).ok).toBe(false);
  });

  it("expired tokens are rejected", async () => {
    await registerMember(validRegistration(), freshIp());
    const token = tokenFromLastEmail("/verify-email");
    await db().guardianToken.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });
    expect((await verifyEmail(token, freshIp())).ok).toBe(false);
  });

  it("garbage tokens are rejected", async () => {
    expect((await verifyEmail("x".repeat(43), freshIp())).ok).toBe(false);
    expect((await verifyEmail("'; DROP TABLE students; --", freshIp())).ok).toBe(false);
  });

  it("resending invalidates the earlier link", async () => {
    await registerMember(validRegistration(), freshIp());
    const first = tokenFromLastEmail("/verify-email");
    await resendVerification("priya.sharma@example.com", freshIp());
    const second = tokenFromLastEmail("/verify-email");
    expect(second).not.toBe(first);
    expect((await verifyEmail(first, freshIp())).ok).toBe(false);
    expect((await verifyEmail(second, freshIp())).ok).toBe(true);
  });

  it("email_only mode activates and records the method honestly", async () => {
    process.env.GUARDIAN_VERIFICATION_MODE = "email_only";
    const { resetEnvCache } = await import("@/server/env");
    resetEnvCache();
    try {
      await registerMember(validRegistration(), freshIp());
      const res = await verifyEmail(tokenFromLastEmail("/verify-email"), freshIp());
      expect(res).toEqual({ ok: true, activated: true });
      const s = await db().student.findFirstOrThrow({ include: { consents: true } });
      expect(s.membershipStatus).toBe("ACTIVE");
      expect(s.consents[0].consentStatus).toBe("VERIFIED");
      expect(s.consents[0].verificationMethod).toBe("email_only");
    } finally {
      process.env.GUARDIAN_VERIFICATION_MODE = "manual_review";
      resetEnvCache();
    }
  });
});
