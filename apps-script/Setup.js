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
 *   setupTinkerGramTest()  the same, but every name ends in " (TEST)". Use it in a separate TEST Apps Script
 *   project so test submissions never mix with real ones. A project is either TEST or live, never both.
 *
 *   inspectTinkerGramStorage()  lists what the project is linked to. clearTestStorageReferences() forgets
 *   TEST links in a project that should be production (nothing in Drive is deleted).
 *
 *   checkTinkerGram()  reports whether everything is reachable, has the right headers and is private.
 *
 * Production already ran setupTinkerGram() (December 2026): do NOT run it again there. For the V1
 * columns use Migrate.js (previewMigrationV1, then migrateTinkerGramV1), only when approved.
 */

// inspectTinkerGramStorage is deliberately the FIRST function in this file: the Apps Script editor
// preselects it, and it changes nothing.

/** Lists which folder and spreadsheets this project is linked to (IDs and names only; changes nothing). */
function inspectTinkerGramStorage() {
  var p = props_().getProperties();
  var keys = Object.keys(p)
    .filter(function (k) {
      return isStorageKey_(k) && k !== PROP.storageLabel;
    })
    .sort();
  var lines = ["Storage label: " + (p[PROP.storageLabel] || "(none — production)")];
  if (!keys.length) lines.push("No storage linked yet.");
  keys.forEach(function (k) {
    var name;
    try {
      name = Drive.Files.get(p[k], { fields: "name" }).name;
    } catch (e) {
      name = "(cannot open)";
    }
    lines.push(k + " = " + p[k] + "  →  " + name);
  });
  console.log(lines.join("\n"));
  return lines;
}

function setupTinkerGram() {
  if (props_().getProperty(PROP.storageLabel) === "TEST") {
    throw new Error(
      "This project is linked to TEST storage. In the production project run clearTestStorageReferences() first; " +
        "in the TEST project run setupTinkerGramTest() instead.",
    );
  }
  setupStorage_();
}

function setupTinkerGramTest() {
  var p = props_();
  if (p.getProperty(PROP.rootFolder) && p.getProperty(PROP.storageLabel) !== "TEST") {
    throw new Error("This project already has live storage. Create a separate Apps Script project for testing.");
  }
  p.setProperty(PROP.storageLabel, "TEST");
  setupStorage_();
}

/**
 * Production project only, if it was accidentally set up with TEST storage: forgets the links to that TEST
 * storage so setupTinkerGram() can create the real one. Deletes nothing in Google Drive.
 */
function clearTestStorageReferences() {
  var store = props_();
  var p = store.getProperties();
  if (p[PROP.storageLabel] !== "TEST") {
    throw new Error("This project is not linked to TEST storage; nothing was changed.");
  }
  var keys = Object.keys(p).filter(isStorageKey_);
  keys.forEach(function (k) {
    store.deleteProperty(k);
  });
  console.log(
    "Forgot these links (the Drive items themselves are untouched):\n" +
      keys
        .map(function (k) {
          return k + " = " + p[k];
        })
        .join("\n"),
  );
  return keys;
}

/** Script Properties that point at storage, plus the TEST marker. */
function isStorageKey_(k) {
  return (
    k === PROP.rootFolder ||
    k === PROP.uploadsFolder ||
    k === PROP.membersSheet ||
    k === PROP.ideasSheet ||
    k === PROP.storageLabel ||
    /^UPLOADS_FOLDER_\d{4}$/.test(k)
  );
}

/** "TinkerGram" → "TinkerGram (TEST)" in a test project. */
function named_(name) {
  return props_().getProperty(PROP.storageLabel) === "TEST" ? name + " (TEST)" : name;
}

function setupStorage_() {
  var p = props_();
  if (!p.getProperty(PROP.rootFolder)) p.setProperty(PROP.rootFolder, createFolder_(named_("TinkerGram")));
  var root = p.getProperty(PROP.rootFolder);

  if (!p.getProperty(PROP.uploadsFolder)) p.setProperty(PROP.uploadsFolder, createFolder_(named_("Idea uploads"), root));

  if (!p.getProperty(PROP.membersSheet)) {
    p.setProperty(PROP.membersSheet, createSpreadsheet_(named_("TinkerGram – Membership Registrations"), [MEMBERSHIP_TAB], root));
  }
  if (!p.getProperty(PROP.ideasSheet)) {
    p.setProperty(PROP.ideasSheet, createSpreadsheet_(named_("TinkerGram – Silly Idea Submissions"), [IDEA_TAB, CLEANUP_TAB], root));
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

  // Membership emails (Mail.js) and the members-only switch: reported, never changed here.
  try {
    report.push("INFO  Email: " + (mailOff_() ? "membership emails OFF (MAIL_DISABLED = true)" : "welcome emails ON") + ", remaining daily quota " + MailApp.getRemainingDailyQuota());
  } catch (e) {
    line(false, "Email: MailApp not authorised (" + e.message + ") — run checkTinkerGram() from the editor and allow sending email");
  }
  report.push("INFO  Team notification: " + (teamNotifyEmail_() ? "ON" : "off (set TEAM_NOTIFY_EMAIL to turn it on)"));
  report.push("INFO  Members only: " + (membershipRequired_() ? "ON, entries need a Member ID" : "off (REQUIRE_MEMBERSHIP not \"true\")"));

  if (p.getProperty(PROP.storageLabel) === "TEST") report.unshift("TEST storage (names end in \"(TEST)\")");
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

/**
 * Read-only: confirms that all 8 code files are in the project and are the V1 versions. It touches no
 * spreadsheet, folder, property or deployment — run it right after pasting the files in.
 */
function checkTinkerGramCode() {
  var g = typeof globalThis !== "undefined" ? globalThis : this;
  var has = function (name) {
    return typeof g[name] !== "undefined";
  };
  var files = [
    ["Config", has("BACKEND_CODE_VERSION") && has("V1_MEMBERSHIP_COLUMNS") && MEMBERSHIP_COLUMNS.length === 23 && IDEA_COLUMNS.length === 23],
    ["Files", has("checkUpload") && has("detectMime")],
    ["Main", has("doPost") && has("doGet") && has("takeRateLimit_") && has("verifyAllowed_") && has("noteVerify_")],
    ["Migrate", has("previewMigrationV1") && has("migrateTinkerGramV1")],
    ["Setup", has("setupTinkerGram") && has("setupTinkerGramTest") && has("checkTinkerGram") && has("inspectTinkerGramStorage") && has("clearTestStorageReferences") && String(checkTinkerGram).indexOf("previewMigrationV1") !== -1],
    ["Store", has("readRows") && has("tabSchema") && has("columnLetter_") && !!PROP.storageLabel],
    ["Submissions", has("registerMember") && has("submitIdea") && has("verifyMember") && has("communityInvite") && has("collectUploads_")],
    ["Validation", has("validateMembership") && has("validateIdea") && has("MEMBER_ID_PATTERN") && has("ideaConsent_")],
  ];
  var report = ["TinkerGram code check (reads nothing from Google)", "Code version: " + (has("BACKEND_CODE_VERSION") ? BACKEND_CODE_VERSION : "unknown — Config is the old version")];
  var ok = true;
  files.forEach(function (f) {
    ok = ok && f[1];
    report.push((f[1] ? "OK    " : "FIX   ") + f[0] + (f[1] ? "" : " is missing or is the old version"));
  });
  report.push(ok ? "All 8 files are the V1 versions." : "Some files need to be replaced. Nothing was changed.");
  console.log(report.join("\n"));
  return { ok: ok, report: report };
}
