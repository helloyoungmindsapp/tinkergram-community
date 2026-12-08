# Security and data protection

The site has no accounts, logins, passwords, sessions, database or admin area. It accepts two kinds of submission
and writes them to Google storage that only the team can open.

## Keeping data private

- **Write-only API.** `POST /api/membership` and `POST /api/ideas` store data and return only a reference number.
  No endpoint reads records or files back (tests assert there is no `GET` handler).
- **Separate storage.** Membership records, idea records and idea files live in three separate places (two
  spreadsheets/tabs and one Drive folder). The app refuses to start if both record types point at the same tab.
- **Google credentials stay on the server.** The YoungMinds account is authorised once on Google's consent screen;
  the OAuth client secret and refresh token are kept in `/etc/tinkergram/google-oauth.json` (mode 640, outside the
  app folder) and are never printed or logged. Google calls are made only by server code (`src/server/google/`).
  Visitors never sign in to Google. The production build was checked: no Google endpoint, credential name or key
  material appears in the browser bundles.
- **Least privilege.** The only scope requested is `drive.file`: TinkerGram can see and change only the files and
  folders it created itself, never the rest of the YoungMinds Drive or other spreadsheets. The broader
  `spreadsheets` scope is requested only if the owner explicitly opts in to reusing an existing spreadsheet
  (`--allow-existing-spreadsheets`). A revoked or expired token makes submissions fail safely (nothing stored).
- **Private files.** Uploads go into the configured folder and inherit only its team-only sharing. The code never
  creates a permission or a share link, stores the Drive **file ID** (not a URL), and sets
  `copyRequiresWriterPermission`. After each upload the file's permissions are read; if it is reachable by
  "anyone with the link" (e.g. the folder was shared by mistake) the file is deleted and the submission refused.
  `npm run google:check` also checks the folder.
- **Team access** is controlled in Google: everything is private to the YoungMinds account; share the spreadsheets
  only with named team members, never "Anyone with the link" (see GOOGLE_SETUP.md).
- **No tracking.** No analytics, advertising or third-party scripts; fonts are self-hosted. API responses are
  `Cache-Control: no-store`. Logs contain reference numbers and error reasons, never names, emails or idea text.

## Abuse and input handling

- **Cross-site requests**: both endpoints require the browser's `Origin` (or `Sec-Fetch-Site: same-origin`) to match
  `APP_URL` → other websites cannot submit forms on a visitor's behalf.
- **Validation** (server side, Zod): names (letters only), age 6–19, email, Indian mobile format / international
  numbers, state list, length limits; control characters stripped from free text. Request bodies: 16 KB for
  membership; 10 MB + 256 KB for ideas (checked from `Content-Length` before reading; Nginx caps at 11 MB).
- **Uploads** are checked by their actual bytes: JPEG, PNG, WEBP or PDF signatures must match the extension
  (renamed executables and mismatched files are refused); one file; 1 byte–10 MB; PDFs containing JavaScript,
  launch actions or embedded files are refused (best effort, not an antivirus scan). File names are stripped of paths
  and unsafe characters.
- **Spam**: hidden honeypot field + minimum 3 s time-to-fill; rate limits of 10 registrations and 10 ideas per hour per
  IP and 300 idea uploads per hour overall; Nginx adds a per-IP request limit on both endpoints.
- **Spreadsheet safety**: rows are written with `RAW` input, so text such as `=HYPERLINK(...)` is stored as text and never
  evaluated. If a sheet is downloaded as CSV and opened in Excel, open it via *Data → From Text* to keep it as text.
- **Duplicates**: a per-form idempotency key returns the original reference on double clicks and retries; the same
  student + guardian email (membership) or the same title + email (ideas) is refused with a friendly message.
- Security headers: `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`,
  `Cross-Origin-Opener-Policy`, HSTS (Nginx); no `X-Powered-By`.

## Children's data and consent

TinkerGram serves children, so India's DPDP Act, 2023 and Rules require verifiable consent of a parent or lawful
guardian, and prohibit tracking, behavioural monitoring and targeted advertising directed at children.

What the site does:

- Membership is registered by a parent/guardian who declares guardianship and accepts the policies; the policy version
  and timestamp are recorded.
- Ideas require a box confirming the parent/guardian has agreed, and collect a parent email so the team can reach them.
- **A ticked checkbox is recorded only as a declaration**: `Consent Status = "Declared online - guardian verification
  pending"` and `Guardian Verification = "Pending"`. The success message tells families the team will contact them.
  The team must confirm the guardian (and, for ideas, the guardian's agreement) before relying on the consent or
  publishing anything, and record how and when in the sheet.

What it does **not** claim: legal compliance. The verification procedure, retention periods, data processing terms
with Google, cross-border storage, grievance officer and erasure process must be settled with legal counsel. The
Privacy Policy and Terms are marked as drafts.

## Operational

- Secrets only in `/etc/tinkergram/` (mode 640). If the credentials file is ever exposed: revoke TinkerGram at
  https://myaccount.google.com/connections, reset the OAuth client secret in Cloud Console, and re-authorise.
- Keep 2-step verification on for the YoungMinds Google account: it now holds the community's records.
- The app runs as one PM2 process bound to 127.0.0.1 behind Nginx. Reference numbers depend on that single process.
- Recommended: review Drive activity on the `TinkerGram Community` folder from time to time, and uptime
  monitoring on `/api/health`.
