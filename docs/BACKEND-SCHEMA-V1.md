# V1 spreadsheet schema and migration

Status: **code only. No migration has been run anywhere.**

## The rule

- The existing columns stay exactly where they are, with the same names.
- New columns are only ever added after them.
- No existing row is changed.
- No new spreadsheet, tab or folder is created.

## Membership spreadsheet, tab `Members`

**Columns A–O are unchanged:**
1. Membership Reference
2. Registration Date
3. Student Name
4. Age
5. Parent/Guardian Name
6. Parent/Guardian Email
7. Phone
8. City
9. State
10. Parent Expectations
11. Consent Status
12. Consent Policy Version
13. Consent Timestamp
14. Guardian Verification
15. Submission Key

**New columns P–W:**

| Col | Header | Values |
|---|---|---|
| P | School | Optional free text, or empty |
| Q | Interests | e.g. `making, technology` |
| R | Registration Source | `direct`, `instagram`, `challenge`, … or `other` |
| S | Activity ID | e.g. `christmas-in-2050`, or empty |
| T | Registered By | `Parent/Guardian` or `Student (18-19)` |
| U | Student Email | Students registering themselves (18–19) only |
| V | Student Phone | Same; in international format, e.g. `+919876543210` |
| W | Access Status | `Awaiting guardian verification` or `Awaiting team review`. The team updates it by hand, e.g. to `Active`. |

The existing **Phone** column (G) still holds the guardian's phone.

## Ideas spreadsheet, tab `Ideas`

**Columns A–M are unchanged:**
1. Submission ID
2. Submission Date
3. Student Name
4. Age
5. Parent Email
6. Idea Title
7. Idea Description
8. Original Filename
9. Google Drive File ID
10. File Type
11. File Size
12. Consent Status
13. Submission Key

**New columns N–W:**

| Col | Header | Values |
|---|---|---|
| N | Member ID | e.g. `TG000123`, when the idea was sent by a member |
| O | Problem Noticed | V1 two-part text |
| P | Proposed Solution | V1 two-part text |
| Q | Submission Type | `Independent` or `Challenge` |
| R | Challenge / Activity ID | e.g. `christmas-in-2050` |
| S | File Count | 0–3 |
| T | Additional Filenames | Files 2 and 3, separated by ` \| ` |
| U | Additional Drive File IDs | Files 2 and 3, same order |
| V | Publication Permission | `Not given`, or `Given by … - not yet published` |
| W | Moderation Status | `Not reviewed`, then updated by the team |

The tabs `Cleanup` and `Idea uploads/<year>/` are unchanged.

## Before and after the migration

**Before.** The updated code is safe to deploy:
- It reads row 1 of each sheet (cached for 10 minutes).
- While it finds only the original columns, it writes exactly the original 15 or 13 cells, so today's forms keep working.
- It refuses, with `NOT_READY`, any request with data the original columns can't hold, such as self-registration, school, several files, a challenge ID or publication permission. Nothing is lost, and nothing is uploaded.

**After.** New rows fill all 23 columns. Old rows keep their original cells.

## Running the migration (each step needs approval)

Do this in the Apps Script editor of the **TEST** project first, and only later in production.

1. **Back up first.** In Drive, use File → Make a copy of each spreadsheet. This also makes the migration fully reversible.
2. Run `previewMigrationV1()`. It changes nothing; it logs one line per sheet, for example:
   ```
   OK    Membership spreadsheet (tab Members): will add 8 header cells in Members!P1:W1: School, Interests, …
   OK    Ideas spreadsheet (tab Ideas): will add 10 header cells in Ideas!N1:W1: Member ID, …
   ```
3. If both lines say `OK`, run `migrateTinkerGramV1()`. It writes only those header cells.
4. Run `checkTinkerGram()`. Both sheets should now report `headers correct` and `private`.

**What the migration reads:** only row 1 (`A1:Z1`). It never reads or changes a student record.

**Safety checks built in:**
- If row 1 has been edited by hand and isn't exactly the original columns, the migration stops for that sheet and writes nothing (`STOPPED …`).
- Running it a second time changes nothing.

**Undo:** delete the added header cells, or restore the copy from step 1.

**Do not run `setupTinkerGram()` on production again.** It isn't needed for V1. It wouldn't overwrite existing headers, but there is no reason to run it.
