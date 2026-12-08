import { randomUUID } from "node:crypto";
import { MEMBERSHIP_COLUMNS, IDEA_COLUMNS } from "@/server/storage";
import { google } from "./setup";

let ipCounter = 0;
/** Unique client address per call, so rate limits don't interfere between cases. */
export const freshIp = () => `203.0.113.${++ipCounter % 250}-${ipCounter}`;

/** A form opened 10 seconds ago (passes the time-to-fill spam check). */
export const opened = () => String(Date.now() - 10_000);

export function validMembership(overrides: Record<string, unknown> = {}) {
  return {
    studentName: "Aarav Sharma",
    age: "12",
    guardianName: "Priya Sharma",
    guardianEmail: "priya@example.com",
    countryCode: "+91",
    phone: "98765 43210",
    city: "Pune",
    state: "Maharashtra",
    parentExpectations: "Confidence in building things.",
    confirmGuardian: true,
    acceptPolicies: true,
    website: "",
    startedAt: opened(),
    submissionKey: randomUUID(),
    ...overrides,
  };
}

export function validIdeaFields(overrides: Record<string, unknown> = {}) {
  return {
    studentName: "Meera Iyer",
    age: "10",
    guardianEmail: "parent@example.com",
    ideaTitle: "Umbrella that sings when it rains",
    ideaDescription: "An umbrella with a tiny speaker that plays a song when raindrops hit it.",
    guardianConsent: true,
    website: "",
    startedAt: opened(),
    submissionKey: randomUUID(),
    ...overrides,
  };
}

export const memberRows = () => google.rows("sheet-members", "Members").slice(1);
export const ideaRows = () => google.rows("sheet-ideas", "Silly Idea Submissions").slice(1);
export const memberCell = (row: string[], name: (typeof MEMBERSHIP_COLUMNS)[number]) => row[MEMBERSHIP_COLUMNS.indexOf(name)];
export const ideaCell = (row: string[], name: (typeof IDEA_COLUMNS)[number]) => row[IDEA_COLUMNS.indexOf(name)];

// ---- Sample files (real signatures) -----------------------------------------
export const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64, 1)]);
export const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(64, 2)]);
export const WEBP = Buffer.concat([Buffer.from("RIFF"), Buffer.from([0x40, 0, 0, 0]), Buffer.from("WEBPVP8 "), Buffer.alloc(48, 3)]);
export const PDF = Buffer.from("%PDF-1.7\n1 0 obj << /Type /Catalog >> endobj\ntrailer << >>\n%%EOF\n");
export const PDF_WITH_SCRIPT = Buffer.from("%PDF-1.7\n1 0 obj << /OpenAction << /S /JavaScript /JS (app.alert(1)) >> >> endobj\n%%EOF\n");
