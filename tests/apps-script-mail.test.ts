/**
 * Membership email and members-only tests — SIMULATED Google and MailApp (tools/apps-script-sim.ts).
 * Fictional people and @example.test addresses only; no email leaves the machine.
 */
import { createAppsScriptSim, type AppsScriptSim } from "../tools/apps-script-sim";
import { beforeEach, describe, expect, it } from "./harness";

let sim: AppsScriptSim;
let n = 0;
const key = () => `mail-test-key-${String(++n).padStart(12, "0")}`;

const signup = (over: Record<string, unknown> = {}) => ({
  type: "membership",
  studentName: "Test Student Mail",
  age: 12,
  guardianName: "Test Parent Mail",
  guardianEmail: "parent.mail@example.test",
  countryCode: "+91",
  phone: "91234 50001",
  city: "Kochi",
  state: "Kerala",
  confirmGuardian: true,
  acceptPolicies: true,
  website: "",
  fillMs: 9000,
  submissionKey: key(),
  ...over,
});

const status = (kind: "W" | "T", id: string) => sim.run("mailStatus", kind, id) as { status: string } | null;

beforeEach(() => {
  sim = createAppsScriptSim();
  sim.run("setupTinkerGram");
});

describe("welcome email", () => {
  it("valid email: one HTML welcome after the row is stored, from TinkerGram Community", () => {
    const res = sim.post(signup());
    expect(res).toMatchObject({ ok: true, reference: "TG000001" });
    expect(sim.records("membership")).toHaveLength(1);
    expect(sim.mail.sent).toHaveLength(1);
    const m = sim.mail.sent[0];
    expect(m).toMatchObject({ to: "parent.mail@example.test", subject: "Welcome to TinkerGram Community!", name: "TinkerGram Community" });
    expect(m.htmlBody).toContain("TG000001");
    expect(m.htmlBody).toContain("Test Student Mail");
    expect(m.htmlBody).toContain("https://www.tinkergram.org/whats-happening/");
    expect(m.htmlBody).toContain("#3F408C");
    expect(m.htmlBody).toContain("#FED700");
    expect(m.body).toContain("Member ID: TG000001");
    expect(status("W", "TG000001")?.status).toBe("Sent");
  });

  it("no email: registration succeeds and nothing is sent or recorded", () => {
    const res = sim.post(signup({ guardianEmail: "" }));
    expect(res).toMatchObject({ ok: true, reference: "TG000001" });
    expect(sim.records("membership")[0]["Parent/Guardian Email"]).toBe("");
    expect(sim.mail.sent).toHaveLength(0);
    expect(status("W", "TG000001")).toBe(null);
  });

  it("invalid email: refused before anything is stored or sent", () => {
    const res = sim.post(signup({ guardianEmail: "not-an-email" }));
    expect(res).toMatchObject({ ok: false, code: "INVALID" });
    expect(sim.records("membership")).toHaveLength(0);
    expect(sim.mail.sent).toHaveLength(0);
  });

  it("duplicate request (same submission key): same Member ID, one row, one email", () => {
    const body = signup();
    expect(sim.post(body)).toMatchObject({ ok: true, reference: "TG000001" });
    expect(sim.post(body)).toMatchObject({ ok: true, reference: "TG000001" });
    expect(sim.records("membership")).toHaveLength(1);
    expect(sim.mail.sent).toHaveLength(1);
  });

  it("same student registered again (new key): refused as duplicate, no second email", () => {
    sim.post(signup());
    expect(sim.post(signup())).toMatchObject({ ok: false, code: "DUPLICATE" });
    expect(sim.mail.sent).toHaveLength(1);
  });

  it("quota used up: membership stored, status Failed, nothing sent", () => {
    sim.mail.quota = 0;
    expect(sim.post(signup())).toMatchObject({ ok: true, reference: "TG000001" });
    expect(sim.records("membership")).toHaveLength(1);
    expect(sim.mail.sent).toHaveLength(0);
    expect(status("W", "TG000001")?.status).toBe("Failed");
  });

  it("delivery failure: membership stored and returned, status Failed", () => {
    sim.faults.mail = 1;
    expect(sim.post(signup())).toMatchObject({ ok: true, reference: "TG000001" });
    expect(sim.records("membership")).toHaveLength(1);
    expect(status("W", "TG000001")?.status).toBe("Failed");
  });

  it("status cannot be recorded: nothing is sent (no unrecorded email), membership still stored", () => {
    sim.faults.propsWrite = 1;
    expect(sim.post(signup())).toMatchObject({ ok: true, reference: "TG000001" });
    expect(sim.mail.sent).toHaveLength(0);
    expect(sim.records("membership")).toHaveLength(1);
  });

  it("a leftover Pending is never resent: it becomes Requires review", () => {
    sim.state.props["MAIL_W_TG000001"] = "Pending|2026-12-18T05:00:00Z";
    expect(sim.post(signup())).toMatchObject({ ok: true, reference: "TG000001" });
    expect(sim.mail.sent).toHaveLength(0);
    expect(status("W", "TG000001")?.status).toBe("Requires review");
  });

  it("stored after an append error that landed anyway: one row, one email", () => {
    sim.faults.append = 1;
    sim.faults.appendLandsAnyway = true;
    expect(sim.post(signup())).toMatchObject({ ok: true, reference: "TG000001" });
    expect(sim.records("membership")).toHaveLength(1);
    expect(sim.mail.sent).toHaveLength(1);
  });

  it("storage fails: no membership, no email", () => {
    sim.faults.append = 1;
    expect(sim.post(signup())).toMatchObject({ ok: false, code: "STORAGE_UNAVAILABLE" });
    expect(sim.mail.sent).toHaveLength(0);
  });

  it("MAIL_DISABLED = true: nothing sent, nothing recorded", () => {
    sim.state.props.MAIL_DISABLED = "true";
    expect(sim.post(signup())).toMatchObject({ ok: true });
    expect(sim.mail.sent).toHaveLength(0);
    expect(status("W", "TG000001")).toBe(null);
  });

  it("names are escaped in the HTML", () => {
    sim.post(signup({ studentName: "Test O'Brien" }));
    expect(sim.mail.sent[0].htmlBody).toContain("Test O&#39;Brien");
  });
});

describe("team notification", () => {
  it("off by default: only the welcome email", () => {
    sim.post(signup());
    expect(sim.mail.sent.map((m) => m.to)).toEqual(["parent.mail@example.test"]);
    expect(status("T", "TG000001")).toBe(null);
  });

  it("an invalid TEAM_NOTIFY_EMAIL counts as off", () => {
    sim.state.props.TEAM_NOTIFY_EMAIL = "team-at-example";
    sim.post(signup());
    expect(sim.mail.sent).toHaveLength(1);
  });

  it("with TEAM_NOTIFY_EMAIL set: name, Member ID, date and contact, sent once", () => {
    sim.state.props.TEAM_NOTIFY_EMAIL = "team@example.test";
    const body = signup({ guardianEmail: "" });
    sim.post(body);
    sim.post(body);
    expect(sim.mail.sent).toHaveLength(1);
    const m = sim.mail.sent[0];
    expect(m.to).toBe("team@example.test");
    expect(m.subject).toBe("New TinkerGram member: TG000001");
    expect(m.body).toContain("Student name: Test Student Mail");
    expect(m.body).toContain("Contact phone: +919123450001");
    expect(m.body).toContain("Contact email: (none given)");
    expect(m.body).toMatch(/Registration date: 2\d{3}-\d\d-\d\d/);
    expect(m.body.includes("Kochi")).toBe(false);
    expect(status("T", "TG000001")?.status).toBe("Sent");
  });
});

describe("email report", () => {
  it("lists statuses by Member ID and turns Pending into Requires review", () => {
    sim.post(signup());
    sim.state.props["MAIL_W_TG000009"] = "Pending|2026-12-18T05:00:00Z";
    const report = sim.run("membershipEmailReport") as string;
    expect(report).toContain("TG000001  welcome  Sent");
    expect(report).toContain("TG000009  welcome  Requires review");
    expect(report.includes("example.test")).toBe(false);
  });
});

describe("members-only entries (REQUIRE_MEMBERSHIP)", () => {
  const idea = (over: Record<string, unknown> = {}) => ({
    type: "idea",
    ideaTitle: "A test idea",
    ideaDescription: "A fictional idea description that is long enough.",
    submissionType: "challenge",
    challengeId: "the-2027-upgrade",
    guardianConsent: true,
    website: "",
    fillMs: 9000,
    submissionKey: key(),
    ...over,
  });
  const anonymous = { studentName: "Test Student Anon", age: 12, guardianEmail: "anon.parent@example.test" };

  it("off by default: an anonymous entry is still accepted (today's live site keeps working)", () => {
    expect(sim.post(idea(anonymous))).toMatchObject({ ok: true });
  });

  it("on: an anonymous entry is refused and nothing is stored", () => {
    sim.state.props.REQUIRE_MEMBERSHIP = "true";
    expect(sim.post(idea(anonymous))).toMatchObject({ ok: false, code: "MEMBERSHIP_REQUIRED" });
    expect(sim.records("idea")).toHaveLength(0);
  });

  it("on: a member entry with the right mobile number is accepted, with details from the membership row", () => {
    sim.state.props.REQUIRE_MEMBERSHIP = "true";
    sim.post(signup({ guardianEmail: "" }));
    const res = sim.post(idea({ memberId: "TG000001", memberContact: "+919123450001" }));
    expect(res).toMatchObject({ ok: true });
    const row = sim.records("idea")[0];
    expect(row["Member ID"]).toBe("TG000001");
    expect(row["Student Name"]).toBe("Test Student Mail");
  });

  it("on: a wrong mobile number gets the generic NOT_VERIFIED answer", () => {
    sim.state.props.REQUIRE_MEMBERSHIP = "true";
    sim.post(signup());
    expect(sim.post(idea({ memberId: "TG000001", memberContact: "+919000000000" }))).toMatchObject({ ok: false, code: "NOT_VERIFIED" });
    expect(sim.post(idea({ memberId: "TG000777", memberContact: "+919123450001" }))).toMatchObject({ ok: false, code: "NOT_VERIFIED" });
    expect(sim.records("idea")).toHaveLength(0);
  });
});
