import { randomBytes } from "node:crypto";
import { StorageError, type FileStore, type UploadInput } from "../storage/types";
import { googleFetch } from "./client";

const API = "https://www.googleapis.com/drive/v3/files";
const UPLOAD_API = "https://www.googleapis.com/upload/drive/v3/files";
const FOLDER_MIME = "application/vnd.google-apps.folder";
export const SPREADSHEET_MIME = "application/vnd.google-apps.spreadsheet";
// Harmless for My Drive; needed if a Shared Drive is ever used.
const ALL_DRIVES = "supportsAllDrives=true";

/**
 * Private Google Drive folder for idea uploads. Files are created inside the configured folder,
 * inherit only its (private) sharing, and no permission is ever added by this code.
 */
export class GoogleDriveStore implements FileStore {
  readonly label = "idea uploads (Google Drive)";
  private folderCache = new Map<string, string>();

  constructor(private readonly rootFolderId: string) {}

  /** Finds or creates the year subfolder (e.g. "2026") inside the root folder. */
  async folderFor(name: string): Promise<string> {
    const cached = this.folderCache.get(name);
    if (cached) return cached;
    const id = (await findFolder(name, this.rootFolderId)) ?? (await createFolder(name, this.rootFolderId));
    this.folderCache.set(name, id);
    return id;
  }

  async upload(input: UploadInput) {
    try {
      const parent = await this.folderFor(input.folder);
      const boundary = `tinkergram-${randomBytes(12).toString("hex")}`;
      const metadata = {
        name: input.name,
        mimeType: input.mimeType,
        parents: [parent],
        description: input.description,
        appProperties: { submissionId: input.submissionId },
        // Viewers/commenters cannot download, print or copy.
        copyRequiresWriterPermission: true,
      };
      const body = Buffer.concat([
        Buffer.from(`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n`),
        Buffer.from(`--${boundary}\r\nContent-Type: ${input.mimeType}\r\n\r\n`),
        input.data,
        Buffer.from(`\r\n--${boundary}--`),
      ]);
      const res = await googleFetch("drive", `${UPLOAD_API}?uploadType=multipart&${ALL_DRIVES}&fields=id`, {
        method: "POST",
        headers: { "Content-Type": `multipart/related; boundary=${boundary}` },
        body,
        retries: 0, // a retried upload could create a second copy
        timeoutMs: 60_000,
      });
      const { id } = (await res.json()) as { id?: string };
      if (!id) throw new Error("Drive returned no file ID");
      return { fileId: id };
    } catch (err) {
      throw new StorageError("drive", "Could not upload file to Google Drive", err);
    }
  }

  async remove(fileId: string) {
    try {
      await googleFetch("drive", `${API}/${encodeURIComponent(fileId)}?${ALL_DRIVES}`, { method: "DELETE" });
    } catch (err) {
      throw new StorageError("drive", "Could not delete file from Google Drive", err);
    }
  }

  async isPubliclyShared(fileId: string) {
    try {
      return await isPublic(fileId);
    } catch (err) {
      throw new StorageError("drive", "Could not read file permissions", err);
    }
  }
}

// ---- Helpers shared with the setup script -----------------------------------
// With the drive.file scope these only ever see items TinkerGram itself created.

const quote = (s: string) => s.replace(/\\/g, "\\\\").replace(/'/g, "\\'");

/** ID of a non-trashed item called `name` with this MIME type inside `parent` ("root" = My Drive), or null. */
export async function findItem(name: string, parent: string, mimeType: string): Promise<string | null> {
  const q = `name = '${quote(name)}' and '${quote(parent)}' in parents and mimeType = '${mimeType}' and trashed = false`;
  const res = await googleFetch("drive", `${API}?${ALL_DRIVES}&includeItemsFromAllDrives=true&fields=files(id)&q=${encodeURIComponent(q)}`);
  return ((await res.json()) as { files?: { id: string }[] }).files?.[0]?.id ?? null;
}

export const findFolder = (name: string, parent: string) => findItem(name, parent, FOLDER_MIME);

export const createFolder = (name: string, parent: string) => createDriveItem({ name, mimeType: FOLDER_MIME, parents: [parent] });

/** Creates an empty Google Sheets file inside `parent`. */
export const createSpreadsheetFile = (name: string, parent: string) =>
  createDriveItem({ name, mimeType: SPREADSHEET_MIME, parents: [parent] });

async function createDriveItem(metadata: Record<string, unknown>): Promise<string> {
  const res = await googleFetch("drive", `${API}?${ALL_DRIVES}&fields=id`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(metadata),
    retries: 0, // a retried create could make a duplicate
  });
  return ((await res.json()) as { id: string }).id;
}

/** True if the item is shared with "anyone with the link" (directly or inherited). */
export async function isPublic(id: string): Promise<boolean> {
  const res = await googleFetch("drive", `${API}/${encodeURIComponent(id)}/permissions?${ALL_DRIVES}&fields=permissions(type,role)`);
  const { permissions = [] } = (await res.json()) as { permissions?: { type: string }[] };
  return permissions.some((p) => p.type === "anyone");
}

/** Email address of the Google account the credentials belong to. */
export async function accountEmail(): Promise<string | null> {
  const res = await googleFetch("drive", "https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)");
  return ((await res.json()) as { user?: { emailAddress?: string } }).user?.emailAddress ?? null;
}
