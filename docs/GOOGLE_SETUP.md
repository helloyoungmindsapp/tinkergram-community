# Google Sheets and Drive setup

TinkerGram stores everything in Google, through three separate places:

| What | Where | Env variables |
| --- | --- | --- |
| Membership records | The existing membership spreadsheet, tab `Members` | `MEMBERSHIP_SPREADSHEET_ID`, `MEMBERSHIP_SHEET_NAME` |
| Idea records | Spreadsheet **TinkerGram – Silly Idea Submissions** | `IDEAS_SPREADSHEET_ID`, `IDEAS_SHEET_NAME` |
| Idea files | Private Drive folder **TinkerGram Community / Silly Idea Submissions** (year subfolders are created automatically) | `IDEAS_DRIVE_FOLDER_ID` |

All Google calls happen on the server. Browsers only ever talk to `/api/membership` and `/api/ideas`, which are
write-only: there is no endpoint that returns records or files.

## Option A (recommended): service account + Shared Drive

Needs Google Workspace (Shared Drives). Service accounts have no storage of their own, so uploads must go to a Shared Drive.

1. **Google Cloud project** (dedicated to TinkerGram): console.cloud.google.com → new project `tinkergram-community`.
   Enable **Google Sheets API** and **Google Drive API**.
2. **Service account**: IAM & Admin → Service accounts → Create (`tinkergram-website`). No project roles needed.
   Keys → Add key → JSON. Download it **once**, copy it to the server as
   `/etc/tinkergram/google-service-account.json` (`chown root:tinkergram`, `chmod 640`), then delete the downloaded copy.
   Never commit it or email it.
3. **Shared Drive** `TinkerGram Community`, with a folder `Silly Idea Submissions` inside.
   - Members: only the team members who need access, plus the service account's email as **Content manager**
     (it needs to create year folders and delete files when cleaning up a failed submission).
   - Shared Drive settings: turn **off** "Allow people outside the organisation to access files" and
     "Allow people who aren't members to access files". Never use "Anyone with the link".
   - Copy the folder ID from its URL (`…/folders/<ID>`) into `IDEAS_DRIVE_FOLDER_ID`.
4. **Spreadsheets**: share the existing membership spreadsheet and the new **TinkerGram – Silly Idea Submissions**
   spreadsheet with the service-account email as **Editor**. Keep both restricted (no link sharing). Copy each ID
   from its URL (`…/spreadsheets/d/<ID>/edit`).
5. Set `GOOGLE_AUTH_MODE=service_account` and `GOOGLE_SERVICE_ACCOUNT_KEY_FILE=/etc/tinkergram/google-service-account.json`.

## Option B: a dedicated TinkerGram Google account (no Workspace)

1. Create a Google account used only for TinkerGram (2-step verification on, recovery details held by the organisation).
2. In that account, create the folder `TinkerGram Community / Silly Idea Submissions` and the ideas spreadsheet; make
   sure the membership spreadsheet is owned by or shared (Editor) with it.
3. Google Cloud project → OAuth consent screen (internal/testing, only this account as test user) → OAuth client ID
   (type "Desktop app"). Obtain a refresh token for the scopes
   `https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/drive` (e.g. with the OAuth 2.0
   Playground using your own client ID), signed in as the TinkerGram account.
4. Set `GOOGLE_AUTH_MODE=oauth` and the three `GOOGLE_OAUTH_*` variables. Note: refresh tokens for apps left in
   "testing" status expire after 7 days — publish the consent screen (internal) to avoid that.

## Check and prepare

```bash
npm run google:check
```

This writes the header rows into empty sheets, checks existing headers match, confirms the Drive folder is not
shared with "anyone with the link", creates this year's subfolder, and lists any orphaned uploads (see below).

## Sheet columns

Rows are appended in this order. If the existing membership tab already has different columns, either add a new
tab `Members` for the website, or align the headers — `google:check` warns when they differ.

**Members:** Membership Reference · Registration Date · Student Name · Age · Parent/Guardian Name ·
Parent/Guardian Email · Phone · City · State · Parent Expectations · Consent Status · Consent Policy Version ·
Consent Timestamp · Guardian Verification · Submission Key

**Silly Idea Submissions:** Submission ID · Submission Date · Student Name · Age · Parent Email · Idea Title ·
Idea Description · Original Filename · Google Drive File ID · File Type · File Size · Consent Status · Submission Key

- Values are written with `valueInputOption=RAW`: text is stored exactly as typed and never evaluated as a formula.
- `Submission Key` is a random ID created by the browser for each form; it makes double submissions and retries
  return the original reference instead of adding a second row. It can be hidden in the sheet.
- The Drive **file ID** is stored, never a shareable link. To open a file, team members search Drive for the ID or the
  submission reference (files are named `SI-2026-00001 - original-name.png`).
- `Guardian Verification` starts as `Pending`. After calling the family, the team updates it (e.g.
  `Verified - phone call - 2026-12-10 - initials`) and changes `Consent Status` accordingly.

## Reference numbers

- Membership: `TG000001`, `TG000002`, … — one higher than the highest reference in the sheet.
- Ideas: `SI-2026-00001`, … — numbered per year.

Numbers are allocated inside a lock in the single app process (PM2 runs one instance). Do not run more than one
instance against the same sheets. Do not reuse a number by editing the sheet.

## Failure handling

| Situation | What happens |
| --- | --- |
| Sheets unreachable (before anything is saved) | Family sees "nothing has been submitted, please try again"; nothing stored. |
| Drive upload fails | "We couldn't upload your file … hasn't been submitted"; no row is written. Uploads are never retried automatically (a retry could create a second copy). |
| Upload succeeds, Sheets append fails | The sheet is re-read: if the row did land, the submission succeeds. Otherwise the uploaded file is deleted and the family is asked to retry. |
| …and the file cannot be deleted either | The file ID and reference are logged and written to `LOCAL_DATA_DIR/orphaned-uploads.jsonl`; `npm run google:check` lists them for manual deletion. |
| Drive folder found to be public | The new file is deleted immediately and the submission is refused until the sharing is fixed. |

Success is shown only after every required storage step has completed.
