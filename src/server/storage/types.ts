/**
 * Storage contracts. Three separate services back the site:
 *  - membership records  → a RecordTable (Google Sheets tab)
 *  - idea records        → a different RecordTable (separate spreadsheet or tab)
 *  - idea file uploads   → a FileStore (private Google Drive folder)
 * Each has a Google implementation (production) and a local-disk one (development only).
 */

export type Cell = string | number;

export interface RecordTable {
  /** Human-readable name used in logs (never contains personal data). */
  readonly label: string;
  /** All data rows below the header row, as strings. */
  readRows(): Promise<string[][]>;
  appendRow(row: Cell[]): Promise<void>;
  /** Writes the header row if the sheet is empty; reports whether existing headers match. */
  ensureHeader(header: readonly string[]): Promise<"written" | "matches" | "differs">;
}

export type UploadInput = {
  name: string;
  mimeType: string;
  data: Buffer;
  /** Year subfolder, e.g. "2026". */
  folder: string;
  description: string;
  submissionId: string;
};

export interface FileStore {
  readonly label: string;
  upload(input: UploadInput): Promise<{ fileId: string }>;
  remove(fileId: string): Promise<void>;
  /** True if the file is reachable by anyone with the link (a privacy failure). */
  isPubliclyShared(fileId: string): Promise<boolean>;
}

/** Thrown by any storage implementation when the backing service fails. */
export class StorageError extends Error {
  constructor(
    readonly service: "sheets" | "drive" | "local",
    message: string,
    readonly cause?: unknown,
  ) {
    super(message);
    this.name = "StorageError";
  }
}
