/** API route tests (route handlers called directly; Google replaced by the fake). */
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { POST as postIdea } from "@/app/api/ideas/route";
import { POST as postMembership } from "@/app/api/membership/route";
import { MAX_UPLOAD_BYTES } from "@/config/ideas";
import { PNG, freshIp, ideaRows, memberRows, validIdeaFields, validMembership } from "./helpers";

const ORIGIN = "http://localhost:3000";

function membershipRequest(body: unknown, headers: Record<string, string> = {}) {
  return new NextRequest(`${ORIGIN}/api/membership`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: ORIGIN, "x-real-ip": freshIp(), ...headers },
    body: JSON.stringify(body),
  });
}

async function ideaRequest(fields: Record<string, unknown>, files: { name: string; data: Buffer }[] = [], headers: Record<string, string> = {}) {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.set(k, v === true ? "on" : v === false ? "" : String(v));
  for (const f of files) form.append("file", new Blob([new Uint8Array(f.data)]), f.name);
  // Serialise like a browser would, so Content-Length is present.
  const probe = new Request(ORIGIN, { method: "POST", body: form });
  const body = Buffer.from(await probe.arrayBuffer());
  return new NextRequest(`${ORIGIN}/api/ideas`, {
    method: "POST",
    headers: {
      "content-type": probe.headers.get("content-type")!,
      "content-length": String(body.length),
      origin: ORIGIN,
      "x-real-ip": freshIp(),
      ...headers,
    },
    body,
  });
}

describe("POST /api/membership", () => {
  it("saves a registration and returns only the reference", async () => {
    const res = await postMembership(membershipRequest(validMembership()));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ ok: true, reference: "TG000001" });
    expect(memberRows()).toHaveLength(1);
  });

  it("returns field errors for invalid input", async () => {
    const res = await postMembership(membershipRequest(validMembership({ age: "3" })));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.fields.age).toMatch(/aged 6–19/);
    expect(body).not.toHaveProperty("status");
  });

  it.each([
    ["a foreign Origin", { origin: "https://evil.example" }],
    ["a 'null' Origin", { origin: "null" }],
  ])("blocks a cross-site request with %s", async (_l, headers) => {
    const res = await postMembership(membershipRequest(validMembership(), headers));
    expect(res.status).toBe(403);
    expect(memberRows()).toHaveLength(0);
  });

  it("rejects non-JSON and oversized bodies", async () => {
    const res1 = await postMembership(membershipRequest(validMembership(), { "content-type": "text/plain" }));
    expect(res1.status).toBe(400);
    const res2 = await postMembership(membershipRequest(validMembership({ parentExpectations: "x".repeat(20_000) })));
    expect(res2.status).toBe(400);
  });

  it("returns 503 with a friendly message when Google Sheets is down", async () => {
    const { google } = await import("./setup");
    google.fail("sheets.read", 503);
    const res = await postMembership(membershipRequest(validMembership()));
    expect(res.status).toBe(503);
    expect((await res.json()).message).toMatch(/nothing has been submitted/);
  });
});

describe("POST /api/ideas", () => {
  it("accepts a multipart submission with one file", async () => {
    const res = await postIdea(await ideaRequest(validIdeaFields(), [{ name: "idea.png", data: PNG }]));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, reference: expect.stringMatching(/^SI-\d{4}-00001$/) });
    expect(ideaRows()).toHaveLength(1);
  });

  it("rejects more than one attachment", async () => {
    const res = await postIdea(await ideaRequest(validIdeaFields(), [{ name: "a.png", data: PNG }, { name: "b.png", data: PNG }]));
    expect(res.status).toBe(400);
    expect((await res.json()).fields.file).toMatch(/one file/);
  });

  it("refuses a request larger than the upload limit before reading it", async () => {
    const req = await ideaRequest(validIdeaFields(), [{ name: "a.png", data: PNG }], { "content-length": String(MAX_UPLOAD_BYTES + 300 * 1024) });
    const res = await postIdea(req);
    expect(res.status).toBe(413);
  });

  it("blocks cross-site uploads and non-multipart bodies", async () => {
    expect((await postIdea(await ideaRequest(validIdeaFields(), [], { origin: "https://evil.example" }))).status).toBe(403);
    const json = new NextRequest(`${ORIGIN}/api/ideas`, { method: "POST", headers: { origin: ORIGIN, "content-type": "application/json" }, body: "{}" });
    expect((await postIdea(json)).status).toBe(400);
  });

  it("exposes no way to read records back (write-only API)", async () => {
    const membershipRoute = await import("@/app/api/membership/route");
    const ideasRoute = await import("@/app/api/ideas/route");
    expect(Object.keys(membershipRoute)).not.toContain("GET");
    expect(Object.keys(ideasRoute)).not.toContain("GET");
  });
});
