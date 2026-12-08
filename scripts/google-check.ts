/**
 * Checks (and on first run prepares) the Google storage:
 *   npm run google:check
 * - validates the environment and credentials
 * - writes the header row of the membership and idea sheets if they are empty
 *   (and warns if existing headers differ from what the app writes)
 * - checks that the Drive folder is not shared with "anyone with the link"
 * - creates this year's upload subfolder
 * - lists uploads that could not be linked to a sheet row (orphan journal)
 * Prints no personal data.
 */
import "dotenv/config";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { env } from "../src/server/env";
import { GoogleDriveStore, accountEmail } from "../src/server/google/drive";
import { ORPHAN_JOURNAL } from "../src/server/services/ideas";
import { istYear } from "../src/server/services/result";
import { IDEA_COLUMNS, MEMBERSHIP_COLUMNS, storage } from "../src/server/storage";

let problems = 0;
const ok = (msg: string) => console.log(`  ✓ ${msg}`);
const bad = (msg: string) => {
  problems++;
  console.log(`  ✗ ${msg}`);
};

async function main() {
  const e = env();
  console.log(`Storage driver: ${e.STORAGE_DRIVER}${e.STORAGE_DRIVER === "google" ? ` (${e.GOOGLE_AUTH_MODE})` : " — development only"}`);
  const { members, ideas, files } = storage();

  if (files instanceof GoogleDriveStore) {
    try {
      ok(`Google account: ${(await accountEmail()) ?? "(unknown)"}`);
    } catch (err) {
      bad(`Google sign-in: ${(err as Error).message}`);
    }
  }

  for (const [table, header] of [
    [members, [...MEMBERSHIP_COLUMNS]],
    [ideas, [...IDEA_COLUMNS]],
  ] as const) {
    try {
      const result = await table.ensureHeader(header);
      if (result === "differs") bad(`${table.label}: existing header row differs from the expected columns: ${header.join(" | ")}`);
      else ok(`${table.label}: header ${result}`);
      const rows = await table.readRows();
      ok(`${table.label}: readable (${rows.length} rows)`);
    } catch (err) {
      bad(`${table.label}: ${(err as Error).message}${(err as Error).cause ? ` — ${((err as Error).cause as Error).message}` : ""}`);
    }
  }

  if (files instanceof GoogleDriveStore) {
    try {
      if (await files.isPubliclyShared(e.IDEAS_DRIVE_FOLDER_ID!)) bad("Drive folder is shared with 'anyone with the link'. Remove that sharing before launch.");
      else ok("Drive folder is not publicly shared");
      const year = istYear(new Date());
      await files.folderFor(year);
      ok(`Drive year folder "${year}" ready`);
    } catch (err) {
      bad(`Drive: ${(err as Error).message}${(err as Error).cause ? ` — ${((err as Error).cause as Error).message}` : ""}`);
    }
  }

  const journal = await readFile(path.resolve(e.LOCAL_DATA_DIR, ORPHAN_JOURNAL), "utf8").catch(() => "");
  const orphans = journal.split("\n").filter(Boolean);
  if (orphans.length) {
    bad(`${orphans.length} uploaded file(s) could not be linked to a sheet row or deleted. Review and delete them in Drive:`);
    for (const line of orphans) {
      const o = JSON.parse(line) as { at: string; submissionId: string; fileId: string; reason: string };
      console.log(`      ${o.at}  ${o.submissionId}  Drive file ${o.fileId}  (${o.reason})`);
    }
  } else ok("No orphaned uploads");

  console.log(problems ? `\n${problems} problem(s) found.` : "\nAll checks passed.");
  process.exit(problems ? 1 : 0);
}

main().catch((err) => {
  console.error(`Check failed: ${(err as Error).message}`);
  process.exit(1);
});
