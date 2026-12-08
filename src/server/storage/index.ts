import path from "node:path";
import { env } from "../env";
import { GoogleDriveStore } from "../google/drive";
import { GoogleSheetTable } from "../google/sheets";
import { LocalFileStore, LocalTable } from "./local";
import type { FileStore, RecordTable } from "./types";

const headerChecked = new WeakSet<RecordTable>();

/**
 * Makes sure row 1 holds the column headers before the first record is written (once per process).
 * Without it, the first record would land in row 1 and be mistaken for the header.
 */
export async function ensureHeaderOnce(table: RecordTable, columns: readonly string[]) {
  if (headerChecked.has(table)) return;
  const result = await table.ensureHeader(columns);
  if (result === "differs") console.warn(`[tinkergram] ${table.label}: header row differs from the expected columns; check the sheet layout`);
  headerChecked.add(table);
}

/** Column layout of the membership tab. Order matters: rows are appended in this order. */
export const MEMBERSHIP_COLUMNS = [
  "Membership Reference",
  "Registration Date",
  "Student Name",
  "Age",
  "Parent/Guardian Name",
  "Parent/Guardian Email",
  "Phone",
  "City",
  "State",
  "Parent Expectations",
  "Consent Status",
  "Consent Policy Version",
  "Consent Timestamp",
  "Guardian Verification",
  "Submission Key",
] as const;

/** Column layout of "TinkerGram – Silly Idea Submissions" (the 12 requested columns + an idempotency key). */
export const IDEA_COLUMNS = [
  "Submission ID",
  "Submission Date",
  "Student Name",
  "Age",
  "Parent Email",
  "Idea Title",
  "Idea Description",
  "Original Filename",
  "Google Drive File ID",
  "File Type",
  "File Size",
  "Consent Status",
  "Submission Key",
] as const;

export const col = <T extends readonly string[]>(columns: T, name: T[number]) => columns.indexOf(name);

type Stores = { members: RecordTable; ideas: RecordTable; files: FileStore };
let stores: Stores | null = null;

export function storage(): Stores {
  if (stores) return stores;
  const e = env();
  if (e.STORAGE_DRIVER === "google") {
    stores = {
      members: new GoogleSheetTable(e.MEMBERSHIP_SPREADSHEET_ID!, e.MEMBERSHIP_SHEET_NAME, "membership records"),
      ideas: new GoogleSheetTable(e.IDEAS_SPREADSHEET_ID!, e.IDEAS_SHEET_NAME, "idea records"),
      files: new GoogleDriveStore(e.IDEAS_DRIVE_FOLDER_ID!),
    };
  } else {
    const dir = path.resolve(e.LOCAL_DATA_DIR);
    stores = {
      members: new LocalTable(dir, "members", "membership records (local)"),
      ideas: new LocalTable(dir, "ideas", "idea records (local)"),
      files: new LocalFileStore(dir),
    };
  }
  return stores;
}

/** For tests: use these stores instead (or null to rebuild from env). */
export function setStorage(s: Stores | null) {
  stores = s;
}
