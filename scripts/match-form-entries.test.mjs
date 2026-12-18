// Run: node --test scripts/   (fictional data only)
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseCsv, toCsv, phonesMatch, matchEntries } from "./match-form-entries.mjs";

test("CSV: quotes, doubled quotes, line breaks in answers, BOM", () => {
  const rows = parseCsv('\ufeffA,B\r\n"x, y","say ""hi""\nsecond line"\r\n');
  assert.deepEqual(rows, [["A", "B"], ["x, y", 'say "hi"\nsecond line']]);
  assert.deepEqual(parseCsv(toCsv(rows)), rows);
});

test("phones match like the backend", () => {
  assert.ok(phonesMatch("+919123456701", "9123456701"));
  assert.ok(phonesMatch("+919123456701", "+91 91234-56701"));
  assert.ok(phonesMatch("+919123456701", "09123456701"));
  assert.ok(!phonesMatch("+919123456701", "9123456702"));
  assert.ok(!phonesMatch("+919123456701", "56701"));
  assert.ok(!phonesMatch("+919123456701", "1234567"));
});

const members = [
  ["Membership Reference", "Registration Date", "Student Name", "Phone", "Student Phone"],
  ["TG000001", "2026-12-01", "Test Student One", "+919123456701", ""],
  ["TG000002", "2026-12-02", "Test Student Two", "+919123456702", "+919123450000"],
  ["TG000003", "2026-12-02", "Test Student Three", "+919123456702", ""],
];
const responses = [
  ["Timestamp", "Students Name", "Parents or Guardians Contact Number", "Task 1"],
  ["1", "Test Student One", "91234 56701", "line one\nline two"],
  ["2", "Test Student Two", "+91 9123456702", "a"],
  ["3", "Someone Else", "9000000000", "b"],
  ["4", "No Number", "n/a", "c"],
  ["5", "Test Student One", "09123456701", "again"],
  ["6", "Test Student Two", "9123450000", "student phone"],
];

test("entries are labelled and counted", () => {
  const r = matchEntries(responses, members);
  assert.equal(r.total, 6);
  assert.equal(r.members, 3);
  assert.deepEqual(r.counts, { matched: 3, notMember: 1, several: 1, noNumber: 1 });
  const [head, one, two, other, none, again, student] = r.rows;
  assert.deepEqual(head.slice(0, 4), ["Membership check", "Member ID", "Member student name", "Entries from this number"]);
  assert.deepEqual(head.slice(4), responses[0]);
  assert.deepEqual([one[0], one[1], one[3]], ["Member", "TG000001", "2"]);
  assert.equal(one[7], "line one\nline two");
  assert.match(two[0], /^Several members/);
  assert.equal(two[1], "TG000002, TG000003");
  assert.match(other[0], /^Not found/);
  assert.equal(none[0], "No usable number");
  assert.equal(again[1], "TG000001");
  assert.equal(student[1], "TG000002");
});

test("a missing column is reported with the headers found", () => {
  assert.throws(() => matchEntries([["Timestamp", "Name"], ["1", "x"]], members), /guardian contact number column/);
  assert.equal(matchEntries([["When", "Dad mobile"], ["1", "9123456701"]], members, "Dad mobile").counts.matched, 1);
});
