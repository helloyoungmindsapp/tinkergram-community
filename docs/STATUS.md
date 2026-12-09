# Project status — 8 December 2026 (simplified Google version)

Branch `simplified-google`. The earlier full version (PostgreSQL, logins, dashboards, admin area) is preserved on
`main` and is not part of this branch.

## Completed and verified (automated tests and manual browser check — see TESTING.md)

- Homepage preserved; Login removed. "Join Community" / "Join the Community" open the **Become a Member** popup;
  "Submit a Silly Idea" opens the **Got a Silly Idea?** popup. Full-page versions at `/register` and `/submit-idea`.
- Accessible modal: labelled dialog, focus moved in and trapped, Escape and close button, focus returned, background
  scroll locked and page inert; full-screen panel on phones, centred card on larger screens.
- Membership form (student, guardian, location, optional expectations, two consent boxes with Privacy/Terms links),
  server-side validation, loading/error states, success screen with "Welcome to TinkerGram!", the reference and
  "Explore Challenges".
- Idea form with one optional JPG/JPEG/PNG/WEBP/PDF up to 10 MB, preview / filename, replace / remove, success screen
  "Your idea has landed at TinkerGram!" with the reference.
- Server: Google Sheets (membership, ideas) and Drive (files) clients using the existing YoungMinds Google account
  via server-side OAuth (`drive.file` scope only; refresh token in a mode-640 file on the server); one-time
  authorisation helper (`npm run google:authorize`, PKCE, loopback) and storage creation (`npm run google:setup`); sequential references (`TG000001`, `SI-2026-00001`); idempotent submissions and duplicate refusal;
  content-based file checks; rate limiting, honeypot, timing check, cross-site protection; Drive/Sheets failure
  handling with clean-up and an orphaned-upload journal; public-folder detection.
- Local disk storage for development. `npm run google:check` setup/check script. Docs updated, Privacy/Terms drafts
  updated for no accounts, Google storage and idea uploads.

## Built but not verified against the real service

- **Google Sheets and Drive**: verified only against a faithful fake of the Google APIs (105 tests, including the
  OAuth refresh-token flow and `google:setup`). `google:authorize`, `google:setup` and the live test
  (`npm run test:google`) have not been run against Google: no credentials yet.
- Deployment kit (Nginx with 11 MB upload limit, PM2, deploy/rollback scripts) — no server access yet.

## Pending from you

| Item | Needed |
| --- | --- |
| Google | In the YoungMinds account: Cloud project, Sheets + Drive APIs, consent screen (`drive.file`, published), Desktop OAuth client; then the one-time authorisation and `npm run google:setup`. **Decided (8 Dec 2026): TinkerGram creates new spreadsheets** in its own folder; only the `drive.file` scope is used (no `--allow-existing-spreadsheets`). Steps: GOOGLE_SETUP.md. |
| Logo | The original logo file is not in the project or on this computer (searched 9 Dec 2026). The header and footer show a temporary text placeholder until the file is added to `public/brand/` and set in `src/config/site.ts`. |
| DigitalOcean | Output of `deploy/scripts/inspect-server.sh` (or SSH access). Nothing deployed. |
| Domain | DNS access for tinkergram.org. |
| GitHub | Repository to push to. |
| Links | Both challenge URLs, contact email. (The silly-idea URL is no longer needed — ideas are submitted on the site.) |
| Legal | Review of Privacy Policy/Terms (drafts), guardian-confirmation procedure, retention, Google as processor and storage outside India, grievance officer. |
| Team process | Who calls families to confirm guardianship, and how it is recorded in the sheet (`Guardian Verification`, `Consent Status`). |

## Not implemented (by design in this version)

- Login, passwords, member accounts, dashboards, admin area, PostgreSQL (removed as requested).
- Emails to families (no email provider in this version; the team contacts families directly).
- Automated guardian verification; malware/antivirus scanning of uploads; multiple attachments.
