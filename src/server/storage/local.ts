import { randomUUID } from "node:crypto";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { StorageError, type Cell, type FileStore, type RecordTable, type UploadInput } from "./types";

/**
 * Development-only storage on local disk, so the site can be run without Google credentials.
 * Refused in production by env.ts. Data lives in LOCAL_DATA_DIR (git-ignored).
 */

export class LocalTable implements RecordTable {
  private readonly file: string;
  constructor(
    dir: string,
    name: string,
    readonly label: string,
  ) {
    this.file = path.join(dir, "sheets", `${name}.json`);
  }

  private async all(): Promise<string[][]> {
    try {
      return JSON.parse(await readFile(this.file, "utf8")) as string[][];
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
      throw new StorageError("local", `Could not read ${this.label}`, err);
    }
  }

  private async save(rows: string[][]) {
    await mkdir(path.dirname(this.file), { recursive: true });
    await writeFile(this.file, JSON.stringify(rows, null, 2));
  }

  async readRows() {
    return (await this.all()).slice(1);
  }

  async appendRow(row: Cell[]) {
    const rows = await this.all();
    rows.push(row.map(String));
    await this.save(rows);
  }

  async ensureHeader(header: readonly string[]) {
    const rows = await this.all();
    if (rows.length === 0) {
      await this.save([[...header]]);
      return "written" as const;
    }
    return header.every((h, i) => rows[0][i] === h) ? ("matches" as const) : ("differs" as const);
  }
}

export class LocalFileStore implements FileStore {
  readonly label = "idea uploads (local disk)";
  private readonly root: string;
  constructor(dir: string) {
    this.root = path.join(dir, "drive");
  }

  async upload(input: UploadInput) {
    const fileId = `local-${randomUUID()}`;
    const folder = path.join(this.root, input.folder);
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, `${fileId}__${input.name}`), input.data);
    return { fileId };
  }

  async remove(fileId: string) {
    for (const year of await readdir(this.root).catch(() => [] as string[])) {
      for (const f of await readdir(path.join(this.root, year))) {
        if (f.startsWith(`${fileId}__`)) await rm(path.join(this.root, year, f));
      }
    }
  }

  async isPubliclyShared() {
    return false;
  }
}
