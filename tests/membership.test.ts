/** MOCKED integration tests: membership → Google Sheets (fake Google API, real request building). */
import { describe, expect, it } from "vitest";
import { MEMBERSHIP_COLUMNS } from "@/server/storage";
import { nextMembershipReference, registerMember } from "@/server/services/membership";
import { freshIp, memberCell, memberRows, validMembership } from "./helpers";
import { google } from "./setup";

const ctx = () => ({ ip: freshIp() });

describe("membership registration", () => {
  it("saves the registration to the membership sheet and returns a reference", async () => {
    const res = await registerMember(validMembership(), ctx());
    expect(res).toEqual({ ok: true, reference: "TG000001" });

    const rows = memberRows();
    expect(rows).toHaveLength(1);
    const row = rows[0];
    expect(row).toHaveLength(MEMBERSHIP_COLUMNS.length);
    expect(memberCell(row, "Membership Reference")).toBe("TG000001");
    expect(memberCell(row, "Student Name")).toBe("Aarav Sharma");
    expect(memberCell(row, "Age")).toBe("12");
    expect(memberCell(row, "Parent/Guardian Email")).toBe("priya@example.com");
    expect(memberCell(row, "Phone")).toBe("+919876543210");
    expect(memberCell(row, "State")).toBe("Maharashtra");
    expect(memberCell(row, "Parent Expectations")).toBe("Confidence in building things.");
    expect(memberCell(row, "Consent Policy Version")).toBe("test-v1");
    expect(memberCell(row, "Registration Date")).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} IST$/);
  });

  it("writes the header row to an empty sheet so the first record is never mistaken for it", async () => {
    await registerMember(validMembership(), ctx());
    expect(google.rows("sheet-members", "Members")[0]).toEqual([...MEMBERSHIP_COLUMNS]);
    // The first record is visible to duplicate checks and numbering.
    expect(await registerMember(validMembership(), ctx())).toMatchObject({ status: 409 });
    expect(await registerMember(validMembership({ guardianEmail: "x@example.com" }), ctx())).toEqual({ ok: true, reference: "TG000002" });
  });

  it("does not overwrite an existing header row in the team's spreadsheet", async () => {
    google.sheets.set("sheet-members/Members", [[...MEMBERSHIP_COLUMNS], ["TG000005", "2026-01-01"]]);
    expect(await registerMember(validMembership(), ctx())).toEqual({ ok: true, reference: "TG000006" });
    expect(google.count("sheets.put")).toBe(0);
  });

  it("records consent as a declaration pending verification, never as verified", async () => {
    await registerMember(validMembership(), ctx());
    const row = memberRows()[0];
    expect(memberCell(row, "Consent Status")).toBe("Declared online - guardian verification pending");
    expect(memberCell(row, "Guardian Verification")).toBe("Pending");
    expect(row.join(" ")).not.toMatch(/verified(?! *pending)/i);
  });

  it("authenticates with a signed service-account JWT and writes with RAW input (no formulas)", async () => {
    await registerMember(validMembership({ parentExpectations: "=HYPERLINK(\"http://evil\")" }), ctx());
    const token = google.tokenRequests[0];
    expect(token.get("grant_type")).toBe("urn:ietf:params:oauth:grant-type:jwt-bearer");
    const claims = JSON.parse(Buffer.from(token.get("assertion")!.split(".")[1], "base64url").toString());
    expect(claims.scope).toContain("https://www.googleapis.com/auth/spreadsheets");
    const append = google.calls.find((c) => c.op === "sheets.append")!;
    expect(new URL(append.url).searchParams.get("valueInputOption")).toBe("RAW");
    // Stored as plain text exactly as typed.
    expect(memberCell(memberRows()[0], "Parent Expectations")).toBe("=HYPERLINK(\"http://evil\")");
  });

  describe("membership references", () => {
    it("are sequential and unique", async () => {
      const a = await registerMember(validMembership(), ctx());
      const b = await registerMember(validMembership({ guardianEmail: "b@example.com" }), ctx());
      const c = await registerMember(validMembership({ guardianEmail: "c@example.com" }), ctx());
      expect([a, b, c].map((r) => r.ok && r.reference)).toEqual(["TG000001", "TG000002", "TG000003"]);
    });

    it("continue from the highest reference already in the sheet", () => {
      expect(nextMembershipReference([["TG000041"], ["TG000007"], ["note"], []])).toBe("TG000042");
      expect(nextMembershipReference([])).toBe("TG000001");
    });

    it("stay unique when many families register at the same moment", async () => {
      const results = await Promise.all(
        Array.from({ length: 8 }, (_, i) => registerMember(validMembership({ guardianEmail: `family${i}@example.com` }), ctx())),
      );
      const refs = results.map((r) => (r.ok ? r.reference : null));
      expect(new Set(refs).size).toBe(8);
      expect(memberRows()).toHaveLength(8);
    });
  });

  describe("duplicate prevention", () => {
    it("returns the original reference when the same form is submitted twice (double click / retry)", async () => {
      const form = validMembership();
      const [first, second] = await Promise.all([registerMember(form, ctx()), registerMember(form, ctx())]);
      expect(first).toEqual({ ok: true, reference: "TG000001" });
      expect(second).toEqual({ ok: true, reference: "TG000001" });
      expect(memberRows()).toHaveLength(1);
    });

    it("refuses a second registration of the same student with the same guardian email", async () => {
      await registerMember(validMembership(), ctx());
      const again = await registerMember(validMembership({ studentName: "aarav  sharma", guardianEmail: "PRIYA@example.com" }), ctx());
      expect(again).toMatchObject({ ok: false, status: 409, code: "DUPLICATE" });
      expect(memberRows()).toHaveLength(1);
    });

    it("allows a sibling registered by the same guardian", async () => {
      await registerMember(validMembership(), ctx());
      const sibling = await registerMember(validMembership({ studentName: "Diya Sharma", age: "8" }), ctx());
      expect(sibling).toEqual({ ok: true, reference: "TG000002" });
    });
  });

  describe("validation", () => {
    const cases: [string, Record<string, unknown>, string][] = [
      ["missing student name", { studentName: "" }, "studentName"],
      ["age below range", { age: "4" }, "age"],
      ["age not a whole number", { age: "9.5" }, "age"],
      ["invalid email", { guardianEmail: "not-an-email" }, "guardianEmail"],
      ["invalid Indian mobile", { phone: "12345" }, "phone"],
      ["unknown state", { state: "Atlantis" }, "state"],
      ["markup in a name", { guardianName: "<script>x</script>" }, "guardianName"],
      ["guardian declaration not ticked", { confirmGuardian: false }, "confirmGuardian"],
      ["policies not accepted", { acceptPolicies: false }, "acceptPolicies"],
      ["expectations too long", { parentExpectations: "x".repeat(2001) }, "parentExpectations"],
    ];
    it.each(cases)("rejects %s and stores nothing", async (_label, override, field) => {
      const res = await registerMember(validMembership(override), ctx());
      expect(res.ok).toBe(false);
      if (!res.ok) expect(res.fields?.[field]).toBeTruthy();
      expect(google.count("sheets.append")).toBe(0);
    });

    it("accepts international numbers and an empty optional field", async () => {
      const res = await registerMember(validMembership({ countryCode: "+971", phone: "501234567", state: "Outside India", parentExpectations: "" }), ctx());
      expect(res.ok).toBe(true);
      expect(memberCell(memberRows()[0], "Phone")).toBe("+971501234567");
    });

    it("rejects a request without a valid submission key", async () => {
      const res = await registerMember(validMembership({ submissionKey: "x" }), ctx());
      expect(res).toMatchObject({ ok: false, code: "BAD_REQUEST" });
    });
  });

  describe("spam protection", () => {
    it("rejects bots that fill the hidden honeypot field", async () => {
      const res = await registerMember(validMembership({ website: "http://spam.example" }), ctx());
      expect(res).toMatchObject({ ok: false, code: "REJECTED" });
      expect(google.calls).toHaveLength(0);
    });

    it("rejects forms submitted faster than a person can fill them", async () => {
      const res = await registerMember(validMembership({ startedAt: String(Date.now() - 500) }), ctx());
      expect(res).toMatchObject({ ok: false, code: "REJECTED" });
    });

    it("rate-limits repeated registrations from one address", async () => {
      const ip = freshIp();
      for (let i = 0; i < 10; i++) {
        expect((await registerMember(validMembership({ guardianEmail: `p${i}@example.com` }), { ip })).ok).toBe(true);
      }
      expect(await registerMember(validMembership({ guardianEmail: "p11@example.com" }), { ip })).toMatchObject({ status: 429 });
    });
  });

  describe("Google Sheets failures", () => {
    it("reports an error (and stores nothing) when Sheets cannot be read", async () => {
      google.fail("sheets.read", 503);
      const res = await registerMember(validMembership(), ctx());
      expect(res).toMatchObject({ ok: false, status: 503, code: "STORAGE_UNAVAILABLE" });
      expect(google.count("sheets.append")).toBe(0);
    });

    it("retries a temporary Sheets error and then succeeds", async () => {
      google.fail("sheets.read", 503, { times: 1 });
      const res = await registerMember(validMembership(), ctx());
      expect(res.ok).toBe(true);
    });

    it("reports an error when the append fails", async () => {
      google.fail("sheets.append", 500);
      const res = await registerMember(validMembership(), ctx());
      expect(res).toMatchObject({ ok: false, status: 503 });
      expect(memberRows()).toHaveLength(0);
    });

    it("reports success if the row was saved but Google's reply was lost", async () => {
      google.fail("sheets.append", 502, { afterApplying: true });
      const res = await registerMember(validMembership(), ctx());
      expect(res).toEqual({ ok: true, reference: "TG000001" });
      expect(memberRows()).toHaveLength(1);
    });

    it("reports an error when Google rejects the credentials", async () => {
      google.fail("token", 400);
      const res = await registerMember(validMembership(), ctx());
      expect(res).toMatchObject({ ok: false, status: 503 });
    });
  });
});
