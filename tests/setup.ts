import { afterAll, beforeEach } from "vitest";
import { db } from "@/server/db";
import { memoryOutbox } from "@/server/email";
import { resetEnvCache } from "@/server/env";

beforeEach(async () => {
  resetEnvCache();
  memoryOutbox.length = 0;
  // Clean slate per test. The member-number sequence is NOT reset, exactly as in production.
  await db().$executeRawUnsafe(
    `TRUNCATE audit_logs, admin_sessions, admins, sessions, guardian_tokens, consents, students, guardians, rate_limits CASCADE`,
  );
});

afterAll(async () => {
  await db().$disconnect();
});
