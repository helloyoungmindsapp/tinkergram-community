/**
 * V1 backend tests — SIMULATED Google (tools/apps-script-sim.ts), fictional data only. They cover the
 * new membership and idea features, existing-member verification, and running against the live
 * sheets' current (pre-migration) columns. They prove the backend's rules, not the live Google setup.
 */
import { ADULT_AGE, IDEA_PART, INTERESTS, MAX_FILES, MAX_TOTAL_UPLOAD_BYTES, REGISTRATION_SOURCES, SCHOOL_MAX } from "@/config/v1";
import { createAppsScriptSim, type AppsScriptSim } from "../tools/apps-script-sim";
import { beforeEach, describe, expect, it } from "./harness";

let sim: AppsScriptSim;
let n = 0;
const key = () => `v1-test-key-${String(++n).padStart(12, "0")}`;

// Fictional people only.
const guardianSignup = (over: Record<string, unknown> = {}) => ({
  type: "membership",
  studentName: "Test Student One",
  age: 12,
  guardianName: "Test Parent One",
  guardianEmail: "parent.one@example.test",
  countryCode: "+91",
  phone: "91234 56780",
  city: "Kochi",
  state: "Kerala",
  confirmGuardian: true,
  acceptPolicies: true,
  website: "",
  fillMs: 9000,
  submissionKey: key(),
  ...over,
});

const selfSignup = (over: Record<string, unknown> = {}) => ({
  type: "membership",
  registeredBy: "student",
  studentName: "Test Student Adult",
  age: 18,
  studentEmail: "student.adult@example.test",
  city: "Kozhikode",
  state: "Kerala",
  selfConsent: true,
  acceptPolicies: true,
  website: "",
  fillMs: 9000,
  submissionKey: key(),
  ...over,
});

const PNG = Buffer.from("89504e470d0a1a0a0000000d4948445200", "hex");
const PDF = Buffer.from("%PDF-1.7\n1 0 obj << >> endobj\n%%EOF");
const file = (name: string, data: Buffer) => ({ name, base64: data.toString("base64") });

const v1Idea = (over: Record<string, unknown> = {}) => ({
  type: "idea",
  studentName: "Test Student One",
  age: 12,
  guardianEmail: "parent.one@example.test",
  ideaTitle: "Rolling study table",
  problemNoticed: "Our classroom tables are too heavy to move for group work.",
  proposedSolution: "What if tables had lockable wheels so we could roll them together?",
  guardianConsent: true,
  website: "",
  fillMs: 9000,
  submissionKey: key(),
  ...over,
});

const memberIdea = (memberId: string, contact: string, over: Record<string, unknown> = {}) => {
  const { studentName: _a, age: _b, guardianEmail: _c, ...rest } = v1Idea(over);
  return { ...rest, memberId, memberContact: contact };
};

const verify = (memberId: string, contact: string) => ({ type: "verifyMember", memberId, contact, website: "" });

const uploads = () => sim.uploads();
const lastMember = () => sim.records("membership").at(-1)!;
const lastIdea = () => sim.records("idea").at(-1)!;

beforeEach(() => {
  sim = createAppsScriptSim();
  sim.run("setupTinkerGram");
});

describe("V1 website config and backend agree", () => {
  it("uses the same lists and limits", () => {
    const g = sim.global as unknown as Record<string, unknown>;
    expect(g.ADULT_AGE).toBe(ADULT_AGE);
    expect(g.SCHOOL_MAX).toBe(SCHOOL_MAX);
    expect(g.INTERESTS).toEqual(INTERESTS.map((i) => i.value));
    expect(g.REGISTRATION_SOURCES).toEqual([...REGISTRATION_SOURCES]);
    expect(g.IDEA_PART).toEqual(IDEA_PART);
    expect(g.MAX_FILES).toBe(MAX_FILES);
    expect(g.MAX_TOTAL_UPLOAD_BYTES).toBe(MAX_TOTAL_UPLOAD_BYTES);
  });

  it("keeps every original column, in its original position, with new columns only after them (≤ 26)", () => {
    const g = sim.global as unknown as Record<string, string[]>;
    expect(g.MEMBERSHIP_COLUMNS.slice(0, g.LEGACY_MEMBERSHIP_COLUMNS.length)).toEqual(g.LEGACY_MEMBERSHIP_COLUMNS);
    expect(g.IDEA_COLUMNS.slice(0, g.LEGACY_IDEA_COLUMNS.length)).toEqual(g.LEGACY_IDEA_COLUMNS);
    expect(g.LEGACY_MEMBERSHIP_COLUMNS).toHaveLength(15);
    expect(g.LEGACY_IDEA_COLUMNS).toHaveLength(13);
    expect(g.MEMBERSHIP_COLUMNS.length <= 26 && g.IDEA_COLUMNS.length <= 26).toBe(true);
    expect(new Set(g.MEMBERSHIP_COLUMNS).size).toBe(g.MEMBERSHIP_COLUMNS.length);
    expect(new Set(g.IDEA_COLUMNS).size).toBe(g.IDEA_COLUMNS.length);
  });
});

describe("1. new membership registration (V1 fields)", () => {
  it("stores school, interests, source and activity in the new columns; guardian verification pending", () => {
    const res = sim.post(guardianSignup({ school: "Test Public School (CBSE)", interests: ["technology", "making", "making"], source: "challenge", activityId: "christmas-in-2050" }));
    expect(res).toEqual({ ok: true, reference: "TG000001" });
    expect(lastMember()).toMatchObject({
      "Membership Reference": "TG000001",
      "Parent/Guardian Email": "parent.one@example.test",
      Phone: "+919123456780",
      School: "Test Public School (CBSE)",
      Interests: "making, technology",
      "Registration Source": "challenge",
      "Activity ID": "christmas-in-2050",
      "Registered By": "Parent/Guardian",
      "Consent Status": "Declared online - guardian verification pending",
      "Guardian Verification": "Pending",
      "Access Status": "Awaiting guardian verification",
      "Student Email": "",
    });
  });

  it("keeps the hidden fields tidy instead of refusing the form", () => {
    sim.post(guardianSignup({ source: "some-campaign", activityId: "<script>" }));
    expect(lastMember()).toMatchObject({ "Registration Source": "other", "Activity ID": "" });
    sim.post(guardianSignup({ studentName: "Test Student Two" }));
    expect(lastMember()).toMatchObject({ "Registration Source": "direct", "Activity ID": "" });
  });

  it.each([
    [{ interests: ["coding"] }, "interests"],
    [{ interests: "making" }, "interests"],
    [{ school: "x".repeat(SCHOOL_MAX + 1) }, "school"],
    [{ school: "<b>School</b>" }, "school"],
  ])("rejects %j (field %s) and saves nothing", (over, field) => {
    const res = sim.post(guardianSignup(over));
    expect(res).toMatchObject({ ok: false, code: "INVALID" });
    expect(Object.keys(res.fields as object)).toEqual([field]);
    expect(sim.records("membership")).toHaveLength(0);
  });
});

describe("2. under-18: the parent or guardian registers, with consent", () => {
  it("refuses self-registration under 18", () => {
    const res = sim.post(selfSignup({ age: 17 }));
    expect(res).toMatchObject({ ok: false, code: "INVALID", fields: { registeredBy: "Students under 18 must be registered by a parent or legal guardian." } });
    expect(sim.records("membership")).toHaveLength(0);
  });

  it("requires the guardian's name, phone and declaration (email is optional)", () => {
    const res = sim.post(guardianSignup({ guardianName: "", guardianEmail: "", phone: "", confirmGuardian: false }));
    expect(Object.keys(res.fields as object).sort()).toEqual(["confirmGuardian", "guardianName", "phone"]);
  });

  it("treats an unknown 'registeredBy' as an error, never as self-registration", () => {
    expect(sim.post(guardianSignup({ registeredBy: "teacher" }))).toMatchObject({ ok: false, fields: { registeredBy: "Please say who is filling in this form." } });
  });
});

describe("3. ages 18–19 register themselves", () => {
  it("accepts the student's own email; no guardian needed; recorded as self-declared", () => {
    expect(sim.post(selfSignup())).toEqual({ ok: true, reference: "TG000001" });
    expect(lastMember()).toMatchObject({
      "Registered By": "Student (18-19)",
      "Student Email": "student.adult@example.test",
      "Parent/Guardian Name": "",
      "Parent/Guardian Email": "",
      "Consent Status": "Declared online by the student (18-19)",
      "Guardian Verification": "Not required (student 18-19)",
      "Access Status": "Awaiting team review",
    });
  });

  it("accepts the student's own phone instead of an email", () => {
    expect(sim.post(selfSignup({ studentEmail: "", studentCountryCode: "+91", studentPhone: "99887 76655", age: 19 })).ok).toBe(true);
    expect(lastMember()["Student Phone"]).toBe("+919988776655");
  });

  it("needs an email or phone, and the student's own consent", () => {
    const res = sim.post(selfSignup({ studentEmail: "", selfConsent: false }));
    expect(Object.keys(res.fields as object).sort()).toEqual(["selfConsent", "studentEmail"]);
  });

  it("checks optional guardian details if they are given", () => {
    const res = sim.post(selfSignup({ guardianEmail: "not-an-email" }));
    expect(res).toMatchObject({ ok: false, fields: { guardianEmail: "Please enter a valid email address." } });
  });

  it("still lets a guardian register an 18-year-old exactly as before", () => {
    expect(sim.post(guardianSignup({ age: 18 })).ok).toBe(true);
    expect(lastMember()["Registered By"]).toBe("Parent/Guardian");
  });
});

describe("4a. phone numbers from every country (Dec 2026: 11 codes → all 206)", () => {
  it("stores numbers from countries outside the old list with their country code, in the same Phone column", () => {
    expect(sim.post(guardianSignup({ countryCode: "+49", phone: "1512 3456789" }))).toEqual({ ok: true, reference: "TG000001" });
    expect(lastMember().Phone).toBe("+4915123456789");
    expect(sim.post(guardianSignup({ studentName: "Test Student Two", countryCode: "+254", phone: "712 345678" })).ok).toBe(true);
    expect(lastMember().Phone).toBe("+254712345678");
  });

  it("still stores the old list's countries the same way", () => {
    sim.post(guardianSignup({ countryCode: "+971", phone: "50 123 4567" }));
    expect(lastMember().Phone).toBe("+971501234567");
    sim.post(guardianSignup({ studentName: "Test Student Two", countryCode: "+1", phone: "(201) 555-0123" }));
    expect(lastMember().Phone).toBe("+12015550123");
  });

  it("refuses a code that isn't a country's, and keeps India's 10-digit mobile rule", () => {
    expect(sim.post(guardianSignup({ countryCode: "+999" }))).toMatchObject({ ok: false, fields: { countryCode: "Please choose a country code." } });
    expect(sim.post(guardianSignup({ countryCode: "91" })).ok).toBe(false);
    expect(String((sim.post(guardianSignup({ countryCode: "+91", phone: "5876543210" })) as { fields: { phone: string } }).fields.phone)).toMatch(/10-digit Indian mobile/);
    expect(sim.post(guardianSignup({ countryCode: "+49", phone: "12345" })).ok).toBe(false);
  });

  it("finds a duplicate and verifies a member with an international number", () => {
    sim.post(guardianSignup({ countryCode: "+49", phone: "1512 3456789" }));
    expect(sim.post(guardianSignup({ countryCode: "+49", phone: "01512 3456789", guardianEmail: "other.address@example.test" }))).toMatchObject({ ok: false, code: "DUPLICATE" });
    expect(sim.post(verify("TG000001", "+4915123456789"))).toMatchObject({ ok: true, verified: true });
    expect(sim.post(verify("TG000001", "1512 3456789"))).toMatchObject({ ok: true, verified: true });
    expect(sim.post(verify("TG000001", "+4915123456780"))).toMatchObject({ ok: false, code: "NOT_VERIFIED" });
  });
});

describe("4. duplicate registrations", () => {
  it("catches the same student registered again with the same guardian phone but another email", () => {
    sim.post(guardianSignup());
    expect(sim.post(guardianSignup({ guardianEmail: "other.address@example.test" }))).toMatchObject({ ok: false, code: "DUPLICATE" });
  });

  it("catches a repeated self-registration with the same email, and a guardian registering the same adult student", () => {
    sim.post(selfSignup());
    expect(sim.post(selfSignup({ studentName: "  test student ADULT " }))).toMatchObject({ ok: false, code: "DUPLICATE" });
    expect(
      sim.post(guardianSignup({ studentName: "Test Student Adult", age: 18, guardianEmail: "student.adult@example.test", phone: "90000 11111" })),
    ).toMatchObject({ ok: false, code: "DUPLICATE" });
  });

  it("tells the family to confirm with their Member ID instead", () => {
    sim.post(guardianSignup());
    expect(String(sim.post(guardianSignup()).message)).toMatch(/Member ID/);
  });

  it("allows a sibling (different name) and the same name with different contacts", () => {
    sim.post(guardianSignup());
    expect(sim.post(guardianSignup({ studentName: "Test Student Sibling" })).ok).toBe(true);
    expect(sim.post(guardianSignup({ guardianEmail: "another.family@example.test", phone: "90000 22222" })).ok).toBe(true);
  });
});

describe("5. existing-member verification", () => {
  beforeEach(() => {
    sim.post(guardianSignup()); // TG000001
    sim.post(selfSignup({ studentEmail: "", studentCountryCode: "+971", studentPhone: "50 123 4567" })); // TG000002
    sim.clearCache();
  });

  it.each([
    ["TG000001", "parent.one@example.test"],
    ["tg000001", "  PARENT.ONE@example.test "],
    ["TG000001", "+91 91234 56780"],
    ["TG000001", "9123456780"],
    ["TG000002", "+971501234567"],
    ["TG000002", "50 123 4567"],
  ])("confirms %s with %s, and returns nothing else", (id, contact) => {
    expect(sim.post(verify(id, contact))).toEqual({ ok: true, verified: true, reference: id.toUpperCase() });
  });

  it("answers an unknown ID and a wrong contact identically, without any personal data", () => {
    const wrongContact = sim.post(verify("TG000001", "someone.else@example.test"));
    const unknownId = sim.post(verify("TG000099", "parent.one@example.test"));
    const nearMiss = sim.post(verify("TG000001", "56780"));
    expect(wrongContact).toEqual({ ok: false, code: "NOT_VERIFIED", message: sim.global.MESSAGES ? (sim.global as unknown as { MESSAGES: { notVerified: string } }).MESSAGES.notVerified : "" });
    expect(unknownId).toEqual(wrongContact);
    expect(nearMiss).toMatchObject({ ok: false });
    expect(JSON.stringify([wrongContact, unknownId])).not.toMatch(/Test Student|parent\.one|Kochi|9123/);
  });

  it("limits failed attempts per Member ID, so IDs and contacts can't be guessed in bulk", () => {
    // Live rule (v1-2026-12-17-ratelimit): only FAILED matches count, 20 per Member ID an hour.
    for (let i = 0; i < 20; i++) expect(sim.post(verify("TG000001", `guess${i}@example.test`)).code).toBe("NOT_VERIFIED");
    expect(sim.post(verify("TG000001", "parent.one@example.test"))).toMatchObject({ ok: false, code: "RATE_LIMITED" });
    expect(sim.post(verify("TG000002", "+971501234567")).ok).toBe(true);
  });

  it("never slows down a member who enters the right details", () => {
    for (let i = 0; i < 8; i++) expect(sim.post(verify("TG000001", "parent.one@example.test")).ok).toBe(true);
  });

  it("limits attempts per contact across different IDs", () => {
    for (let i = 3; i < 8; i++) sim.post(verify(`TG00000${i}`, "parent.one@example.test"));
    expect(sim.post(verify("TG000001", "parent.one@example.test"))).toMatchObject({ code: "RATE_LIMITED" });
  });

  it("checks the format first, and ignores bots", () => {
    expect(sim.post(verify("12345", ""))).toMatchObject({ ok: false, code: "INVALID", fields: { memberId: expect_any(), contact: expect_any() } });
    expect(sim.post({ ...verify("TG000001", "parent.one@example.test"), website: "bot" })).toMatchObject({ code: "REJECTED" });
  });

  it("changes nothing in the sheets and keeps contacts out of the logs", () => {
    const before = JSON.stringify(sim.rows("membership"));
    sim.post(verify("TG000001", "parent.one@example.test"));
    sim.post(verify("TG000001", "wrong@example.test"));
    expect(JSON.stringify(sim.rows("membership"))).toBe(before);
    sim.faults.read = 1;
    sim.post(verify("TG000002", "+971501234567"));
    expect(sim.logs.join("\n")).not.toMatch(/parent\.one|971501234567|Test Student/);
  });
});

function expect_any() {
  return /./;
}

describe("6. independent idea (V1 two-part text)", () => {
  it("stores what was noticed and the 'what if' separately, and still fills Idea Description", () => {
    const res = sim.post(v1Idea());
    expect(res).toEqual({ ok: true, reference: `SI-${new Date().getFullYear()}-00001` });
    expect(lastIdea()).toMatchObject({
      "Problem Noticed": "Our classroom tables are too heavy to move for group work.",
      "Proposed Solution": "What if tables had lockable wheels so we could roll them together?",
      "Idea Description": /^What I noticed: Our classroom[\s\S]*\n\nWhat if: What if tables/,
      "Submission Type": "Independent",
      "Challenge / Activity ID": "",
      "File Count": "0",
      "Member ID": "",
      "Moderation Status": "Not reviewed",
    });
  });

  it.each([
    [{ problemNoticed: "short" }, ["problemNoticed"]],
    [{ proposedSolution: "" }, ["proposedSolution"]],
    [{ problemNoticed: "x".repeat(IDEA_PART.max + 1) }, ["problemNoticed"]],
    [{ submissionType: "homework" }, ["submissionType"]],
  ])("rejects %j", (over, fields) => {
    const res = sim.post(v1Idea(over));
    expect(Object.keys(res.fields as object)).toEqual(fields);
    expect(sim.records("idea")).toHaveLength(0);
  });
});

describe("7. idea with images (up to three files)", () => {
  it("stores three files privately, all recorded on the one row", () => {
    const res = sim.post(v1Idea({ files: [file("front.png", PNG), file("side.png", PNG), file("plan.pdf", PDF)] }));
    expect(res.ok).toBe(true);
    const rec = lastIdea();
    expect(rec).toMatchObject({ "File Count": "3", "Original Filename": "front.png", "Additional Filenames": "side.png | plan.pdf" });
    const ids = [rec["Google Drive File ID"], ...rec["Additional Drive File IDs"].split(" | ")];
    expect(ids).toHaveLength(3);
    const year = sim.state.files[sim.state.files[ids[0]].parents[0]];
    expect(year.parents[0]).toBe(sim.state.props.UPLOADS_FOLDER_ID);
    ids.forEach((id, i) => {
      expect(sim.state.files[id].public).toBe(false);
      expect(sim.state.files[id].name).toMatch(new RegExp(`^SI-\\d{4}-00001 \\(${i + 1}\\) - `));
    });
  });

  it.each([
    [{ files: [file("1.png", PNG), file("2.png", PNG), file("3.png", PNG), file("4.png", PNG)] }, /up to 3 files/],
    [{ files: [file("ok.png", PNG), file("fake.png", Buffer.from("GIF89a"))] }, /^File 2: /],
    [{ files: [file("a.png", PNG)], file: file("b.png", PNG) }, /one list/],
    [{ files: "front.png" }, /up to 3 files/],
  ])("rejects %j before uploading anything", (over, message) => {
    const res = sim.post(v1Idea(over));
    expect((res.fields as Record<string, string>).files).toMatch(message);
    expect(uploads()).toHaveLength(0);
  });

  it("limits the files to 10 MB together (bigger requests are refused even earlier, as TOO_LARGE)", () => {
    const tooBig = Buffer.concat([PNG, Buffer.alloc(4 * 1024 * 1024)]);
    expect(sim.post(v1Idea({ files: [file("a.png", tooBig), file("b.png", tooBig), file("c.png", tooBig)] }))).toMatchObject({ code: "TOO_LARGE" });
    const big = Buffer.concat([PNG, Buffer.alloc(Math.round(3.4 * 1024 * 1024))]);
    const res = sim.post(v1Idea({ files: [file("a.png", big), file("b.png", big), file("c.png", big)] }));
    expect((res.fields as Record<string, string>).files).toMatch(/more than 10 MB/);
    expect(uploads()).toHaveLength(0);
  });

  it("removes every uploaded file if the sheet row can't be saved", () => {
    sim.faults.append = 1;
    expect(sim.post(v1Idea({ files: [file("a.png", PNG), file("b.png", PNG), file("c.png", PNG)] }))).toMatchObject({ code: "STORAGE_UNAVAILABLE" });
    expect(uploads()).toHaveLength(0);
  });

  it("keeps none of the files if the uploads folder was shared publicly", () => {
    sim.makePublic(sim.state.props.UPLOADS_FOLDER_ID);
    expect(sim.post(v1Idea({ files: [file("a.png", PNG), file("b.png", PNG)] }))).toMatchObject({ code: "STORAGE_MISCONFIGURED" });
    expect(uploads()).toHaveLength(0);
    expect(sim.records("idea")).toHaveLength(0);
  });

  it("still accepts the current form's single `file`", () => {
    expect(sim.post(v1Idea({ file: file("sketch.png", PNG) })).ok).toBe(true);
    expect(lastIdea()).toMatchObject({ "File Count": "1", "Original Filename": "sketch.png", "Additional Filenames": "" });
  });
});

describe("8. challenge-linked idea", () => {
  it("records the challenge", () => {
    expect(sim.post(v1Idea({ submissionType: "challenge", challengeId: "Christmas-in-2050" })).ok).toBe(true);
    expect(lastIdea()).toMatchObject({ "Submission Type": "Challenge", "Challenge / Activity ID": "christmas-in-2050" });
  });

  it("needs a challenge when the idea is for one, and refuses malformed IDs", () => {
    expect(sim.post(v1Idea({ submissionType: "challenge" }))).toMatchObject({ fields: { challengeId: "Please choose the challenge this idea is for." } });
    expect(sim.post(v1Idea({ challengeId: "../../etc" }))).toMatchObject({ fields: { challengeId: "Please choose a challenge from the list." } });
  });

  it("also accepts the field as `challengeSlug` (the website's earlier contract-2 name)", () => {
    expect(sim.post(v1Idea({ challengeSlug: "the-2027-upgrade" })).ok).toBe(true);
    expect(lastIdea()).toMatchObject({ "Submission Type": "Challenge", "Challenge / Activity ID": "the-2027-upgrade" });
  });

  it("drops a challenge sent with an independent idea", () => {
    sim.post(v1Idea({ submissionType: "independent", challengeId: "the-2027-upgrade" }));
    expect(lastIdea()).toMatchObject({ "Submission Type": "Independent", "Challenge / Activity ID": "" });
  });
});

describe("9. idea linked to a member", () => {
  beforeEach(() => {
    sim.post(guardianSignup()); // TG000001, age 12
    sim.post(selfSignup()); // TG000002, age 18
    sim.clearCache();
  });

  it("takes the student's details from the membership record and returns only the reference", () => {
    const res = sim.post(memberIdea("TG000001", "parent.one@example.test"));
    expect(Object.keys(res).sort()).toEqual(["ok", "reference"]);
    expect(lastIdea()).toMatchObject({ "Member ID": "TG000001", "Student Name": "Test Student One", Age: "12", "Parent Email": "parent.one@example.test" });
  });

  it("refuses a wrong contact, without saying whether the ID exists", () => {
    const res = sim.post(memberIdea("TG000001", "nobody@example.test"));
    expect(res).toMatchObject({ ok: false, code: "NOT_VERIFIED" });
    expect(sim.records("idea")).toHaveLength(0);
    expect(JSON.stringify(res)).not.toMatch(/Test Student/);
  });

  it("an 18-year-old member gives their own consent; an under-18 member's idea needs the guardian's", () => {
    expect(sim.post(memberIdea("TG000002", "student.adult@example.test", { guardianConsent: false, selfConsent: true })).ok).toBe(true);
    expect(lastIdea()["Consent Status"]).toBe("Declared online by the student (18-19)");
    expect(sim.post(memberIdea("TG000001", "parent.one@example.test", { guardianConsent: false, selfConsent: true }))).toMatchObject({
      code: "INVALID",
      fields: { guardianConsent: "Please confirm that your parent or guardian has agreed to you sharing this idea." },
    });
  });

  it("refuses the same title twice from the same member", () => {
    sim.post(memberIdea("TG000002", "student.adult@example.test", { selfConsent: true }));
    expect(sim.post(memberIdea("TG000002", "student.adult@example.test", { selfConsent: true, ideaTitle: "ROLLING study table" }))).toMatchObject({
      code: "DUPLICATE",
    });
  });
});

describe("10. permission to show an idea publicly", () => {
  it("is 'Not given' unless asked for, and ideas are never published automatically", () => {
    sim.post(v1Idea());
    expect(lastIdea()).toMatchObject({ "Publication Permission": "Not given", "Moderation Status": "Not reviewed" });
    sim.post(v1Idea({ ideaTitle: "Second idea", publicationConsent: true }));
    expect(lastIdea()).toMatchObject({ "Publication Permission": "Given by parent/guardian - not yet published", "Moderation Status": "Not reviewed" });
  });

  it("must be a yes/no answer", () => {
    expect(sim.post(v1Idea({ publicationConsent: "yes" }))).toMatchObject({ fields: { publicationConsent: "Please answer yes or no." } });
  });

  it("never shares a file by link", () => {
    sim.post(v1Idea({ publicationConsent: true, files: [file("a.png", PNG)] }));
    expect(uploads().every((f) => !f.public)).toBe(true);
  });
});

describe("11. live sheets before the migration (original columns only)", () => {
  beforeEach(() => sim.useLegacyHeaders());

  it("stores today's form requests exactly as before: 15 and 13 cells", () => {
    expect(sim.post(guardianSignup()).ok).toBe(true);
    expect(sim.rows("membership")[1]).toHaveLength(15);
    expect(sim.post({ ...v1Idea(), problemNoticed: undefined, proposedSolution: undefined, ideaDescription: "A table that rolls to wherever you need it." }).ok).toBe(true);
    expect(sim.rows("idea")[1]).toHaveLength(13);
  });

  it.each([
    ["self-registration", () => selfSignup()],
    ["school", () => guardianSignup({ school: "Test School" })],
    ["three files", () => v1Idea({ files: [file("a.png", PNG), file("b.png", PNG), file("c.png", PNG)] })],
    ["challenge link", () => v1Idea({ challengeId: "the-2027-upgrade" })],
    ["publication permission", () => v1Idea({ publicationConsent: true })],
  ])("refuses V1-only data (%s) rather than losing it, storing and uploading nothing", (_label, body) => {
    expect(sim.post(body())).toMatchObject({ ok: false, code: "NOT_READY" });
    expect(sim.rows("membership")).toHaveLength(1);
    expect(sim.rows("idea")).toHaveLength(1);
    expect(uploads()).toHaveLength(0);
  });

  it("verifies existing members", () => {
    sim.post(guardianSignup());
    expect(sim.post(verify("TG000001", "parent.one@example.test")).ok).toBe(true);
  });
});

describe("migration (run by hand only when approved)", () => {
  const header = (kind: "membership" | "idea") => sim.rows(kind)[0];

  beforeEach(() => {
    sim.useLegacyHeaders();
    sim.post(guardianSignup()); // a record that must survive untouched
    sim.post({ ...v1Idea(), problemNoticed: undefined, proposedSolution: undefined, ideaDescription: "A table that rolls to wherever you need it." });
  });

  it("previews without changing anything", () => {
    const before = JSON.stringify(sim.state.sheets);
    const res = sim.run("previewMigrationV1") as { ok: boolean; report: string[] };
    expect(res.ok).toBe(true);
    expect(res.report.join("\n")).toMatch(/Members!P1:W1[\s\S]*Ideas!N1:W1/);
    expect(JSON.stringify(sim.state.sheets)).toBe(before);
  });

  it("adds header cells after the original columns only, reads only row 1, and leaves records untouched", () => {
    const records = JSON.stringify([sim.rows("membership").slice(1), sim.rows("idea").slice(1)]);
    const files = Object.keys(sim.state.files).length;
    sim.clearReads();
    expect((sim.run("migrateTinkerGramV1") as { ok: boolean }).ok).toBe(true);
    expect(sim.readRanges().every((r) => /!A1:Z1$/.test(r))).toBe(true);
    const g = sim.global as unknown as Record<string, string[]>;
    expect(header("membership")).toEqual(g.MEMBERSHIP_COLUMNS);
    expect(header("idea")).toEqual(g.IDEA_COLUMNS);
    expect(JSON.stringify([sim.rows("membership").slice(1), sim.rows("idea").slice(1)])).toBe(records);
    expect(Object.keys(sim.state.files)).toHaveLength(files); // no new spreadsheet, tab or folder
  });

  it("is safe to run twice, and V1 requests work afterwards (new numbers continue)", () => {
    sim.run("migrateTinkerGramV1");
    const once = JSON.stringify(sim.state.sheets);
    const again = sim.run("migrateTinkerGramV1") as { report: string[] };
    expect(again.report.join("\n")).toMatch(/already has the V1 columns/);
    expect(JSON.stringify(sim.state.sheets)).toBe(once);
    expect(sim.post(selfSignup())).toEqual({ ok: true, reference: "TG000002" });
    expect(sim.rows("membership")[1]).toHaveLength(15); // the earlier record still has its 15 cells
  });

  it("stops, writing nothing, if a header was edited by hand", () => {
    sim.state.sheets[sim.state.props.MEMBERSHIP_SPREADSHEET_ID].tabs.Members[0][3] = "Student Age";
    const before = JSON.stringify(sim.state.sheets);
    const res = sim.run("migrateTinkerGramV1") as { ok: boolean; report: string[] };
    expect(res.ok).toBe(false);
    expect(res.report.join("\n")).toMatch(/Membership spreadsheet.*STOPPED/);
    expect(JSON.stringify(sim.state.sheets[sim.state.props.MEMBERSHIP_SPREADSHEET_ID])).toBe(
      JSON.stringify(JSON.parse(before)[sim.state.props.MEMBERSHIP_SPREADSHEET_ID]),
    );
  });

  it("checkTinkerGram reports that the migration is needed, and changes nothing", () => {
    const before = JSON.stringify(sim.state.sheets);
    const res = sim.run("checkTinkerGram") as { report: string[] };
    expect(res.report.join("\n")).toMatch(/original columns — run previewMigrationV1\(\)/);
    expect(JSON.stringify(sim.state.sheets)).toBe(before);
  });
});

describe("code check (run in the editor after pasting the files)", () => {
  it("reports all 8 files as the V1 versions and reads nothing from Google", () => {
    sim.clearReads();
    const before = JSON.stringify(sim.state);
    const res = sim.run("checkTinkerGramCode") as { ok: boolean; report: string[] };
    expect(res.ok).toBe(true);
    expect(res.report.filter((l) => l.startsWith("OK    "))).toHaveLength(8);
    expect(sim.readRanges()).toHaveLength(0);
    expect(JSON.stringify(sim.state)).toBe(before);
  });
});

describe("12. confirmation and error responses", () => {
  it("answers unknown request types and bad JSON with errors, never a stack trace", () => {
    expect(sim.post({ type: "listMembers" })).toMatchObject({ ok: false, code: "BAD_REQUEST" });
    expect(sim.post({ type: "verifyMember" })).toMatchObject({ ok: false, code: "INVALID" });
    expect(JSON.stringify(sim.post("{"))).not.toMatch(/at |Error:/);
  });

  it("keeps personal data out of logs on failures", () => {
    sim.post(guardianSignup());
    sim.clearCache();
    sim.faults.append = 1;
    sim.post(memberIdea("TG000001", "parent.one@example.test", { files: [file("a.png", PNG)] }));
    expect(sim.logs.join("\n")).not.toMatch(/parent\.one|Test Student|9123|Rolling/i);
  });
});

describe("13. optional parent/guardian email (Dec 2026)", () => {
  const noEmail = (over: Record<string, unknown> = {}) => guardianSignup({ guardianEmail: "", ...over });

  it("registers a family without an email and stores an empty email cell", () => {
    expect(sim.post(noEmail())).toEqual({ ok: true, reference: "TG000001" });
    expect(lastMember()).toMatchObject({ "Membership Reference": "TG000001", "Parent/Guardian Email": "", Phone: "+919123456780", "Guardian Verification": "Pending" });
  });

  it("treats a missing or whitespace email the same as empty", () => {
    const { guardianEmail: _omit, ...rest } = guardianSignup();
    expect(sim.post({ ...rest, submissionKey: key() }).ok).toBe(true);
    expect(sim.post(noEmail({ studentName: "Test Student Two", guardianEmail: "   " })).ok).toBe(true);
    expect(sim.records("membership").map((r) => r["Parent/Guardian Email"])).toEqual(["", ""]);
  });

  it("still checks an email that is given", () => {
    expect(sim.post(guardianSignup({ guardianEmail: "not-an-email" }))).toMatchObject({ ok: false, fields: { guardianEmail: "Please enter a valid email address." } });
  });

  it("still requires the guardian's phone", () => {
    expect(sim.post(noEmail({ phone: "" }))).toMatchObject({ ok: false, code: "INVALID", fields: { phone: expect_any() } });
  });

  it("numbers references the same way with and without an email", () => {
    expect(sim.post(guardianSignup()).reference).toBe("TG000001");
    expect(sim.post(noEmail({ studentName: "Test Student Two", phone: "90000 33333" })).reference).toBe("TG000002");
    expect(sim.post(guardianSignup({ studentName: "Test Student Three", guardianEmail: "three@example.test", phone: "90000 44444" })).reference).toBe("TG000003");
  });

  it("refuses the same student with the same phone as a duplicate, with or without an email", () => {
    sim.post(noEmail());
    expect(sim.post(noEmail())).toMatchObject({ ok: false, code: "DUPLICATE" });
    expect(sim.post(guardianSignup({ guardianEmail: "late.address@example.test" }))).toMatchObject({ ok: false, code: "DUPLICATE" });
  });

  it("refuses a no-email registration of a student already registered with an email and the same phone", () => {
    sim.post(guardianSignup());
    expect(sim.post(noEmail())).toMatchObject({ ok: false, code: "DUPLICATE" });
  });

  it("allows siblings on the same phone, and the same name on another phone", () => {
    sim.post(noEmail());
    expect(sim.post(noEmail({ studentName: "Test Student Sibling" })).ok).toBe(true);
    expect(sim.post(noEmail({ phone: "90000 55555" })).ok).toBe(true);
  });

  it("rate-limits no-email families by phone, not all together", () => {
    for (let i = 0; i < 5; i++) expect(sim.post(noEmail({ studentName: `Test Student ${"ABCDE"[i]}` })).ok).toBe(true);
    expect(sim.post(noEmail({ studentName: "Test Student F" }))).toMatchObject({ ok: false, code: "RATE_LIMITED" });
    // Another family without an email is not affected.
    expect(sim.post(noEmail({ studentName: "Test Student G", phone: "90000 66666" })).ok).toBe(true);
  });

  it("keeps the email-based limit for families who give an email", () => {
    for (let i = 0; i < 5; i++) expect(sim.post(guardianSignup({ studentName: `Test Student ${"ABCDE"[i]}`, phone: `9000077${String(i).padStart(3, "0")}` })).ok).toBe(true);
    expect(sim.post(guardianSignup({ studentName: "Test Student F", phone: "90000 88888" }))).toMatchObject({ ok: false, code: "RATE_LIMITED" });
  });

  it("lets a no-email member confirm their Member ID with the phone number", () => {
    sim.post(noEmail());
    expect(sim.post(verify("TG000001", "91234 56780"))).toMatchObject({ ok: true, verified: true, reference: "TG000001" });
    expect(sim.post(verify("TG000001", ""))).toMatchObject({ ok: false, code: "INVALID" });
  });

  it("works on the live sheets' original columns too (15 cells, empty email)", () => {
    sim.useLegacyHeaders();
    expect(sim.post(noEmail()).ok).toBe(true);
    expect(sim.rows("membership")[1]).toHaveLength(15);
  });
});
