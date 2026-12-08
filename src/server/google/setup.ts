import { IDEA_COLUMNS, MEMBERSHIP_COLUMNS } from "../storage";
import { GoogleApiError } from "./client";
import { SPREADSHEET_MIME, createFolder, createSpreadsheetFile, findFolder, findItem, isPublic } from "./drive";
import { GoogleSheetTable, renameFirstTab, tabTitles } from "./sheets";

/**
 * Creates (or finds again) TinkerGram's private storage in the authorised Google account:
 *
 *   My Drive
 *   └── TinkerGram Community/                      (private folder)
 *       ├── TinkerGram – Membership Registrations   (spreadsheet, tab "Members")
 *       ├── TinkerGram – Silly Idea Submissions     (spreadsheet, tab "Silly Idea Submissions")
 *       └── Silly Idea Submissions/                 (uploads; year subfolders added automatically)
 *
 * Safe to run repeatedly: existing items created by TinkerGram are reused, never duplicated.
 * Items whose IDs are passed in (e.g. an existing spreadsheet you approved) are used as they are.
 * Nothing is ever shared.
 */
export const NAMES = {
  rootFolder: "TinkerGram Community",
  ideasFolder: "Silly Idea Submissions",
  membershipSpreadsheet: "TinkerGram – Membership Registrations",
  ideasSpreadsheet: "TinkerGram – Silly Idea Submissions",
} as const;

export type SetupInput = {
  membershipSpreadsheetId?: string;
  membershipSheetName: string;
  ideasSpreadsheetId?: string;
  ideasSheetName: string;
  ideasFolderId?: string;
};

export type SetupResult = {
  membershipSpreadsheetId: string;
  ideasSpreadsheetId: string;
  ideasFolderId: string;
  log: string[];
  problems: string[];
};

export async function setupGoogleStorage(input: SetupInput): Promise<SetupResult> {
  const log: string[] = [];
  const problems: string[] = [];

  let rootId: string | null = null;
  const root = async () => {
    if (rootId) return rootId;
    rootId = await findFolder(NAMES.rootFolder, "root");
    if (rootId) log.push(`Found folder "${NAMES.rootFolder}"`);
    else {
      rootId = await createFolder(NAMES.rootFolder, "root");
      log.push(`Created private folder "${NAMES.rootFolder}" in My Drive`);
    }
    return rootId;
  };

  async function spreadsheet(id: string | undefined, title: string, tab: string, columns: readonly string[]) {
    if (id) {
      try {
        const tabs = await tabTitles(id);
        if (!tabs.includes(tab)) problems.push(`Spreadsheet ${id} has no tab named "${tab}" (tabs: ${tabs.join(", ")})`);
        else log.push(`Using existing spreadsheet ${id}, tab "${tab}"`);
      } catch (err) {
        if (err instanceof GoogleApiError && (err.status === 403 || err.status === 404)) {
          problems.push(
            `Cannot open spreadsheet ${id}. TinkerGram can only open spreadsheets it created, unless you authorised ` +
              `with --allow-existing-spreadsheets (see docs/GOOGLE_SETUP.md).`,
          );
          return id;
        }
        throw err;
      }
    } else {
      const parent = await root();
      id = (await findItem(title, parent, SPREADSHEET_MIME)) ?? undefined;
      if (id) log.push(`Found spreadsheet "${title}"`);
      else {
        id = await createSpreadsheetFile(title, parent);
        log.push(`Created spreadsheet "${title}"`);
      }
      await renameFirstTab(id, tab);
    }
    const header = await new GoogleSheetTable(id, tab, title).ensureHeader(columns);
    if (header === "differs") problems.push(`"${title}" tab "${tab}": row 1 does not match the expected column headers`);
    else log.push(`"${title}": header row ${header}`);
    return id;
  }

  const membershipSpreadsheetId = await spreadsheet(
    input.membershipSpreadsheetId,
    NAMES.membershipSpreadsheet,
    input.membershipSheetName,
    MEMBERSHIP_COLUMNS,
  );
  const ideasSpreadsheetId = await spreadsheet(input.ideasSpreadsheetId, NAMES.ideasSpreadsheet, input.ideasSheetName, IDEA_COLUMNS);

  let ideasFolderId = input.ideasFolderId;
  if (!ideasFolderId) {
    const parent = await root();
    ideasFolderId = (await findFolder(NAMES.ideasFolder, parent)) ?? undefined;
    if (ideasFolderId) log.push(`Found folder "${NAMES.ideasFolder}"`);
    else {
      ideasFolderId = await createFolder(NAMES.ideasFolder, parent);
      log.push(`Created private folder "${NAMES.rootFolder} / ${NAMES.ideasFolder}"`);
    }
  }

  // Nothing may be reachable by "anyone with the link".
  // Spreadsheets you supplied are not TinkerGram's own files, so their sharing cannot be read with
  // the narrow drive.file permission: check those in Google Drive yourself.
  if (input.membershipSpreadsheetId) {
    log.push(`Membership spreadsheet (existing, ${membershipSpreadsheetId}): check in Google Drive that it is not shared by link`);
  }
  if (input.ideasSpreadsheetId) {
    log.push(`Ideas spreadsheet (existing, ${ideasSpreadsheetId}): check in Google Drive that it is not shared by link`);
  }
  for (const [label, id] of [
    ...(input.membershipSpreadsheetId ? [] : [["Membership spreadsheet", membershipSpreadsheetId] as const]),
    ...(input.ideasSpreadsheetId ? [] : [["Ideas spreadsheet", ideasSpreadsheetId] as const]),
    ["Uploads folder", ideasFolderId],
    ...(rootId ? [["TinkerGram Community folder", rootId] as const] : []),
  ] as const) {
    try {
      if (await isPublic(id)) problems.push(`${label} is shared with "anyone with the link" — turn that off in Google Drive`);
      else log.push(`${label}: private (not shared by link)`);
    } catch (err) {
      problems.push(`${label}: could not check sharing (${(err as Error).message})`);
    }
  }

  return { membershipSpreadsheetId, ideasSpreadsheetId, ideasFolderId, log, problems };
}
