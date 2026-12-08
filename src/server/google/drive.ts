import { randomBytes } from "node:crypto";
import { StorageError, type FileStore, type UploadInput } from "../storage/types";
import { googleFetch } from "./client";

const API = "https://www.googleapis.com/drive/v3/files";
const UPLOAD_API = "https://www.googleapis.com/upload/drive/v3/files";
const FOLDER_MIME = "application/vnd.google-apps.folder";
// Works for both My Drive (dedicated account) and Shared Drives (service account).
const ALL_DRIVES = "supportsAllDrives=true";

/**
 * Private Google Drive folder for idea uploads. Files are created inside the configured folder,
 * inherit only its (team-only) sharing, and no permission is ever added by this code.
 */
export class GoogleDriveStore implements FileStore {
  readonly label = "idea uploads (Google Drive)";
  private folderCache = new Map<string, string>();

  constructor(private readonly rootFolderId: string) {}

  /** Finds or creates the year subfolder (e.g. "2026") inside the root folder. */
  async folderFor(name: string): Promise<string> {
    const cached = this.folderCache.get(name);
    if (cached) return cached;
    const q = `name = '${name.replace(/['\\]/g, "\\$&")}' and '${this.rootFolderId}' in parents and mimeType = '${FOLDER_MIME}' and trashed = false`;
    const list = await googleFetch(
      "drive",
      `${API}?${ALL_DRIVES}&includeItemsFromAllDrives=true&fields=files(id)&q=${encodeURIComponent(q)}`,
    );
    const found = ((await list.json()) as { files?: { id: string }[] }).files?.[0]?.id;
    let id = found;
    if (!id) {
      const created = await googleFetch("drive", `${API}?${ALL_DRIVES}&fields=id`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, mimeType: FOLDER_MIME, parents: [this.rootFolderId] }),
      });
      id = ((await created.json()) as { id: string }).id;
    }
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
      const res = await googleFetch(
        "drive",
        `${API}/${encodeURIComponent(fileId)}/permissions?${ALL_DRIVES}&fields=permissions(type,role)`,
      );
      const { permissions = [] } = (await res.json()) as { permissions?: { type: string }[] };
      return permissions.some((p) => p.type === "anyone");
    } catch (err) {
      throw new StorageError("drive", "Could not read file permissions", err);
    }
  }
}
