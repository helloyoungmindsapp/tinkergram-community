/** MOCKED integration tests: idea submissions → Google Drive + Google Sheets (fake Google API). */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MAX_UPLOAD_BYTES } from "@/config/ideas";
import { ORPHAN_JOURNAL, nextIdeaReference, submitIdea } from "@/server/services/ideas";
import { IDEA_COLUMNS } from "@/server/storage";
import { JPEG, PDF, PDF_WITH_SCRIPT, PNG, WEBP, freshIp, ideaCell, ideaRows, validIdeaFields } from "./helpers";
import { google, testDataDir } from "./setup";

const NOW = new Date("2026-12-08T10:00:00Z");
const ctx = () => ({ ip: freshIp(), now: NOW });
const withFile = (name: string, data: Buffer, fields: Record<string, unknown> = {}) => ({
  fields: validIdeaFields(fields),
  file: { name, data },
});
const readJournal = () => readFile(path.join(testDataDir!, ORPHAN_JOURNAL), "utf8").catch(() => "");

describe("idea submission", () => {
  it("records a text-only idea in the ideas sheet", async () => {
    const res = await submitIdea({ fields: validIdeaFields(), file: null }, ctx());
    expect(res).toEqual({ ok: true, reference: "SI-2026-00001" });
    const [row] = ideaRows();
    expect(row).toHaveLength(IDEA_COLUMNS.length);
    expect(ideaCell(row, "Submission ID")).toBe("SI-2026-00001");
    expect(ideaCell(row, "Submission Date")).toBe("2026-12-08 15:30:00 IST");
    expect(ideaCell(row, "Student Name")).toBe("Meera Iyer");
    expect(ideaCell(row, "Age")).toBe("10");
    expect(ideaCell(row, "Parent Email")).toBe("parent@example.com");
    expect(ideaCell(row, "Idea Title")).toBe("Umbrella that sings when it rains");
    expect(ideaCell(row, "Google Drive File ID")).toBe("");
    expect(ideaCell(row, "Consent Status")).toBe("Declared online - guardian confirmation pending");
    expect(google.count("drive.upload")).toBe(0);
  });

  it("keeps idea records separate from membership records", async () => {
    await submitIdea({ fields: validIdeaFields(), file: null }, ctx());
    expect(google.rows("sheet-members", "Members")).toHaveLength(0);
    expect(google.calls.every((c) => !c.url.includes("sheet-members"))).toBe(true);
  });

  it("uploads the file to a year folder in the private Drive folder and stores only the file ID", async () => {
    const res = await submitIdea(withFile("my sketch.png", PNG), ctx());
    expect(res).toEqual({ ok: true, reference: "SI-2026-00001" });

    const [file] = [...google.files.values()];
    expect(file.data.equals(PNG)).toBe(true);
    expect(file.name).toBe("SI-2026-00001 - my sketch.png");
    expect(file.mimeType).toBe("image/png");
    const yearFolder = google.folders.get(file.parents[0])!;
    expect(yearFolder).toMatchObject({ name: "2026", parent: "folder-root" });
    expect(file.metadata.appProperties).toEqual({ submissionId: "SI-2026-00001" });

    const [row] = ideaRows();
    expect(ideaCell(row, "Google Drive File ID")).toBe(file.id);
    expect(ideaCell(row, "Original Filename")).toBe("my sketch.png");
    expect(ideaCell(row, "File Type")).toBe("image/png");
    expect(ideaCell(row, "File Size")).toBe(String(PNG.length));
    // No shareable link is stored anywhere in the record.
    expect(row.join(" ")).not.toMatch(/https?:\/\//);
  });

  it("reuses the year folder for later uploads", async () => {
    await submitIdea(withFile("a.png", PNG), ctx());
    await submitIdea(withFile("b.jpg", JPEG, { ideaTitle: "Second idea" }), ctx());
    expect(google.count("drive.createFolder")).toBe(1);
    expect(google.files.size).toBe(2);
    expect(ideaRows().map((r) => ideaCell(r, "Submission ID"))).toEqual(["SI-2026-00001", "SI-2026-00002"]);
  });

  it("numbers submission IDs per year", () => {
    expect(nextIdeaReference([["SI-2026-00009"], ["SI-2025-00120"]], "2026")).toBe("SI-2026-00010");
    expect(nextIdeaReference([["SI-2025-00120"]], "2027")).toBe("SI-2027-00001");
  });

  describe("privacy of stored files", () => {
    it("never creates sharing permissions or public links", async () => {
      await submitIdea(withFile("a.png", PNG), ctx());
      const [file] = [...google.files.values()];
      expect(file.metadata).not.toHaveProperty("permissions");
      expect(file.metadata.copyRequiresWriterPermission).toBe(true);
      // Only folder lookup/creation, upload and the permission check — no permission writes.
      expect(google.calls.filter((c) => c.op === "drive.permissions").every((c) => c.method === "GET")).toBe(true);
    });

    it("refuses to keep a file if the folder has been shared publicly", async () => {
      google.permissions.set("folder-root", [{ type: "anyone", role: "reader" }]);
      const res = await submitIdea(withFile("a.png", PNG), ctx());
      expect(res).toMatchObject({ ok: false, status: 503, code: "STORAGE_MISCONFIGURED" });
      expect(google.files.size).toBe(0);
      expect(ideaRows()).toHaveLength(0);
    });
  });

  describe("file validation (by actual contents)", () => {
    const accepted: [string, Buffer, string][] = [
      ["photo.JPG", JPEG, "image/jpeg"],
      ["photo.jpeg", JPEG, "image/jpeg"],
      ["drawing.png", PNG, "image/png"],
      ["picture.webp", WEBP, "image/webp"],
      ["plan.pdf", PDF, "application/pdf"],
    ];
    it.each(accepted)("accepts %s", async (name, data, mime) => {
      const res = await submitIdea(withFile(name, data), ctx());
      expect(res.ok).toBe(true);
      expect(ideaCell(ideaRows()[0], "File Type")).toBe(mime);
    });

    const rejected: [string, string, Buffer][] = [
      ["an unsupported extension", "game.exe", Buffer.from("MZ\x90\x00")],
      ["a GIF", "funny.gif", Buffer.from("GIF89a....")],
      ["a renamed file whose bytes don't match (PDF named .png)", "trick.png", PDF],
      ["a renamed executable (.jpg)", "photo.jpg", Buffer.from("MZ\x90\x00 this is not an image")],
      ["a PDF containing JavaScript", "plan.pdf", PDF_WITH_SCRIPT],
      ["an empty file", "empty.png", Buffer.alloc(0)],
    ];
    it.each(rejected)("rejects %s without uploading", async (_label, name, data) => {
      const res = await submitIdea(withFile(name, data), ctx());
      expect(res).toMatchObject({ ok: false, status: 400 });
      if (!res.ok) expect(res.fields?.file).toBeTruthy();
      expect(google.count("drive.upload")).toBe(0);
      expect(ideaRows()).toHaveLength(0);
    });

    it("accepts a file of exactly 10 MB and rejects one byte more", async () => {
      const exact = Buffer.concat([PNG, Buffer.alloc(MAX_UPLOAD_BYTES - PNG.length)]);
      expect((await submitIdea(withFile("big.png", exact), ctx())).ok).toBe(true);
      const over = Buffer.concat([PNG, Buffer.alloc(MAX_UPLOAD_BYTES - PNG.length + 1)]);
      const res = await submitIdea(withFile("bigger.png", over, { ideaTitle: "Another" }), ctx());
      expect(res).toMatchObject({ ok: false, fields: { file: expect.stringContaining("10.0 MB") } });
      expect(google.files.size).toBe(1);
    });

    it("strips paths and unsafe characters from file names", async () => {
      await submitIdea(withFile("..\\..\\secret/<my>:idea?.png", PNG), ctx());
      expect(ideaCell(ideaRows()[0], "Original Filename")).toBe("myidea.png");
    });
  });

  describe("form validation", () => {
    const cases: [string, Record<string, unknown>, string][] = [
      ["missing student name", { studentName: " " }, "studentName"],
      ["age out of range", { age: "25" }, "age"],
      ["invalid parent email", { guardianEmail: "parent@" }, "guardianEmail"],
      ["missing title", { ideaTitle: "" }, "ideaTitle"],
      ["too-short description", { ideaDescription: "Hi" }, "ideaDescription"],
      ["guardian consent not confirmed", { guardianConsent: false }, "guardianConsent"],
    ];
    it.each(cases)("rejects %s and stores nothing", async (_l, override, field) => {
      const res = await submitIdea(withFile("a.png", PNG, override), ctx());
      expect(res.ok).toBe(false);
      if (!res.ok) expect(res.fields?.[field]).toBeTruthy();
      expect(google.calls).toHaveLength(0);
    });

    it("rejects honeypot submissions and rate-limits floods", async () => {
      expect(await submitIdea({ fields: validIdeaFields({ website: "x" }), file: null }, ctx())).toMatchObject({ code: "REJECTED" });
      const ip = freshIp();
      for (let i = 0; i < 10; i++) {
        expect((await submitIdea({ fields: validIdeaFields({ ideaTitle: `Idea number ${i}` }), file: null }, { ip, now: NOW })).ok).toBe(true);
      }
      expect(await submitIdea({ fields: validIdeaFields({ ideaTitle: "One too many" }), file: null }, { ip, now: NOW })).toMatchObject({ status: 429 });
    });
  });

  describe("duplicate prevention", () => {
    it("uploads once and returns the original reference when the same submission arrives twice", async () => {
      const input = withFile("a.png", PNG);
      const [a, b] = await Promise.all([submitIdea(input, ctx()), submitIdea(input, ctx())]);
      expect(a).toEqual({ ok: true, reference: "SI-2026-00001" });
      expect(b).toEqual(a);
      expect(google.files.size).toBe(1);
      expect(ideaRows()).toHaveLength(1);
    });

    it("refuses the same idea title twice from the same email", async () => {
      await submitIdea({ fields: validIdeaFields(), file: null }, ctx());
      const again = await submitIdea({ fields: validIdeaFields({ ideaTitle: "UMBRELLA that sings when it rains" }), file: null }, ctx());
      expect(again).toMatchObject({ ok: false, status: 409 });
    });
  });

  describe("Google Drive failures", () => {
    it("reports that the file couldn't be uploaded and records nothing", async () => {
      google.fail("drive.upload", 503);
      const res = await submitIdea(withFile("a.png", PNG), ctx());
      expect(res).toMatchObject({ ok: false, status: 503, code: "DRIVE_UNAVAILABLE" });
      expect(res.ok === false && res.message).toMatch(/hasn't been submitted/);
      expect(ideaRows()).toHaveLength(0);
    });

    it("does not retry an upload (which could create a second copy)", async () => {
      google.fail("drive.upload", 500, { times: 1 });
      await submitIdea(withFile("a.png", PNG), ctx());
      expect(google.count("drive.upload")).toBe(1);
    });

    it("handles Drive being unreachable when finding the year folder", async () => {
      google.fail("drive.list", 500);
      const res = await submitIdea(withFile("a.png", PNG), ctx());
      expect(res).toMatchObject({ ok: false, code: "DRIVE_UNAVAILABLE" });
    });
  });

  describe("Google Sheets failures after a successful upload", () => {
    it("deletes the uploaded file and reports an error, so no upload is orphaned", async () => {
      google.fail("sheets.append", 500);
      const res = await submitIdea(withFile("a.png", PNG), ctx());
      expect(res).toMatchObject({ ok: false, status: 503, code: "STORAGE_UNAVAILABLE" });
      expect(google.count("drive.upload")).toBe(1);
      expect(google.files.size).toBe(0);
      expect(await readJournal()).toBe("");
    });

    it("journals the file for the team if it cannot be deleted either", async () => {
      google.fail("sheets.append", 500);
      google.fail("drive.delete", 500);
      const res = await submitIdea(withFile("a.png", PNG), ctx());
      expect(res.ok).toBe(false);
      const [file] = [...google.files.values()];
      const entries = (await readJournal()).trim().split("\n").map((l) => JSON.parse(l));
      expect(entries.at(-1)).toMatchObject({ submissionId: "SI-2026-00001", fileId: file.id, reason: "sheet append failed" });
    });

    it("keeps the file and reports success if the row was saved but Google's reply was lost", async () => {
      google.fail("sheets.append", 502, { afterApplying: true });
      const res = await submitIdea(withFile("a.png", PNG), ctx());
      expect(res).toEqual({ ok: true, reference: "SI-2026-00001" });
      expect(google.files.size).toBe(1);
      expect(ideaCell(ideaRows()[0], "Google Drive File ID")).toBe([...google.files.keys()][0]);
    });

    it("uploads nothing if the sheet can't be read in the first place", async () => {
      google.fail("sheets.read", 503);
      const res = await submitIdea(withFile("a.png", PNG), ctx());
      expect(res).toMatchObject({ ok: false, code: "STORAGE_UNAVAILABLE" });
      expect(google.count("drive.upload")).toBe(0);
    });
  });
});
