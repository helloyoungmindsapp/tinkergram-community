# Architecture — TinkerGram MVP (static site + Google Apps Script)

Branch `apps-script-static` (from `simplified-google`; history preserved, `main` untouched). 9 December 2026.

## Components

| Part | Technology | Holds secrets? |
| --- | --- | --- |
| Website | Next.js 16 static export (`out/`, ~2.3 MB), served by Cloudflare Pages | No |
| Domain | tinkergram.org, registered at GoDaddy | — |
| Backend | One Google Apps Script web app, *Execute as: Me* (YoungMinds), *Access: Anyone* | No (identity is the Google account) |
| Membership database | Google Sheet "TinkerGram – Membership Registrations", tab `Members` | — |
| Idea records | Google Sheet "TinkerGram – Silly Idea Submissions", tabs `Ideas`, `Cleanup` | — |
| Idea files | Private Drive folder `TinkerGram/Idea uploads/<year>/` | — |
| Source / CI | GitHub + GitHub Actions (typecheck, lint, tests, build) | — |

No server, no database, no OAuth client, no refresh token, no login. Visitors need no Google account.

## Request flow

1. The visitor fills a popup. The browser checks the fields (same rules as the backend) and shows errors instantly.
2. The browser sends one `POST` to the `/exec` URL: JSON as `text/plain` (a "simple" request, so no CORS preflight,
   which Apps Script cannot answer). A file is sent inside the JSON as base64. No cookies are sent.
3. Apps Script (`Main.js` → `Submissions.js`), under a script lock: spam checks → validation → file checks by content
   → retry? (return the original reference) → rate limit → duplicate check → next reference → upload file to Drive →
   confirm the file is private → append the row with `RAW` input → reply `{ok:true, reference}`.
4. Success is returned **only after** the row (and file) are stored. On failure the file is removed (or listed in
   `Cleanup`) and a clear error is returned; the form keeps what was typed and can be resent safely.

## Modularity

`src/lib/backend/` is the only code that knows about Apps Script (`SubmissionBackend` interface: `submitMembership`,
`submitIdea`). The forms depend on the interface. A Supabase version would be a second implementation selected in
`index.ts` — replacing, not mirroring, the Google one (no dual storage). Column layouts and limits live in
`apps-script/Config.js` and `src/config/*`; tests fail if they drift apart.

## Decisions and trade-offs vs. the previous OAuth server version

| | Previous (Node server + OAuth) | Now (static + Apps Script) |
| --- | --- | --- |
| Hosting | DigitalOcean droplet, Nginx, PM2 | Cloudflare Pages (free), no server to patch |
| Google access | OAuth client + refresh token stored on the server | Script runs as the account; nothing to leak |
| Per-IP rate limit | Yes | **No** (Apps Script cannot see IPs) — per-email + site-wide caps instead |
| Upload transport | Multipart, streamed | **Base64 inside JSON** (10 MB file ≈ 13.4 MB request) |
| HTTP status codes | Real 4xx/5xx | Always 200; the JSON says `ok:false` + code |
| Cold start | None | First request after idle can take a few seconds |

## Limitations to verify or accept before launch (not silently reduced)

1. **Upload size through Apps Script.** Google documents a 50 MB limit for a single Blob and a 6-minute limit per
   execution; it does not document a maximum `doPost` body. The full 10 MB limit is kept, but a ~10 MB real upload must
   be tested (GOOGLE_APPS_SCRIPT.md §4). If Google refuses it, the options are: lower the limit (needs your decision)
   or switch uploads to Drive resumable upload (more complex). Large uploads on slow mobile data can take a minute;
   the browser waits up to 120 s.
2. **Concurrency.** Apps Script allows about 30 simultaneous executions per user, and the lock makes submissions run
   one at a time (each waits up to 25 s, then gets "busy, try again"). Fine for an MVP; a sudden spike could see
   "busy" messages.
3. **Bots.** No IP limits and the URL is public. Honeypot, timing, per-email and site-wide caps are in place;
   **Cloudflare Turnstile** is recommended before a public launch (free, ~1 hour of work, not built yet).
4. **Rate-limit counters** use Apps Script's cache, which is best-effort (may be cleared early).
5. **No antivirus scan** of uploads; files are checked by type/content only. Team members should not open unexpected
   files outside Google Drive's viewer.
6. **Simulated tests only so far.** Everything Google-specific is proven only against the simulation.

## Remaining tasks before Cloudflare Pages deployment (in order)

| # | Task | Who | Approval / cost |
| --- | --- | --- | --- |
| 1 | Create the Apps Script project in the YoungMinds account, paste `apps-script/`, run `setupTinkerGram`, deploy as web app (GOOGLE_APPS_SCRIPT.md §1–3) | You (I can't sign in to Google) | Free |
| 2 | Send me the `/exec` URL (it is not secret) | You | — |
| 3 | **Real Google tests**: membership, retry, duplicate, idea without file, JPG/PNG/WEBP/PDF/DOCX, ~10 MB file, refused files, formula text, real phone on mobile data (§4) | Me with the URL, you to check the Sheet/Drive | Free |
| 4 | Decide on Turnstile (recommended) — if yes, I add it before launch | You decide | Free |
| 5 | Provide challenge URLs and contact email (or launch with "coming soon") | You | — |
| 6 | Legal review of Privacy Policy and Terms drafts, guardian-verification process | You / counsel | — |
| 7 | Delete the test rows/files so references restart at 1 | You | — |
| 8 | Create a private GitHub repository and push this branch | You create; I push on request | Free |
| 9 | Create the Cloudflare Pages project, set variables, check the `*.pages.dev` site (DEPLOYMENT.md §2) | You or me with access | Free plan |
| 10 | Connect tinkergram.org: move DNS to Cloudflare or point `www` from GoDaddy (DEPLOYMENT.md §3) | You | **Needs approval** |
| 11 | Final check on tinkergram.org: both forms, headers, phone | Me | — |
