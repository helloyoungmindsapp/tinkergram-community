#!/usr/bin/env node
/**
 * Check Google Form challenge entries against TinkerGram memberships, by the parent or guardian's
 * mobile number. Runs only on this computer: it reads two CSV files you downloaded and writes a
 * third. Nothing is uploaded, and no sheet, form or backend is changed.
 *
 *   node scripts/match-form-entries.mjs <form-responses.csv> <membership.csv> [--out <checked.csv>]
 *
 * <form-responses.csv>  the challenge's responses sheet, File → Download → CSV
 * <membership.csv>      the membership sheet (the "Membership Reference" tab), File → Download → CSV
 *
 * The output is the responses file with four columns added in front: Membership check, Member ID,
 * Member student name (to compare with the name in the entry) and Entries from this number.
 * Numbers are compared the same way the backend compares them when a member verifies (see
 * contactMatches_ in apps-script/Submissions.js): digits only, leading zeros ignored, and a number
 * typed without its country code still matches. The console shows counts only, never names or
 * numbers. The files hold private student data: keep them off GitHub, chats and shared folders,
 * and delete them when you are done. See docs/MATCH-FORM-ENTRIES.md.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** RFC 4180 CSV: quoted fields, doubled quotes, line breaks inside quotes (long answers have them). */
export function parseCsv(text) {
  const s = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (quoted) {
      if (ch === '"') {
        if (s[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && s[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += ch;
  }
  if (field !== "" || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

export function toCsv(rows) {
  return rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n") + "\r\n";
}

/** Digits of a phone number with leading zeros dropped ("+91 98765-43210" → "919876543210"). */
export function phoneDigits(raw) {
  return String(raw ?? "").replace(/\D/g, "").replace(/^0+/, "");
}

/**
 * Same rule as the backend: equal digits, or the typed number is the recorded one without its
 * country code (at least 8 digits typed, at most 3 missing in front).
 */
export function phonesMatch(recorded, typed) {
  const d = phoneDigits(recorded);
  const t = phoneDigits(typed);
  if (d.length < 6 || t.length < 6) return false;
  if (d === t) return true;
  const [long, short] = d.length >= t.length ? [d, t] : [t, d];
  return short.length >= 8 && long.length - short.length <= 3 && long.endsWith(short);
}

const norm = (h) => h.toLowerCase().replace(/[^a-z0-9]/g, "");

function findColumn(header, wanted, label) {
  const keys = header.map(norm);
  for (const w of wanted) {
    const i = keys.indexOf(norm(w));
    if (i !== -1) return i;
  }
  for (const w of wanted) {
    const i = keys.findIndex((k) => k.includes(norm(w)));
    if (i !== -1) return i;
  }
  throw new Error(`Could not find the ${label} column. Columns in the file: ${header.join(" | ")}`);
}

/** Pure matching step, so it can be tested without files. */
export function matchEntries(responseRows, memberRows, phoneColumn) {
  const [rHead, ...responses] = responseRows;
  const [mHead, ...members] = memberRows;
  const rPhone = phoneColumn ? findColumn(rHead, [phoneColumn], `"${phoneColumn}"`) : findColumn(rHead, ["Parents or Guardians Contact Number", "Guardian Contact Number", "Contact Number", "Mobile", "Phone"], "guardian contact number");
  const mId = findColumn(mHead, ["Membership Reference", "Member ID"], "Membership Reference");
  const mName = findColumn(mHead, ["Student Name"], "Student Name");
  const mPhones = [findColumn(mHead, ["Phone"], "Phone")];
  const sp = norm("Student Phone");
  const studentPhone = mHead.map(norm).indexOf(sp);
  if (studentPhone !== -1) mPhones.push(studentPhone);

  const known = members
    .map((r) => ({ id: (r[mId] ?? "").trim().toUpperCase(), name: (r[mName] ?? "").trim(), phones: mPhones.map((i) => r[i] ?? "").filter((p) => phoneDigits(p).length >= 6) }))
    .filter((m) => m.id);

  const perNumber = new Map();
  for (const r of responses) {
    const key = phoneDigits(r[rPhone]).slice(-10);
    if (key) perNumber.set(key, (perNumber.get(key) ?? 0) + 1);
  }

  const counts = { matched: 0, notMember: 0, several: 0, noNumber: 0 };
  const out = [["Membership check", "Member ID", "Member student name", "Entries from this number", ...rHead]];
  for (const r of responses) {
    const typed = r[rPhone] ?? "";
    let check, ids = "", names = "";
    if (phoneDigits(typed).length < 6) {
      check = "No usable number";
      counts.noNumber++;
    } else {
      const hits = known.filter((m) => m.phones.some((p) => phonesMatch(p, typed)));
      ids = hits.map((m) => m.id).join(", ");
      names = hits.map((m) => m.name).join(", ");
      if (hits.length === 1) {
        check = "Member";
        counts.matched++;
      } else if (hits.length > 1) {
        check = "Several members on this number: check the name";
        counts.several++;
      } else {
        check = "Not found: no membership with this number";
        counts.notMember++;
      }
    }
    const key = phoneDigits(typed).slice(-10);
    out.push([check, ids, names, key ? String(perNumber.get(key)) : "", ...r]);
  }
  return { rows: out, counts, total: responses.length, members: known.length };
}

function main(argv) {
  const args = [...argv];
  const take = (flag) => {
    const i = args.indexOf(flag);
    if (i === -1) return undefined;
    const v = args[i + 1];
    args.splice(i, 2);
    return v;
  };
  const outPath = take("--out");
  const phoneColumn = take("--phone-column");
  const [responsesPath, membersPath] = args;
  if (!responsesPath || !membersPath || args.length > 2) {
    console.error("Usage: node scripts/match-form-entries.mjs <form-responses.csv> <membership.csv> [--out <checked.csv>] [--phone-column \"<header>\"]");
    return 2;
  }
  for (const p of [responsesPath, membersPath]) if (!existsSync(p)) return console.error(`File not found: ${p}`), 2;
  const target = outPath ?? join(dirname(responsesPath), basename(responsesPath).replace(/\.csv$/i, "") + " - checked.csv");
  if (target === responsesPath || target === membersPath) return console.error("The output must be a new file, not one of the inputs."), 2;

  let result;
  try {
    result = matchEntries(parseCsv(readFileSync(responsesPath, "utf8")), parseCsv(readFileSync(membersPath, "utf8")), phoneColumn);
  } catch (e) {
    console.error(e.message);
    return 1;
  }
  // BOM so Excel opens the file as UTF-8.
  writeFileSync(target, "﻿" + toCsv(result.rows), "utf8");
  const c = result.counts;
  console.log(`Entries checked: ${result.total} (against ${result.members} memberships)`);
  console.log(`  Member: ${c.matched}`);
  console.log(`  Several members on the number (check the name): ${c.several}`);
  console.log(`  Not found: ${c.notMember}`);
  console.log(`  No usable number: ${c.noNumber}`);
  console.log(`Written: ${target}`);
  console.log("This file holds private student data. Keep it off GitHub and shared folders, and delete it when you are done.");
  return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exitCode = main(process.argv.slice(2));
