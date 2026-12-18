/**
 * V1 website ↔ backend integration tests. The website's real client code (src/lib/backend/apps-script.ts)
 * and browser validation (src/lib/validation.ts) run against the real Apps Script code in the simulator
 * (tools/apps-script-sim.ts) through a MOCKED fetch. No request leaves this machine; fictional data only.
 */
import { MAX_TOTAL_UPLOAD_BYTES } from "@/config/v1";
import { createAppsScriptBackend, ideaRequest, membershipRequest } from "@/lib/backend/apps-script";
import type { IdeaInput, MembershipInput, SubmissionBackend } from "@/lib/backend/types";
import { originFromPage } from "@/lib/source";
import { fileProblem, filesProblem, ideaV1Errors, membershipV1Errors, verifyErrors } from "@/lib/validation";
import { createAppsScriptSim, type AppsScriptSim } from "../tools/apps-script-sim";
import { beforeEach, describe, expect, it } from "./harness";

const URL_ = "https://script.example.test/macros/s/TEST/exec";
type Sent = { url: string; init: RequestInit; body: Record<string, unknown> };

let sim: AppsScriptSim;
let sent: Sent[];
let client: SubmissionBackend;
let n = 0;
const key = () => `fe-test-key-${String(++n).padStart(12, "0")}`;

/** fetch → the simulated web app, as the browser would reach it (POST, JSON body, JSON answer). */
const simFetch: typeof fetch = async (input, init) => {
  const body = JSON.parse(String(init?.body));
  sent.push({ url: String(input), init: init ?? {}, body });
  return new Response(JSON.stringify(sim.post(body)), { status: 200, headers: { "Content-Type": "application/json" } });
};

beforeEach(() => {
  sim = createAppsScriptSim();
  sim.run("setupTinkerGram");
  sent = [];
  client = createAppsScriptBackend(URL_, simFetch);
});

const meta = () => ({ website: "", fillMs: 9000, submissionKey: key() });

// Fictional people only.
const guardianForm = (over: Partial<MembershipInput> = {}): MembershipInput => ({
  registeredBy: "guardian",
  studentName: "Test Student One",
  age: "12",
  school: "Test Public School",
  guardianName: "Test Parent One",
  guardianEmail: "parent.one@example.test",
  countryCode: "+91",
  phone: "91234 56780",
  studentEmail: "",
  studentCountryCode: "+91",
  studentPhone: "",
  city: "Kochi",
  state: "Kerala",
  parentExpectations: "",
  interests: ["making", "technology"],
  source: "activities",
  activityId: "christmas-in-2050",
  confirmGuardian: true,
  selfConsent: false,
  acceptPolicies: true,
  ...meta(),
  ...over,
});

const selfForm = (over: Partial<MembershipInput> = {}): MembershipInput =>
  guardianForm({
    registeredBy: "student",
    studentName: "Test Student Adult",
    age: "18",
    guardianName: "",
    guardianEmail: "",
    phone: "",
    studentEmail: "student.adult@example.test",
    confirmGuardian: false,
    selfConsent: true,
    ...over,
  });

const memberIdea = (memberId: string, contact: string, over: Partial<IdeaInput> = {}): IdeaInput => ({
  identity: { kind: "member", memberId, memberContact: contact },
  ideaTitle: "Rolling study table",
  problemNoticed: "Our classroom tables are too heavy to move for group work.",
  proposedSolution: "What if tables had lockable wheels so we could roll them together?",
  submissionType: "independent",
  challengeId: "",
  publicationConsent: false,
  guardianConsent: true,
  selfConsent: false,
  ...meta(),
  ...over,
});

const PNG = Uint8Array.from(Buffer.from("89504e470d0a1a0a0000000d4948445200", "hex"));
const PDF = new TextEncoder().encode("%PDF-1.7\n1 0 obj << >> endobj\n%%EOF");
const png = (name = "sketch.png") => new File([PNG], name, { type: "image/png" });
const pdf = (name = "plan.pdf") => new File([PDF], name, { type: "application/pdf" });
/** A real-looking file of a given size (PNG header, then zeros). */
const bigPng = (bytes: number, name = "big.png") => {
  const b = new Uint8Array(bytes);
  b.set(PNG);
  return new File([b], name, { type: "image/png" });
};

const lastMember = () => sim.records("membership").at(-1)!;
const lastIdea = () => sim.records("idea").at(-1)!;

async function registerOne(over: Partial<MembershipInput> = {}) {
  const res = await client.submitMembership(guardianForm(over));
  if (!res.ok) throw new Error(JSON.stringify(res));
  return res.reference;
}

describe("1. under-18 membership registration (parent/guardian)", () => {
  it("passes browser validation, is stored as pending guardian verification, and returns the real reference", async () => {
    const form = guardianForm();
    expect(membershipV1Errors(form)).toEqual({});
    const res = await client.submitMembership(form);
    expect(res).toEqual({ ok: true, reference: "TG000001" });
    expect(lastMember()).toMatchObject({
      "Membership Reference": "TG000001",
      "Registered By": "Parent/Guardian",
      "Guardian Verification": "Pending",
      "Access Status": "Awaiting guardian verification",
      School: "Test Public School",
      Interests: "making, technology",
      "Registration Source": "activities",
      "Activity ID": "christmas-in-2050",
      Phone: "+919123456780",
    });
    // The guardian request carries no student contact or self-consent fields.
    expect(Object.keys(sent[0].body).sort()).toEqual(
      ["type", "registeredBy", "studentName", "age", "school", "guardianName", "guardianEmail", "countryCode", "phone", "city", "state", "interests", "source", "activityId", "confirmGuardian", "acceptPolicies", "website", "fillMs", "submissionKey"].sort(),
    );
  });

  it("leaves out empty optional fields, so a basic registration also works before the sheet migration", async () => {
    sim.useLegacyHeaders();
    const res = await client.submitMembership(guardianForm({ school: "", interests: [] }));
    expect(res).toEqual({ ok: true, reference: "TG000001" });
    expect(sent[0].body).not.toMatchObject({ school: "" });
    expect("interests" in sent[0].body).toBe(false);
  });
});

describe("2. ages 18–19 self-registration", () => {
  it("registers the student with their own contact and consent, pending team review", async () => {
    const form = selfForm();
    expect(membershipV1Errors(form)).toEqual({});
    expect(await client.submitMembership(form)).toEqual({ ok: true, reference: "TG000001" });
    expect(lastMember()).toMatchObject({
      "Registered By": "Student (18-19)",
      "Student Email": "student.adult@example.test",
      "Guardian Verification": "Not required (student 18-19)",
      "Access Status": "Awaiting team review",
      "Parent/Guardian Email": "",
    });
    expect(sent[0].body).toMatchObject({ registeredBy: "student", selfConsent: true });
    for (const k of ["guardianName", "guardianEmail", "phone", "confirmGuardian"]) expect(k in sent[0].body).toBe(false);
  });

  it("accepts a phone instead of an email, and needs at least one of them", async () => {
    expect(await client.submitMembership(selfForm({ studentEmail: "", studentPhone: "98765 43210" }))).toMatchObject({ ok: true });
    expect(lastMember()["Student Phone"]).toBe("+919876543210");
    const none = selfForm({ studentEmail: "", studentPhone: "" });
    expect(Object.keys(membershipV1Errors(none))).toEqual(["studentEmail"]);
  });

  it("refuses self-registration under 18, in the browser and in the backend", async () => {
    const young = selfForm({ age: "16" });
    expect(membershipV1Errors(young).registeredBy).toMatch("must be registered by a parent");
    const res = await client.submitMembership(young);
    expect(res).toMatchObject({ ok: false, code: "INVALID" });
    expect(res.ok === false && res.fields?.registeredBy).toMatch("must be registered by a parent");
    expect(sim.records("membership")).toHaveLength(0);
  });
});

describe("3. missing guardian information", () => {
  const cases: Partial<MembershipInput>[] = [
    // A blank guardian email is accepted by the backend since Dec 2026 (apps-script-v1.test.ts, section 13).
    { guardianName: "" },
    { guardianEmail: "not-an-email" },
    { phone: "" },
    { phone: "12345" },
    { confirmGuardian: false },
    { guardianName: "", phone: "", confirmGuardian: false },
  ];
  it.each(cases)("%j: the browser and the backend flag the same fields, and nothing is stored", async (over) => {
    const form = guardianForm(over);
    const browser = membershipV1Errors(form);
    expect(Object.keys(browser).length > 0).toBe(true);
    const res = await client.submitMembership(form);
    expect(res).toMatchObject({ ok: false, code: "INVALID" });
    expect(Object.keys((res.ok === false && res.fields) || {}).sort()).toEqual(Object.keys(browser).sort());
    expect(sim.records("membership")).toHaveLength(0);
  });
});

describe("4. duplicate membership registration", () => {
  it("refuses the same student with the same contact, and points to the Member ID check", async () => {
    await registerOne();
    const again = await client.submitMembership(guardianForm({ guardianEmail: "PARENT.ONE@example.test", studentName: "test student  one" }));
    expect(again).toMatchObject({ ok: false, code: "DUPLICATE" });
    expect(again.ok === false && again.message).toMatch("Member ID");
    expect(sim.records("membership")).toHaveLength(1);
  });

  it("a repeated click (same submission key) returns the original reference instead of a second record", async () => {
    const form = guardianForm();
    const first = await client.submitMembership(form);
    const second = await client.submitMembership(form);
    expect(second).toEqual(first);
    expect(sim.records("membership")).toHaveLength(1);
  });
});

describe("5. existing member verification", () => {
  it("confirms a Member ID with the guardian email or phone, and returns nothing personal", async () => {
    const id = await registerOne();
    for (const contact of ["parent.one@example.test", "+91 91234 56780", "9123456780"]) {
      const res = await client.verifyMember({ memberId: id.toLowerCase(), contact, website: "" });
      expect(res).toEqual({ ok: true, verified: true, reference: id });
    }
    expect(sent.at(-1)!.body).toEqual({ type: "verifyMember", memberId: id, contact: "9123456780", website: "" });
    expect(sim.records("membership")).toHaveLength(1); // nothing written
  });

  it("confirms an 18–19 member with their own email", async () => {
    const res = await client.submitMembership(selfForm());
    const id = res.ok ? res.reference : "";
    expect(await client.verifyMember({ memberId: id, contact: "student.adult@example.test", website: "" })).toMatchObject({ ok: true, verified: true });
  });
});

describe("6. invalid membership verification", () => {
  it("gives one identical answer for a wrong contact and for an unknown Member ID", async () => {
    const id = await registerOne();
    const wrong = await client.verifyMember({ memberId: id, contact: "someone.else@example.test", website: "" });
    const unknown = await client.verifyMember({ memberId: "TG999999", contact: "parent.one@example.test", website: "" });
    expect(wrong).toMatchObject({ ok: false, code: "NOT_VERIFIED" });
    expect(unknown).toEqual(wrong);
    expect(JSON.stringify(wrong)).not.toMatch("Test Student");
  });

  it("checks the Member ID's shape in the browser before sending anything", () => {
    expect(Object.keys(verifyErrors({ memberId: "12345", contact: "x" })).sort()).toEqual(["contact", "memberId"]);
    expect(verifyErrors({ memberId: " tg000001 ", contact: "parent.one@example.test" })).toEqual({});
  });
});

describe("7. independent idea submission", () => {
  it("a member's idea: verified, two-part text stored, publication not given, real reference returned", async () => {
    const id = await registerOne();
    const idea = memberIdea(id, "parent.one@example.test");
    expect(ideaV1Errors(idea)).toEqual({});
    const res = await client.submitIdea(idea, []);
    expect(res).toMatchObject({ ok: true });
    expect(res.ok && res.reference).toMatch(/^SI-\d{4}-00001$/);
    expect(lastIdea()).toMatchObject({
      "Member ID": id,
      "Student Name": "Test Student One",
      "Submission Type": "Independent",
      "Challenge / Activity ID": "",
      "Problem Noticed": "Our classroom tables are too heavy to move for group work.",
      "Publication Permission": "Not given",
      "Moderation Status": "Not reviewed",
      "File Count": "0",
    });
    // The member's name and email are never sent by the website: the backend copies them from the record.
    for (const k of ["studentName", "age", "guardianEmail"]) expect(k in sent.at(-1)!.body).toBe(false);
    expect(sent.at(-1)!.body.publicationConsent).toBe(false);
  });

  it("a wrong member contact is refused as NOT_VERIFIED and nothing is stored", async () => {
    const id = await registerOne();
    const res = await client.submitIdea(memberIdea(id, "wrong@example.test"), [png()]);
    expect(res).toMatchObject({ ok: false, code: "NOT_VERIFIED" });
    expect(sim.records("idea")).toHaveLength(0);
    expect(sim.uploads()).toHaveLength(0);
  });

  it("still works without a membership (name, age and a parent/guardian email)", async () => {
    const idea = memberIdea("", "", { identity: { kind: "details", studentName: "Test Student Two", age: "11", guardianEmail: "parent.two@example.test" } });
    expect(ideaV1Errors(idea)).toEqual({});
    expect(await client.submitIdea(idea, [])).toMatchObject({ ok: true });
    expect(lastIdea()).toMatchObject({ "Member ID": "", "Parent Email": "parent.two@example.test" });
  });

  it("records publication permission only when the family says yes", async () => {
    const id = await registerOne();
    await client.submitIdea(memberIdea(id, "parent.one@example.test", { publicationConsent: true }), []);
    expect(lastIdea()["Publication Permission"]).toBe("Given by parent/guardian - not yet published");
  });
});

describe("8. challenge idea submission", () => {
  it("stores the challenge and the submission type", async () => {
    const id = await registerOne();
    const idea = memberIdea(id, "parent.one@example.test", { submissionType: "challenge", challengeId: "the-2027-upgrade" });
    expect(ideaV1Errors(idea)).toEqual({});
    expect(await client.submitIdea(idea, [])).toMatchObject({ ok: true });
    expect(lastIdea()).toMatchObject({ "Submission Type": "Challenge", "Challenge / Activity ID": "the-2027-upgrade" });
  });

  it("a challenge entry must name its challenge (browser and backend)", async () => {
    const idea = memberIdea("TG000001", "parent.one@example.test", { submissionType: "challenge", challengeId: "" });
    expect(Object.keys(ideaV1Errors(idea))).toEqual(["challengeId"]);
    await registerOne();
    const res = await client.submitIdea(idea, []);
    expect(res.ok === false && Object.keys(res.fields ?? {})).toEqual(["challengeId"]);
  });

  it("a mission entry sends its description and files with the challenge", async () => {
    const id = await registerOne();
    const entry = memberIdea(id, "parent.one@example.test", {
      submissionType: "challenge",
      challengeId: "christmas-in-2050",
      problemNoticed: "",
      proposedSolution: "",
      ideaDescription: "Mission 01 – Snowbot:\nA robot that builds snowmen.\n\nMission 02 – Gifts:\nGifts that wrap themselves.",
    });
    expect(ideaV1Errors(entry)).toEqual({});
    expect(await client.submitIdea(entry, [png("1.png"), pdf("2.pdf")])).toMatchObject({ ok: true });
    expect(lastIdea()).toMatchObject({ "Challenge / Activity ID": "christmas-in-2050", "File Count": "2" });
    expect(lastIdea()["Idea Description"]).toMatch("Mission 01");
  });
});

describe("9. three-file upload", () => {
  it("uploads three files privately and records them on one row", async () => {
    const id = await registerOne();
    const files = [png("a.png"), pdf("b.pdf"), png("c.png")];
    expect(filesProblem(files)).toBe(null);
    expect(await client.submitIdea(memberIdea(id, "parent.one@example.test"), files)).toMatchObject({ ok: true });
    expect(sim.uploads()).toHaveLength(3);
    expect(sim.uploads().every((f) => !f.public)).toBe(true);
    expect(lastIdea()).toMatchObject({ "File Count": "3", "Original Filename": "a.png", "Additional Filenames": "b.pdf | c.png" });
    const body = sent.at(-1)!.body as { files: { name: string; base64: string }[] };
    expect(body.files.map((f) => f.name)).toEqual(["a.png", "b.pdf", "c.png"]);
    expect(body.files[0].base64).toBe(Buffer.from(PNG).toString("base64"));
  });

  it("a fourth file is refused in the browser", () => {
    expect(filesProblem([png(), png(), png(), png()])).toMatch("up to 3 files");
  });
});

describe("10. oversized file rejection", () => {
  it("refuses a single file over 10 MB, and files adding up to more than 10 MB, in the browser", () => {
    expect(fileProblem(bigPng(10 * 1024 * 1024 + 1))).toMatch("The limit is 10.0 MB");
    const three = [bigPng(3.5 * 1024 * 1024), bigPng(3.5 * 1024 * 1024), bigPng(3.5 * 1024 * 1024)];
    expect(three.reduce((s, f) => s + f.size, 0) > MAX_TOTAL_UPLOAD_BYTES).toBe(true);
    expect(filesProblem(three)).toMatch("in total");
  });

  it("the backend refuses the 10 MB total too, and stores nothing", async () => {
    const id = await registerOne();
    const three = [bigPng(3.4 * 1024 * 1024), bigPng(3.4 * 1024 * 1024), bigPng(3.4 * 1024 * 1024)];
    const res = await client.submitIdea(memberIdea(id, "parent.one@example.test"), three);
    expect(res).toMatchObject({ ok: false, code: "INVALID" });
    expect(res.ok === false && res.fields?.files).toMatch("more than 10 MB");
    expect(sim.uploads()).toHaveLength(0);
  });
});

describe("11. unsupported file rejection", () => {
  it("refuses unsupported types in the browser", () => {
    for (const name of ["game.exe", "song.mp3", "notes.txt", "sketch.gif"]) {
      expect(fileProblem(new File([PNG], name))).toMatch("JPG, PNG or WEBP");
    }
    expect(fileProblem(new File([], "empty.png"))).toMatch("empty");
  });

  it("the backend checks the bytes: a renamed file is refused and nothing is stored", async () => {
    const id = await registerOne();
    const fake = new File([new TextEncoder().encode("MZ this is not an image")], "drawing.png", { type: "image/png" });
    const res = await client.submitIdea(memberIdea(id, "parent.one@example.test"), [png(), fake]);
    expect(res).toMatchObject({ ok: false, code: "INVALID" });
    expect(res.ok === false && res.fields?.files).toMatch("File 2");
    expect(sim.uploads()).toHaveLength(0);
  });
});

describe("12. failed API response handling", () => {
  const form = () => guardianForm();
  const failing = (impl: typeof fetch) => createAppsScriptBackend(URL_, impl);

  it("a network failure becomes a friendly NETWORK error", async () => {
    const res = await failing(async () => Promise.reject(new TypeError("Failed to fetch"))).submitMembership(form());
    expect(res).toMatchObject({ ok: false, code: "NETWORK" });
  });

  it("an HTML error page or malformed JSON becomes SERVER_ERROR", async () => {
    for (const body of ["<html>Error 500</html>", "{\"ok\":true}", "null", "{\"ok\":false}"]) {
      const res = await failing(async () => new Response(body, { status: 500 })).submitMembership(form());
      expect(res).toMatchObject({ ok: false, code: "SERVER_ERROR" });
    }
  });

  it("backend errors (rate limit, busy, storage down, not ready) are passed through with their message", async () => {
    for (const code of ["RATE_LIMITED", "BUSY", "STORAGE_UNAVAILABLE", "DRIVE_UNAVAILABLE", "NOT_READY"]) {
      const res = await failing(async () => Response.json({ ok: false, code, message: `msg ${code}` })).submitMembership(form());
      expect(res).toEqual({ ok: false, code, message: `msg ${code}` });
    }
  });

  it("a verification answer without verified:true is never treated as confirmed", async () => {
    const res = await failing(async () => Response.json({ ok: true, reference: "TG000001" })).verifyMember({ memberId: "TG000001", contact: "a@b.test", website: "" });
    expect(res).toMatchObject({ ok: false, code: "SERVER_ERROR" });
  });

  it("a build without a backend URL submits nothing", async () => {
    let called = false;
    const res = await createAppsScriptBackend("", async () => {
      called = true;
      return Response.json({});
    }).submitMembership(form());
    expect(res).toMatchObject({ ok: false, code: "NOT_CONFIGURED" });
    expect(called).toBe(false);
  });

  it("V1 data sent to a sheet that hasn't been migrated is refused with NOT_READY, and nothing is stored", async () => {
    sim.useLegacyHeaders();
    const res = await client.submitMembership(selfForm());
    expect(res).toMatchObject({ ok: false, code: "NOT_READY" });
    expect(sim.records("membership")).toHaveLength(0);
  });
});

describe("request safety", () => {
  it("every request is a text/plain POST to the bare URL, without credentials; personal data only in the body", async () => {
    const id = await registerOne();
    await client.verifyMember({ memberId: id, contact: "parent.one@example.test", website: "" });
    await client.submitIdea(memberIdea(id, "parent.one@example.test"), [png()]);
    expect(sent.length).toBe(3);
    for (const s of sent) {
      expect(s.url).toBe(URL_);
      expect(s.init.method).toBe("POST");
      expect((s.init.headers as Record<string, string>)["Content-Type"]).toBe("text/plain;charset=utf-8");
      expect(s.init.credentials).toBe("omit");
      expect(s.init.mode).toBeUndefined(); // never "no-cors": the answer must be readable
    }
  });

  it("exactly one consent is sent: the guardian's, or an 18–19 student's own", () => {
    const base = memberIdea("TG000001", "x@example.test");
    expect(ideaRequest(base, [])).toMatchObject({ guardianConsent: true });
    expect("selfConsent" in ideaRequest(base, [])).toBe(false);
    const own = ideaRequest({ ...base, guardianConsent: false, selfConsent: true }, []);
    expect(own).toMatchObject({ selfConsent: true });
    expect("guardianConsent" in own).toBe(false);
  });

  it("the student path never sends guardian fields, and the guardian path never sends student contacts", () => {
    expect(Object.keys(membershipRequest(selfForm({ guardianName: "Leftover Name" })))).not.toContain("guardianName");
    expect(Object.keys(membershipRequest(guardianForm({ studentEmail: "leftover@example.test" })))).not.toContain("studentEmail");
  });
});

describe("browser and backend validation agree (V1)", () => {
  const memberCases: Partial<MembershipInput>[] = [
    {},
    { school: "x".repeat(121) },
    { school: "<script>" },
    { interests: ["robots"] },
    { city: "" },
    { state: "Atlantis" },
    { acceptPolicies: false },
    { age: "5" },
  ];
  it.each(memberCases)("membership %j", (over) => {
    const form = guardianForm(over);
    const backend = sim.run("validateMembership", membershipRequest(form)) as { fields?: Record<string, string> };
    expect(Object.keys(backend.fields ?? {}).sort()).toEqual(Object.keys(membershipV1Errors(form)).sort());
  });

  const selfCases: Partial<MembershipInput>[] = [{}, { selfConsent: false }, { studentEmail: "bad" }, { studentEmail: "", studentPhone: "123" }, { age: "17" }];
  it.each(selfCases)("self-registration %j", (over) => {
    const form = selfForm(over);
    const backend = sim.run("validateMembership", membershipRequest(form)) as { fields?: Record<string, string> };
    expect(Object.keys(backend.fields ?? {}).sort()).toEqual(Object.keys(membershipV1Errors(form)).sort());
  });

  const details = { kind: "details", studentName: "Test Student Two", age: "11", guardianEmail: "parent.two@example.test" } as const;
  const ideaCases: Partial<IdeaInput>[] = [
    {},
    { ideaTitle: "ab" },
    { problemNoticed: "short" },
    { proposedSolution: "x".repeat(1501) },
    { guardianConsent: false },
    { submissionType: "challenge", challengeId: "Not A Slug!" },
    { identity: { ...details, age: "19" }, guardianConsent: false, selfConsent: true },
    { identity: { ...details, age: "15" }, guardianConsent: false, selfConsent: true },
    { identity: { ...details, guardianEmail: "" } },
  ];
  it.each(ideaCases)("idea %j", (over) => {
    const idea = memberIdea("", "", { identity: details, ...over });
    const backend = sim.run("validateIdea", ideaRequest(idea, [])) as { fields?: Record<string, string> };
    expect(Object.keys(backend.fields ?? {}).sort()).toEqual(Object.keys(ideaV1Errors(idea)).sort());
  });
});

describe("registration source", () => {
  it("is worked out from the page, a link's ?source=, or the activity", () => {
    expect(originFromPage("/")).toEqual({ source: "home", activityId: "" });
    expect(originFromPage("/activities/")).toEqual({ source: "activities", activityId: "" });
    expect(originFromPage("/challenges/christmas-in-2050/")).toEqual({ source: "challenge", activityId: "christmas-in-2050" });
    expect(originFromPage("/register/", "?source=instagram&activity=build-room")).toEqual({ source: "instagram", activityId: "build-room" });
    expect(originFromPage("/register/", "?source=spam-site&activity=<x>")).toEqual({ source: "other", activityId: "" });
    expect(originFromPage("/register/")).toEqual({ source: "direct", activityId: "" });
  });
});
