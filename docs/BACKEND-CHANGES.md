# Backend changes needed for the new forms

> **Superseded by V1 (December 2026): see `docs/BACKEND-API.md`.** V1 implements §3 (`challengeSlug`, also accepted as
> `challengeId`) and §4 (`files`, up to 3) in the backend code. It does **not** implement §1 (optional guardian email)
> or §2 (ideas identified by phone), because the confirmed V1 rules need guardian details for under-18s and identify
> ideas by Member ID. Do not set `NEXT_PUBLIC_FORM_CONTRACT=2`.

The website is ready for four form changes that the deployed Apps Script (production version 2, `apps-script-static`
branch) does not accept yet. Until the backend is updated, the live site keeps sending exactly today's requests
(**form contract 1**). After the backend update, build the site with `NEXT_PUBLIC_FORM_CONTRACT=2` (a repository
variable passed to the build step) to switch the forms over. Nothing else changes on the website.

Checked against `apps-script/Validation.js`, `Submissions.js`, `Config.js` and `Files.js` on `apps-script-static`.

## 1. Membership: optional parent/guardian email

| | Today (contract 1) | Needed (contract 2) |
|---|---|---|
| Backend rule | `validateMembership` calls `email_(raw.guardianEmail)`, which rejects an empty value: *"Please enter a valid email address."* | Accept `""` (or a missing value); still validate a non-empty one. |
| Sheet | `Parent/Guardian Email` column | Same column, left empty when not given. No new column. |

Minimum change (Validation.js): in `validateMembership`, replace the `email_` call with one that returns `""` when
`raw.guardianEmail` is empty or missing, and otherwise runs `email_` as now.

## 2. Submit an Idea: mobile number instead of email

| | Today | Needed |
|---|---|---|
| Request | `guardianEmail` (required) | `countryCode` + `phone` (required), no `guardianEmail` |
| Backend rule | `validateIdea` requires `guardianEmail` | Validate `countryCode` (in `COUNTRY_CODES`) and `phone` with the existing `normalisePhone` (same rules as membership). |
| Sheet (`Ideas` tab) | `Parent Email` column | A new `Phone` column (E.164, e.g. `+919876543210`). Keep `Parent Email` for older rows. |

Adding a column changes `IDEA_COLUMNS` in `Config.js` and needs the header written in the live spreadsheet. That is a
spreadsheet-structure change, so it was **not** made in this phase.

Phone numbers are never shown on the website.

## 3. Ideas linked to a challenge

| | Today | Needed |
|---|---|---|
| Request | No challenge field. Unknown fields are ignored and not stored. | `challengeSlug` (e.g. `christmas-in-2050`, or `""`) |
| Sheet | — | A new `Challenge` column. |

**Until then (contract 1):** the website records the challenge as the first line of the idea description,
e.g. `Challenge: Christmas in 2050 (christmas-in-2050)`. The student's own title is never changed, and the
request format is unchanged.

## 4. Christmas in 2050: three separate mission uploads

| | Today | Needed |
|---|---|---|
| Request | One optional `file: { name, base64 }` | `files: [{ name, base64 }, …]`, one per mission, in mission order |
| Backend | `checkUpload(raw.file)`, one Drive upload, one set of file columns (`MAX_UPLOAD_BYTES` 10 MB each) | Loop over `files` (at most 3): check, upload and record each. Keep the request under `MAX_BODY_CHARS` (14 MB in total, so about 10 MB of files in all after base64). |
| Sheet | `Original Filename`, `Google Drive File ID`, `File Type`, `File Size` | Either three sets of these columns, or one row per file in a new `Files` tab keyed by Submission ID. |

**Until then (contract 1):** the Christmas form asks for all three creations in **one** file (a PDF or Word
document with all three, or one image showing all three) and a short written explanation for each mission. The explanations are
stored in the idea description under `Mission 01 – …`, `Mission 02 – …` and `Mission 03 – …` headings. Uploads,
Drive permissions and the confirmation flow are unchanged.

## What contract 2 sends

```jsonc
// Idea / challenge entry
{ "type": "idea", "studentName": "…", "age": "13", "countryCode": "+91", "phone": "98765 43210",
  "challengeSlug": "christmas-in-2050", "ideaTitle": "…", "ideaDescription": "Mission 01 – …",
  "guardianConsent": true, "website": "", "fillMs": 41234, "submissionKey": "…",
  "files": [{ "name": "mission-1.png", "base64": "…" }, …] }

// Membership: same fields as today; guardianEmail may be ""
```

Code: `src/config/flags.ts`, `src/lib/backend/apps-script.ts`, `src/lib/validation.ts`, `src/lib/entry.ts`.
