import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { isSameOrigin, readBody } from "@/server/http";

const req = (headers: Record<string, string>, body?: string) =>
  new NextRequest("http://localhost:3000/api/auth/login", { method: "POST", headers, body });

describe("CSRF origin check", () => {
  it("accepts our own origin", () => {
    expect(isSameOrigin(req({ origin: "http://localhost:3000" }))).toBe(true);
  });
  it("rejects other origins", () => {
    expect(isSameOrigin(req({ origin: "https://evil.example" }))).toBe(false);
    expect(isSameOrigin(req({ origin: "null" }))).toBe(false);
  });
  it("without Origin, requires Sec-Fetch-Site: same-origin", () => {
    expect(isSameOrigin(req({}))).toBe(false);
    expect(isSameOrigin(req({ "sec-fetch-site": "cross-site" }))).toBe(false);
    expect(isSameOrigin(req({ "sec-fetch-site": "same-origin" }))).toBe(true);
  });
});

describe("request body parsing", () => {
  it("parses JSON objects only", async () => {
    expect(await readBody(req({ "content-type": "application/json" }, '{"a":1}'))).toEqual({ a: 1 });
    expect(await readBody(req({ "content-type": "application/json" }, "[1,2]"))).toBeNull();
    expect(await readBody(req({ "content-type": "application/json" }, "{bad"))).toBeNull();
  });
  it("rejects oversized bodies", async () => {
    const big = JSON.stringify({ x: "a".repeat(20_000) });
    expect(await readBody(req({ "content-type": "application/json" }, big))).toBeNull();
  });
});
