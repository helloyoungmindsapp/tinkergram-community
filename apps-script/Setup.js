/**
 * One-time setup and checks, run by hand from the Apps Script editor (signed in as YoungMinds).
 *
 *   setupTinkerGram()  creates, in My Drive:
 *     TinkerGram/                                   (private folder)
 *       TinkerGram – Membership Registrations      (spreadsheet, tab "Members")
 *       TinkerGram – Silly Idea Submissions        (spreadsheet, tabs "Ideas" and "Cleanup")
 *       Idea uploads/                               (private folder; one subfolder per year)
 *   and saves their IDs in Script Properties. Safe to run again: it only creates what is missing.
 *
 *   checkTinkerGram()  reports whether everything is reachable, has the right headers and is private.
 *
 * Production already ran setupTinkerGram() (December 2026): do NOT run it again there. For the V1
 * columns use Migrate.js (previewMigrationV1, then migrateTinkerGramV1), only when approved.
 */

function setupTinkerGram() {
  var p = props_();
  if (!p.getProperty(PROP.rootFolder)) p.setProperty(PROP.rootFolder, createFolder_("TinkerGram"));
  var root = p.getProperty(PROP.rootFolder);

  if (!p.getProperty(PROP.uploadsFolder)) p.setProperty(PROP.uploadsFolder, createFolder_("Idea uploads", root));

  if (!p.getProperty(PROP.membersSheet)) {
    p.setProperty(PROP.membersSheet, createSpreadsheet_("TinkerGram – Membership Registrations", [MEMBERSHIP_TAB], root));
  }
  if (!p.getProperty(PROP.ideasSheet)) {
    p.setProperty(PROP.ideasSheet, createSpreadsheet_("TinkerGram – Silly Idea Submissions", [IDEA_TAB, CLEANUP_TAB], root));
  }

  writeHeaderIfEmpty(p.getProperty(PROP.membersSheet), MEMBERSHIP_TAB, MEMBERSHIP_COLUMNS);
  writeHeaderIfEmpty(p.getProperty(PROP.ideasSheet), IDEA_TAB, IDEA_COLUMNS);
  writeHeaderIfEmpty(p.getProperty(PROP.ideasSheet), CLEANUP_TAB, ["Recorded", "Submission ID", "Drive File ID", "Reason"]);

  checkTinkerGram();
}

/** Creates a spreadsheet with the given tabs (header row frozen) inside the TinkerGram folder. */
function createSpreadsheet_(title, tabs, folderId) {
  var created = Sheets.Spreadsheets.create({
    properties: { title: title, timeZone: "Asia/Kolkata" },
    sheets: tabs.map(function (t) {
      return { properties: { title: t, gridProperties: { frozenRowCount: 1 } } };
    }),
  });
  var id = created.spreadsheetId;
  var current = Drive.Files.get(id, { fields: "parents" });
  Drive.Files.update({}, id, null, { addParents: folderId, removeParents: (current.parents || []).join(",") });
  return id;
}

function checkTinkerGram() {
  var p = props_();
  var report = [];
  var ok = true;
  function line(good, text) {
    ok = ok && good;
    report.push((good ? "OK    " : "FIX   ") + text);
  }

  var checks = [
    [PROP.membersSheet, MEMBERSHIP_TAB, LEGACY_MEMBERSHIP_COLUMNS, MEMBERSHIP_COLUMNS, "Membership spreadsheet"],
    [PROP.ideasSheet, IDEA_TAB, LEGACY_IDEA_COLUMNS, IDEA_COLUMNS, "Ideas spreadsheet"],
  ];
  checks.forEach(function (c) {
    var id = p.getProperty(c[0]);
    if (!id) return line(false, c[4] + ": not created yet — run setupTinkerGram()");
    try {
      // Reads row 1 only. An empty header (new sheet) is written; an existing one is never changed here.
      writeHeaderIfEmpty(id, c[1], c[3]);
      var state = schemaState(readHeader(id, c[1]), c[2], c[3]);
      line(
        state === "current",
        c[4] +
          ": headers " +
          (state === "current"
            ? "correct"
            : state === "legacy"
              ? "are the original columns — run previewMigrationV1(), then migrateTinkerGramV1()"
              : "DIFFER from the expected columns"),
      );
      line(!isPubliclyShared(id), c[4] + ": " + (isPubliclyShared(id) ? "SHARED BY LINK — make it private" : "private"));
    } catch (e) {
      line(false, c[4] + ": cannot open (" + e.message + ")");
    }
  });

  var uploads = p.getProperty(PROP.uploadsFolder);
  if (!uploads) line(false, "Idea uploads folder: not created yet — run setupTinkerGram()");
  else {
    try {
      line(!isPubliclyShared(uploads), "Idea uploads folder: " + (isPubliclyShared(uploads) ? "SHARED BY LINK — make it private" : "private"));
    } catch (e) {
      line(false, "Idea uploads folder: cannot open (" + e.message + ")");
    }
  }

  report.push(ok ? "All good. Deploy the web app (Deploy → New deployment → Web app)." : "Some items need attention.");
  console.log(report.join("\n"));
  return { ok: ok, report: report };
}

/** Links to the spreadsheets and folder, for the team. */
function showTinkerGramLinks() {
  var p = props_();
  console.log(
    [
      "Membership: https://docs.google.com/spreadsheets/d/" + p.getProperty(PROP.membersSheet),
      "Ideas:      https://docs.google.com/spreadsheets/d/" + p.getProperty(PROP.ideasSheet),
      "Uploads:    https://drive.google.com/drive/folders/" + p.getProperty(PROP.uploadsFolder),
    ].join("\n"),
  );
}
