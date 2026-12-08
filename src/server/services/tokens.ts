import type { TokenPurpose } from "@/generated/prisma/client";
import { generateToken, hashToken } from "../crypto";
import { db } from "../db";

export const TOKEN_TTL_MINUTES: Record<TokenPurpose, number> = {
  EMAIL_VERIFICATION: 24 * 60,
  PASSWORD_RESET: 30,
};

type Tx = Pick<ReturnType<typeof db>, "guardianToken">;

/**
 * Issues a single-use token and invalidates any earlier unused token of the
 * same purpose for that guardian. Returns the raw token (sent by email only).
 */
export async function issueGuardianToken(tx: Tx, guardianId: string, purpose: TokenPurpose): Promise<string> {
  const now = new Date();
  await tx.guardianToken.updateMany({
    where: { guardianId, purpose, usedAt: null },
    data: { usedAt: now },
  });
  const token = generateToken();
  await tx.guardianToken.create({
    data: {
      guardianId,
      purpose,
      tokenHash: hashToken(token),
      expiresAt: new Date(now.getTime() + TOKEN_TTL_MINUTES[purpose] * 60_000),
    },
  });
  return token;
}

/**
 * Atomically consumes a token: it is marked used in the same statement that
 * checks it, so two concurrent requests cannot both succeed.
 * Returns the guardian id, or null if the token is unknown, used or expired.
 */
export async function consumeGuardianToken(token: string, purpose: TokenPurpose): Promise<string | null> {
  const tokenHash = hashToken(token);
  const now = new Date();
  const { count } = await db().guardianToken.updateMany({
    where: { tokenHash, purpose, usedAt: null, expiresAt: { gt: now } },
    data: { usedAt: now },
  });
  if (count !== 1) return null;
  const row = await db().guardianToken.findUnique({ where: { tokenHash }, select: { guardianId: true } });
  return row?.guardianId ?? null;
}
