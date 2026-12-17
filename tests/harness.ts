/**
 * A small Vitest-compatible layer over Node's built-in test runner (node:test), so the backend tests run
 * with no extra dependency: `npm test` → `node --import ./tests/register.mjs --test tests/*.test.ts`.
 * Only the matchers these tests use are provided.
 */
import assert from "node:assert/strict";
import { beforeEach as nodeBeforeEach, describe as nodeDescribe, it as nodeIt } from "node:test";

type Fn = () => unknown | Promise<unknown>;

export const describe = (name: string, fn: () => void) => nodeDescribe(name, fn);
export const beforeEach = (fn: Fn) => nodeBeforeEach(fn as () => void);

function format(title: string, args: unknown[]): string {
  let i = 0;
  return title.replace(/%[sjd]/g, () => {
    const v = args[i++];
    return typeof v === "string" ? v : JSON.stringify(v);
  });
}

type It = ((name: string, fn: Fn) => void) & {
  // Like Vitest's: each case is spread into the test's arguments. Loosely typed on purpose.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  each: (cases: readonly unknown[]) => (name: string, fn: (...args: any[]) => unknown) => void;
};
export const it: It = Object.assign((name: string, fn: Fn) => void nodeIt(name, fn as () => void), {
  each:
    (cases: readonly unknown[]) =>
    (name: string, fn: (...args: never[]) => unknown) => {
      cases.forEach((c, k) => {
        const args = (Array.isArray(c) ? c : [c]) as never[];
        nodeIt(`${format(name, args)} #${k + 1}`, async () => void (await fn(...args)));
      });
    },
});

const ARRAY_CONTAINING = Symbol("arrayContaining");
type Containing = { [ARRAY_CONTAINING]: unknown[] };

/** Deep partial match: every key in `expected` must match `actual` (arrays: same length, each item matched). */
function matches(actual: unknown, expected: unknown): boolean {
  if (expected && typeof expected === "object" && ARRAY_CONTAINING in (expected as object)) {
    const want = (expected as Containing)[ARRAY_CONTAINING];
    return Array.isArray(actual) && want.every((w) => actual.some((a) => matches(a, w)));
  }
  if (expected instanceof RegExp) return typeof actual === "string" && expected.test(actual);
  if (Array.isArray(expected)) return Array.isArray(actual) && actual.length === expected.length && expected.every((e, i) => matches(actual[i], e));
  if (expected && typeof expected === "object") {
    if (!actual || typeof actual !== "object") return false;
    return Object.entries(expected).every(([k, v]) => matches((actual as Record<string, unknown>)[k], v));
  }
  return Object.is(actual, expected);
}

function strictEqual(actual: unknown, expected: unknown): boolean {
  if (expected && typeof expected === "object" && ARRAY_CONTAINING in (expected as object)) return matches(actual, expected);
  try {
    // Like Vitest's toEqual: compares values, not prototypes (objects from the vm sandbox have their own).
    const plain = (v: unknown) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
    assert.deepStrictEqual(plain(actual), plain(expected));
    return true;
  } catch {
    return false;
  }
}

function matchers(actual: unknown, negate: boolean) {
  const check = (pass: boolean, what: string) => {
    if (pass === negate) assert.fail(`expected ${JSON.stringify(actual)?.slice(0, 600)} ${negate ? "not " : ""}${what}`);
  };
  return {
    toBe: (e: unknown) => check(Object.is(actual, e), `to be ${JSON.stringify(e)}`),
    toEqual: (e: unknown) => check(strictEqual(actual, e), `to equal ${JSON.stringify(e)?.slice(0, 600)}`),
    toMatchObject: (e: object) => check(matches(actual, e), `to match ${JSON.stringify(e)}`),
    toMatch: (re: RegExp | string) => check(typeof actual === "string" && (typeof re === "string" ? actual.includes(re) : re.test(actual)), `to match ${re}`),
    toContain: (e: unknown) => check((Array.isArray(actual) || typeof actual === "string") && (actual as string).includes(e as string), `to contain ${JSON.stringify(e)}`),
    toHaveLength: (n: number) => check((actual as { length?: number })?.length === n, `to have length ${n}`),
    toBeUndefined: () => check(actual === undefined, "to be undefined"),
  };
}

export const expect = Object.assign(
  (actual: unknown) => Object.assign(matchers(actual, false), { not: matchers(actual, true) }),
  { arrayContaining: (items: unknown[]): unknown => ({ [ARRAY_CONTAINING]: items }) },
);
