import { createHash, randomBytes } from "node:crypto";
import { hash, verify } from "@node-rs/argon2";

/** 256-bit random token, URL-safe. Used for sessions, email verification and password reset. */
export function generateToken(): string {
  return randomBytes(32).toString("base64url");
}

/** Only token hashes are stored in the database, so a database leak does not leak live tokens. */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

// Argon2id with OWASP-recommended minimum parameters (19 MiB memory, 2 iterations).
const ARGON2_OPTIONS = {
  algorithm: 2, // Argon2id (the package exports this as a const enum, unusable with isolatedModules)
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
} as const;

export function hashPassword(password: string): Promise<string> {
  return hash(password, ARGON2_OPTIONS);
}

export async function verifyPassword(passwordHash: string, password: string): Promise<boolean> {
  try {
    return await verify(passwordHash, password);
  } catch {
    return false;
  }
}

// Used to spend the same time on unknown accounts as on known ones (avoids user enumeration by timing).
let dummyHash: Promise<string> | null = null;
export async function verifyAgainstDummy(password: string): Promise<void> {
  dummyHash ??= hashPassword("tinkergram-timing-equaliser");
  await verifyPassword(await dummyHash, password);
}
