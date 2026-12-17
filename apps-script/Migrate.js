/**
 * V1 schema migration — run by hand from the Apps Script editor, ONLY when approved.
 * Run it on the TEST project first, then on production.
 *
 *   previewMigrationV1()   changes nothing; logs what migrateTinkerGramV1() would do.
 *   migrateTinkerGramV1()  adds the V1 column headers to row 1, AFTER the existing columns.
 *
 * What it touches: header cells to the right of the last existing column, and nothing else.
 * It never moves, renames or deletes a column, never reads or writes a data row (row 2 onwards),
 * and creates no spreadsheet, tab or folder. It is safe to run twice: the second run changes nothing.
 * If a header row isn't exactly the original columns (or already migrated), it stops for that
 * sheet and reports the difference, so a hand-edited sheet is never written to.
 */

function migrationPlan_() {
  var p = props_();
  return [
    { label: "Membership spreadsheet (tab " + MEMBERSHIP_TAB + ")", id: p.getProperty(PROP.membersSheet), tab: MEMBERSHIP_TAB, legacy: LEGACY_MEMBERSHIP_COLUMNS, current: MEMBERSHIP_COLUMNS },
    { label: "Ideas spreadsheet (tab " + IDEA_TAB + ")", id: p.getProperty(PROP.ideasSheet), tab: IDEA_TAB, legacy: LEGACY_IDEA_COLUMNS, current: IDEA_COLUMNS },
  ];
}

/** For one tab: what is there, and which header cells (if any) would be written. Reads row 1 only. */
function migrationStep_(t) {
  if (!t.id) return { ok: false, line: t.label + ": not set up (no spreadsheet ID in Script Properties). Nothing to do." };
  var header = readHeader(t.id, t.tab);
  while (header.length && header[header.length - 1] === "") header.pop();
  if (startsWith_(header, t.current)) return { ok: true, line: t.label + ": already has the V1 columns. Nothing to do." };
  if (!startsWith_(header, t.legacy)) {
    return {
      ok: false,
      line: t.label + ": STOPPED. Row 1 isn't the expected original columns, so nothing will be written. Found: " + JSON.stringify(header),
    };
  }
  // Original columns present; maybe some V1 columns were added by an earlier, interrupted run.
  var done = header.length - t.legacy.length;
  for (var i = 0; i < done; i++) {
    if (header[t.legacy.length + i] !== t.current[t.legacy.length + i]) {
      return { ok: false, line: t.label + ": STOPPED. Unexpected header after the original columns: " + JSON.stringify(header.slice(t.legacy.length)) };
    }
  }
  var from = header.length + 1; // first empty header cell (1-based column)
  var cells = t.current.slice(header.length);
  var range = t.tab + "!" + columnLetter_(from) + "1:" + columnLetter_(from + cells.length - 1) + "1";
  return { ok: true, range: range, cells: cells, line: t.label + ": will add " + cells.length + " header cells in " + range + ": " + cells.join(", ") };
}

function runMigration_(apply) {
  var report = [apply ? "V1 migration — APPLYING" : "V1 migration — PREVIEW (nothing is changed)"];
  var ok = true;
  migrationPlan_().forEach(function (t) {
    var step;
    try {
      step = migrationStep_(t);
    } catch (e) {
      step = { ok: false, line: t.label + ": cannot open (" + e.message + "). Nothing changed." };
    }
    ok = ok && step.ok;
    report.push((step.ok ? "OK    " : "FIX   ") + step.line);
    if (apply && step.ok && step.range) {
      Sheets.Spreadsheets.Values.update({ values: [step.cells] }, t.id, step.range, { valueInputOption: "RAW" });
      forgetSchema_(t.id, t.tab, t.current);
      report.push("      done: " + step.range);
    }
  });
  if (!apply) report.push(ok ? "Looks right. Run migrateTinkerGramV1() to apply." : "Fix the items above before migrating.");
  console.log(report.join("\n"));
  return { ok: ok, report: report };
}

function previewMigrationV1() {
  return runMigration_(false);
}

function migrateTinkerGramV1() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) throw new Error("The web app is busy. Try again in a minute.");
  try {
    return runMigration_(true);
  } finally {
    lock.releaseLock();
  }
}
