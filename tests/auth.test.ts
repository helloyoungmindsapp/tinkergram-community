import { describe, expect, it } from "vitest";
import { db } from "@/server/db";
import { memoryOutbox } from "@/server/email";
import { login, logout, requestPasswordReset, resetPassword, validateSession } from "@/server/services/guardian-auth";
import { registerMember, verifyEmail } from "@/server/services/registration";
import { freshIp, tokenFromLastEmail, validRegistration } from "./helpers";

const EMAIL = "priya.sharma@example.com";
const PASSWORD = "correct horse battery";

async function registeredAndVerified() {
  await registerMember(validRegistration(), freshIp());
  await verifyEmail(tokenFromLastEmail("/verify-email"), freshIp());
}

describe("login and sessions", () => {
  it("refuses login until the email is confirmed", async () => {
    await registerMember(validRegistration(), freshIp());
    const res = await login({ email: EMAIL, password: PASSWORD }, freshIp());
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe("EMAIL_NOT_VERIFIED");
  });

  it("logs in with the right password (email is case-insensitive) and creates a hashed session", async () => {
    await registeredAndVerified();
    const res = await login({ email: "PRIYA.sharma@example.com", password: PASSWORD }, freshIp());
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    const session = await validateSession(res.token);
    expect(session?.guardianId).toBeTruthy();
    // Only the hash is stored.
    expect(await db().session.findFirst({ where: { id: res.token } })).toBeNull();
  });

  it("gives the same answer for a wrong password and an unknown email", async () => {
    await registeredAndVerified();
    const wrong = await login({ email: EMAIL, password: "wrong password!" }, freshIp());
    const unknown = await login({ email: "nobody@example.com", password: "wrong password!" }, freshIp());
    expect(wrong).toEqual(unknown);
    expect(wrong.ok).toBe(false);
  });

  it("locks an email after repeated failures, even from different IPs", async () => {
    await registeredAndVerified();
    for (let i = 0; i < 5; i++) await login({ email: EMAIL, password: "wrong password!" }, freshIp());
    const res = await login({ email: EMAIL, password: PASSWORD }, freshIp());
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(429);
  });

  it("logout invalidates the session", async () => {
    await registeredAndVerified();
    const res = await login({ email: EMAIL, password: PASSWORD }, freshIp());
    if (!res.ok) throw new Error("login failed");
    await logout(res.token);
    expect(await validateSession(res.token)).toBeNull();
  });

  it("expired sessions are rejected", async () => {
    await registeredAndVerified();
    const res = await login({ email: EMAIL, password: PASSWORD }, freshIp());
    if (!res.ok) throw new Error("login failed");
    await db().session.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });
    expect(await validateSession(res.token)).toBeNull();
  });

  it("rejects missing or forged session tokens", async () => {
    expect(await validateSession(undefined)).toBeNull();
    expect(await validateSession("forged-token-value-that-does-not-exist")).toBeNull();
  });
});

describe("password recovery", () => {
  it("does not reveal whether an email is registered", async () => {
    await registeredAndVerified();
    memoryOutbox.length = 0;
    const known = await requestPasswordReset(EMAIL, freshIp());
    const unknown = await requestPasswordReset("nobody@example.com", freshIp());
    expect(known).toEqual(unknown);
    expect(memoryOutbox).toHaveLength(1);
    expect(memoryOutbox[0].to).toBe(EMAIL);
  });

  it("resets the password once, revokes sessions, and the old password stops working", async () => {
    await registeredAndVerified();
    const before = await login({ email: EMAIL, password: PASSWORD }, freshIp());
    if (!before.ok) throw new Error("login failed");

    await requestPasswordReset(EMAIL, freshIp());
    const token = tokenFromLastEmail("/reset-password");
    const res = await resetPassword({ token, password: "a brand new passphrase", confirmPassword: "a brand new passphrase" }, freshIp());
    expect(res.ok).toBe(true);

    expect(await validateSession(before.token)).toBeNull();
    expect((await login({ email: EMAIL, password: PASSWORD }, freshIp())).ok).toBe(false);
    expect((await login({ email: EMAIL, password: "a brand new passphrase" }, freshIp())).ok).toBe(true);

    const again = await resetPassword({ token, password: "yet another passphrase", confirmPassword: "yet another passphrase" }, freshIp());
    expect(again.ok).toBe(false);
  });

  it("rejects expired reset tokens", async () => {
    await registeredAndVerified();
    await requestPasswordReset(EMAIL, freshIp());
    const token = tokenFromLastEmail("/reset-password");
    await db().guardianToken.updateMany({ where: { purpose: "PASSWORD_RESET" }, data: { expiresAt: new Date(Date.now() - 1) } });
    const res = await resetPassword({ token, password: "a brand new passphrase", confirmPassword: "a brand new passphrase" }, freshIp());
    expect(res.ok).toBe(false);
  });

  it("a new reset request invalidates the previous link", async () => {
    await registeredAndVerified();
    await requestPasswordReset(EMAIL, freshIp());
    const first = tokenFromLastEmail("/reset-password");
    await requestPasswordReset(EMAIL, freshIp());
    const res = await resetPassword({ token: first, password: "a brand new passphrase", confirmPassword: "a brand new passphrase" }, freshIp());
    expect(res.ok).toBe(false);
  });
});
