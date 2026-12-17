/**
 * Storage: Google Sheets (records) and a private Google Drive folder (idea attachments), through the
 * Sheets v4 and Drive v3 advanced services. Only the drive.file scope is used, so the script can
 * reach nothing in the account except the spreadsheets and folders it created itself (Setup.js).
 *
 * Every function here throws on failure; callers turn errors into friendly responses.
 */

var PROP = {
  rootFolder: "ROOT_FOLDER_ID",
  uploadsFolder: "UPLOADS_FOLDER_ID",
  membersSheet: "MEMBERSHIP_SPREADSHEET_ID",
  ideasSheet: "IDEAS_SPREADSHEET_ID",
  storageLabel: "STORAGE_LABEL", // "TEST" in a test project (setupTinkerGramTest)
};

var FOLDER_MIME = "application/vnd.google-apps.folder";

function props_() {
  return PropertiesService.getScriptProperties();
}

function prop_(key) {
  return props_().getProperty(key);
}

/** True once setupTinkerGram() has created the spreadsheets and folders. */
function isConfigured() {
  return !!(prop_(PROP.membersSheet) && prop_(PROP.ideasSheet) && prop_(PROP.uploadsFolder));
}

function lastColumn_(count) {
  return String.fromCharCode(64 + count); // columns ≤ 26 (both sheets have 23 after V1)
}

/** All data rows below the header, as strings. */
function readRows(spreadsheetId, tab, columnCount) {
  var res = Sheets.Spreadsheets.Values.get(spreadsheetId, tab + "!A2:" + lastColumn_(columnCount));
  var rows = (res && res.values) || [];
  return rows.map(function (r) {
    return r.map(function (c) {
      return String(c);
    });
  });
}

/**
 * Appends one row. RAW input: values are stored exactly as typed, never interpreted as formulas,
 * so text like "=IMPORTXML(...)" from a visitor stays harmless text.
 */
function appendRow(spreadsheetId, tab, row) {
  Sheets.Spreadsheets.Values.append({ values: [row] }, spreadsheetId, tab + "!A1", {
    valueInputOption: "RAW",
    insertDataOption: "INSERT_ROWS",
  });
}

function writeHeaderIfEmpty(spreadsheetId, tab, header) {
  var range = tab + "!A1:" + lastColumn_(header.length) + "1";
  var res = Sheets.Spreadsheets.Values.get(spreadsheetId, range);
  var existing = (res && res.values && res.values[0]) || [];
  if (existing.length === 0) {
    Sheets.Spreadsheets.Values.update({ values: [header] }, spreadsheetId, range, { valueInputOption: "RAW" });
    return "written";
  }
  return existing.join("|") === header.join("|") ? "matches" : "differs";
}

function createFolder_(name, parentId) {
  var meta = { name: name, mimeType: FOLDER_MIME };
  if (parentId) meta.parents = [parentId];
  return Drive.Files.create(meta, null, { fields: "id" }).id;
}

/** The uploads subfolder for a year ("2026"), created on first use and remembered. */
function yearFolder_(year) {
  var key = "UPLOADS_FOLDER_" + year;
  var id = prop_(key);
  if (id) return id;
  id = createFolder_(year, prop_(PROP.uploadsFolder));
  props_().setProperty(key, id);
  return id;
}

/** Stores an attachment privately in Drive. Returns the new file's ID. */
function uploadFile(input) {
  var blob = Utilities.newBlob(input.bytes, input.mimeType, input.name);
  var meta = {
    name: input.name,
    parents: [yearFolder_(input.year)],
    description: input.description,
    appProperties: { submissionId: input.submissionId },
  };
  return Drive.Files.create(meta, blob, { fields: "id" }).id;
}

function removeFile(fileId) {
  Drive.Files.remove(fileId);
}

/** True if anyone with the link (or a whole domain) can open the file — a privacy failure. */
function isPubliclyShared(fileId) {
  var res = Drive.Permissions.list(fileId, { fields: "permissions(type)" });
  return ((res && res.permissions) || []).some(function (p) {
    return p.type === "anyone" || p.type === "domain";
  });
}

/* ---------------------------------------------------------------------------------------------
   V1 schema awareness. The live sheets keep their original columns until migrateTinkerGramV1()
   (Migrate.js) adds the new header cells at the end. Until then this code writes exactly the
   original columns, so it is safe to deploy before the migration has run.
   --------------------------------------------------------------------------------------------- */

/** Column letter for a 1-based column number (1 → A, 27 → AA). */
function columnLetter_(n) {
  var s = "";
  while (n > 0) {
    var m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

/** The header row (row 1) of a tab, as strings. Reads only row 1: never any student record. */
function readHeader(spreadsheetId, tab) {
  var res = Sheets.Spreadsheets.Values.get(spreadsheetId, tab + "!A1:Z1");
  var row = (res && res.values && res.values[0]) || [];
  return row.map(function (c) {
    return String(c).trim();
  });
}

function startsWith_(header, columns) {
  for (var i = 0; i < columns.length; i++) if (header[i] !== columns[i]) return false;
  return true;
}

/**
 * "current" (all V1 columns present), "legacy" (only the original columns: migration not run yet)
 * or "unexpected" (the header has been edited by hand; nothing new is written there).
 */
function schemaState(header, legacy, current) {
  if (startsWith_(header, current)) return "current";
  if (startsWith_(header, legacy)) return "legacy";
  return "unexpected";
}

/** Schema state of a tab, cached for 10 minutes (one extra read per sheet, not per submission). */
function tabSchema(spreadsheetId, tab, legacy, current) {
  var cache = CacheService.getScriptCache();
  var key = "schema:" + spreadsheetId + ":" + tab + ":" + current.length;
  var hit = cache.get(key);
  if (hit) return hit;
  var state = schemaState(readHeader(spreadsheetId, tab), legacy, current);
  cache.put(key, state, 600);
  if (state !== "current") logError_("schema." + state, { tab: tab });
  return state;
}

function forgetSchema_(spreadsheetId, tab, current) {
  CacheService.getScriptCache().remove("schema:" + spreadsheetId + ":" + tab + ":" + current.length);
}
