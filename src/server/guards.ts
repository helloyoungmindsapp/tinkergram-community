/**
 * Process-local safeguards. TinkerGram runs as a single Node.js process (PM2 fork mode, one
 * instance — see deploy/ecosystem.config.cjs), so in-memory state is authoritative.
 */

// ---- Serialised sections ---------------------------------------------------
// Reference numbers are derived from the sheet ("highest so far + 1") and duplicates are
// checked by reading the sheet, so read-check-append must not interleave.
const chains = new Map<string, Promise<unknown>>();

export function withLock<T>(name: string, fn: () => Promise<T>): Promise<T> {
  const previous = chains.get(name) ?? Promise.resolve();
  const run = previous.then(fn, fn);
  chains.set(
    name,
    run.catch(() => undefined),
  );
  return run;
}

// ---- Rate limiting -----------------------------------------------------------
type Window = { count: number; start: number };
const windows = new Map<string, Window>();

export const RATE_LIMITS = {
  membership: { limit: 10, windowMs: 60 * 60_000 },
  idea: { limit: 10, windowMs: 60 * 60_000 },
  /** All idea uploads together, to protect Drive quota from a distributed flood. */
  ideaGlobal: { limit: 300, windowMs: 60 * 60_000 },
} as const;

/** Fixed-window counter. Returns false when the caller is over the limit. */
export function consumeRateLimit(kind: keyof typeof RATE_LIMITS, key: string): boolean {
  const { limit, windowMs } = RATE_LIMITS[kind];
  const id = `${kind}:${key}`;
  const now = Date.now();
  const w = windows.get(id);
  if (!w || now - w.start >= windowMs) {
    windows.set(id, { count: 1, start: now });
    if (windows.size > 50_000) pruneWindows(now);
    return true;
  }
  w.count++;
  return w.count <= limit;
}

function pruneWindows(now: number) {
  for (const [id, w] of windows) if (now - w.start >= 60 * 60_000) windows.delete(id);
}

/** For tests. */
export function resetGuards() {
  windows.clear();
  chains.clear();
}

// ---- Spam checks -------------------------------------------------------------
/** Minimum time a person needs to fill a form; faster submissions are almost always bots. */
export const MIN_FILL_MS = 3_000;

/**
 * Honeypot (a hidden field people never fill) + time-to-fill.
 * `startedAt` is the client timestamp when the form was opened.
 */
export function looksLikeSpam(honeypot: unknown, startedAt: unknown, now = Date.now()): boolean {
  if (typeof honeypot === "string" && honeypot.trim() !== "") return true;
  const started = Number(startedAt);
  if (!Number.isFinite(started)) return true;
  return now - started < MIN_FILL_MS;
}
