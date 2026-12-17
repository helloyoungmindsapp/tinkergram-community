# Security and data protection

## Keeping data private

- **No secrets in the website.** The static site holds only the public Apps Script URL. The script runs as the
  YoungMinds account inside Google, so no keys, tokens or passwords exist anywhere outside Google.
- **Write-only backend.** The web app accepts the two forms and returns only a reference number or an error. It has
  no way to list, read or search records. `GET` returns only whether setup has run.
- **Least privilege.** The script's only Google permission is `drive.file`: it reaches only the files and folders it
  created itself (the TinkerGram folder, two spreadsheets, uploads) — not the rest of the YoungMinds Drive or Gmail.
- **Separate storage.** Membership records, idea records and idea files live in three separate places.
- **Private files.** Uploads inherit the team-only sharing of the `Idea uploads` folder. After each upload the script
  checks the file is not shared with "anyone"/a domain; if it is, the file is deleted and the submission refused.
- **Team access** is controlled in Google Drive sharing, by email, never by public link. Keep 2-step verification on
  for the YoungMinds account: it holds the community's records.
- **No tracking.** No analytics, advertising or third-party scripts; fonts are self-hosted. Requests to Google send
  no cookies (`credentials: "omit"`).
- **Logs** (Apps Script Executions) record error types only, never names, emails, phone numbers or file contents.
  Rate-limit counters use a SHA-256 hash of the email.

## Abuse and input handling

- **Validation twice:** in the browser (instant hints) and again in Apps Script, which is the one that counts. Tests
  check that both reject exactly the same inputs: names (letters only), age 6–19, email, Indian mobile format /
  international numbers, state from the list, text lengths, required consent boxes.
- **Uploads** (one file, max 10 MB) are checked by their actual bytes, not the name: JPEG, PNG, WEBP, PDF, DOCX. A file
  whose contents don't match its extension is refused, as are PDFs with JavaScript/launch actions/embedded files and
  Word files with macros or ActiveX. Files are stored as `<reference> - <safe name>`. There is **no antivirus scan**.
- **Spam:** hidden honeypot field + minimum 3 s time-to-fill. **Rate limits:** 5 registrations and 10 ideas per hour per
  parent email, and site-wide caps of 200 registrations and 120 ideas per hour.
- **Spreadsheet safety:** rows are written with `RAW` input, so text such as `=HYPERLINK(...)` is stored as text.
- **Duplicates:** a per-form key returns the original reference on double clicks and retries; the same student + parent
  email (membership) or the same idea title + email (ideas) is refused.
- **Concurrency:** one submission at a time (script lock), so references never repeat.
- **Failure handling:** success is returned only after the row is saved (and the file, if any, stored). If the row
  can't be saved the uploaded file is deleted; if that also fails it is listed in the `Cleanup` tab.
- **Site headers** (Cloudflare Pages, `public/_headers`): Content-Security-Policy (scripts only from the site; network
  requests only to the site and Google Apps Script), `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`,
  `Permissions-Policy`, `Cross-Origin-Opener-Policy`, HSTS.

## Known limits of this design

- Apps Script cannot see visitors' IP addresses, so there is no per-IP rate limit. A determined bot could use many
  emails up to the site-wide caps (which then also block real families for up to an hour). Before launch, consider
  **Cloudflare Turnstile** (free CAPTCHA alternative), verified inside Apps Script.
- The web app URL is public by design. Anyone can post to it, but only what passes validation is stored.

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

- If the deployment is abused or misbehaves: Apps Script → Deploy → Manage deployments → **Archive** stops it at once.
- Review the `Cleanup` tab and Drive activity on the TinkerGram folder from time to time.
- Changing `apps-script/Config.js` limits: change `src/config/*.ts` the same way (tests check they match).
