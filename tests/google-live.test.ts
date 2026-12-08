/**
 * LIVE Google integration test — talks to the real Google Sheets and Drive APIs.
 *
 *   npm run test:google
 *
 * Runs only when GOOGLE_LIVE_TEST=1 and STORAGE_DRIVER=google are set (in .env or the shell).
 * Point MEMBERSHIP_/IDEAS_SPREADSHEET_ID and IDEAS_DRIVE_FOLDER_ID at TEST copies, never at the
 * live family data. It appends one clearly-marked test row to each sheet (delete them afterwards)
 * and deletes the test file it uploads.
 */
import "dotenv/config";
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { registerMember } from "@/server/services/membership";
import { submitIdea } from "@/server/services/ideas";
import { IDEA_COLUMNS, MEMBERSHIP_COLUMNS, storage } from "@/server/storage";

const enabled = process.env.GOOGLE_LIVE_TEST === "1" && process.env.STORAGE_DRIVER === "google";
const opened = () => String(Date.now() - 10_000);
// A valid 1×1 PNG.
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=", "base64");

describe.skipIf(!enabled)("LIVE Google Sheets + Drive", () => {
  it("has the expected header rows", async () => {
    const { members, ideas } = storage();
    expect(await members.ensureHeader([...MEMBERSHIP_COLUMNS])).not.toBe("differs");
    expect(await ideas.ensureHeader([...IDEA_COLUMNS])).not.toBe("differs");
  });

  it("records a membership in the real membership sheet", async () => {
    const key = randomUUID();
    const res = await registerMember(
      {
        studentName: "Test Student",
        age: "12",
        guardianName: "Live Test",
        guardianEmail: `live-test+${Date.now()}@example.com`,
        countryCode: "+91",
        phone: "9000000000",
        city: "Test City",
        state: "Karnataka",
        parentExpectations: "AUTOMATED LIVE TEST - safe to delete",
        confirmGuardian: true,
        acceptPolicies: true,
        startedAt: opened(),
        submissionKey: key,
      },
      { ip: "live-test" },
    );
    expect(res.ok).toBe(true);
    const rows = await storage().members.readRows();
    expect(rows.some((r) => r[MEMBERSHIP_COLUMNS.indexOf("Submission Key")] === key)).toBe(true);
  });

  it("uploads a private file to Drive, records its ID in the ideas sheet, then cleans up the file", async () => {
    const key = randomUUID();
    const res = await submitIdea(
      {
        fields: {
          studentName: "Test Student",
          age: "11",
          guardianEmail: "live-test@example.com",
          ideaTitle: `LIVE TEST ${new Date().toISOString()}`,
          ideaDescription: "Automated live integration test - safe to delete.",
          guardianConsent: true,
          startedAt: opened(),
          submissionKey: key,
        },
        file: { name: "live-test.png", data: PNG },
      },
      { ip: "live-test" },
    );
    expect(res.ok).toBe(true);

    const row = (await storage().ideas.readRows()).find((r) => r[IDEA_COLUMNS.indexOf("Submission Key")] === key)!;
    const fileId = row[IDEA_COLUMNS.indexOf("Google Drive File ID")];
    expect(fileId).toBeTruthy();
    expect(row.join(" ")).not.toMatch(/https?:\/\//);

    const { files } = storage();
    expect(await files.isPubliclyShared(fileId)).toBe(false);
    await files.remove(fileId);
  });
});
