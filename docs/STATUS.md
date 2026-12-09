# Project status — 9 December 2026 (static site + Google Apps Script)

Branch `apps-script-static`, made from `simplified-google`. `main` (full version with PostgreSQL and logins) and
`simplified-google` (Node server + OAuth) are untouched. Nothing is deployed.

## Done and verified — simulated or local only

- Homepage, logo, typography, animated icons, challenges, footer, Instagram link, responsive layouts and both popups
  unchanged in appearance.
- Static export builds (`out/`, all pages prerendered, ~2.3 MB, no secrets in the output); security headers via
  `public/_headers`; checked locally with `npm run preview:static`.
- Apps Script backend in `apps-script/`: validation, file checks (JPG/PNG/WEBP/PDF/DOCX, 10 MB), references, retries,
  duplicates, rate limits, private-folder check, failure clean-up, one-time setup and self-check.
- Website sends both forms to the Apps Script URL; in-browser validation matches the backend.
- 77 automated tests pass (60 backend tests on **simulated** Google, 17 UI tests). Typecheck and lint clean.
- Browser end-to-end against the **simulated** backend: a registration (TG000001) and an idea with a PNG
  (SI-2026-00001) submitted from the built static site under its Content-Security-Policy.
- Removed: Node API routes, OAuth server code and scripts, DigitalOcean/Nginx/PM2 deploy kit.

## Not yet verified against real Google

Nothing has run in the YoungMinds Google account yet. See ARCHITECTURE.md → "Remaining tasks" for the exact list.

## Not implemented (by design)

Login, passwords, parent/student accounts, dashboards, admin area, PostgreSQL, Supabase, portfolios, community
management, emails to families, antivirus scanning, multiple attachments.
