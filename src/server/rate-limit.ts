import type { Db } from "./db";

export type RateLimitRule = { limit: number; windowSeconds: number };

/** Limits for each protected action. Keys are combined with an IP or email. */
export const RATE_LIMITS = {
  login: { limit: 10, windowSeconds: 15 * 60 },
  loginEmail: { limit: 5, windowSeconds: 15 * 60 },
  register: { limit: 5, windowSeconds: 60 * 60 },
  passwordReset: { limit: 5, windowSeconds: 60 * 60 },
  resendVerification: { limit: 3, windowSeconds: 60 * 60 },
  verifyToken: { limit: 20, windowSeconds: 15 * 60 },
  adminLogin: { limit: 5, windowSeconds: 15 * 60 },
} satisfies Record<string, RateLimitRule>;

/**
 * Fixed-window counter stored in PostgreSQL, so limits hold across every
 * app process. One atomic statement: no race between read and write.
 * Returns true if the action is allowed.
 */
export async function consumeRateLimit(db: Db, key: string, rule: RateLimitRule): Promise<boolean> {
  const rows = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO rate_limits (key, count, window_start)
    VALUES (${key}, 1, now())
    ON CONFLICT (key) DO UPDATE SET
      count = CASE WHEN rate_limits.window_start < now() - make_interval(secs => ${rule.windowSeconds})
                   THEN 1 ELSE rate_limits.count + 1 END,
      window_start = CASE WHEN rate_limits.window_start < now() - make_interval(secs => ${rule.windowSeconds})
                   THEN now() ELSE rate_limits.window_start END
    RETURNING count`;
  return (rows[0]?.count ?? 1) <= rule.limit;
}

export async function clearRateLimit(db: Db, key: string): Promise<void> {
  await db.rateLimit.deleteMany({ where: { key } });
}
