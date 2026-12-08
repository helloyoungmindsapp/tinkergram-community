# TinkerGram Community

A lightweight, independent website for the TinkerGram community of school students, with two interactions:

1. **Become a Member** — a registration popup; records go to the membership Google Sheet.
2. **Submit a Silly Idea** — an idea popup with one optional file; files go to a private Google Drive folder and the
   record to a separate "TinkerGram – Silly Idea Submissions" sheet.

No logins, passwords, member accounts, dashboards, admin area or database. Independent of the YoungMinds.app website.

**Stack:** Next.js 16 (App Router, React 19, TypeScript) · Tailwind CSS 4 · Zod · Google Sheets & Drive REST APIs
(server-side) · Vitest + Testing Library · PM2 + Nginx on a DigitalOcean Droplet.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Homepage; header/hero buttons open the two popups |
| `/register`, `/submit-idea` | Full-page versions of the popups (direct links, new tabs) |
| `/privacy`, `/terms` | Draft legal pages |
| `POST /api/membership`, `POST /api/ideas` | Write-only submission endpoints |
| `GET /api/health` | Up/down check |

## Project structure

```
src/
  app/                 pages and API routes
  components/
    join/Popups.tsx    popup provider + PopupLink (opens a popup, falls back to the full page)
    ui/Modal.tsx       accessible modal (focus trap, Escape, scroll lock, full-screen on phones)
    forms/             MembershipForm, IdeaForm, FileField, shared parts
  config/              site.ts (links, logo), membership.ts, ideas.ts (file types/limits)
  lib/validation.ts    shared Zod rules (client hints + server enforcement)
  server/              server-only
    google/            OAuth client (existing YoungMinds account), Sheets table, Drive store, setup
    storage/           storage contracts, Google/local implementations, column layouts
    services/          membership.ts, ideas.ts (validation → dedupe → reference → store)
    files.ts           upload checks by file signature
    guards.ts          lock, rate limits, spam checks
scripts/               google:authorize (one-time consent), google:setup (creates folder + sheets), google:check
tests/                 mocked integration tests (fake Google), API tests, UI tests, opt-in live Google test
deploy/                Nginx, PM2, deploy/rollback scripts, read-only server inspection
docs/                  GOOGLE_SETUP, ENVIRONMENT, DEPLOYMENT, SECURITY, TESTING, STATUS
```

## Local development

Requires Node.js 22.12+.

```bash
npm install
cp .env.example .env          # STORAGE_DRIVER=local works without any Google account
npm run dev                   # http://localhost:3000
```

With `STORAGE_DRIVER=local`, submissions are written to `.local-data/` (sheets as JSON, uploads in `drive/<year>/`).
To use Google, follow [docs/GOOGLE_SETUP.md](docs/GOOGLE_SETUP.md): it uses the existing YoungMinds Google account
(no new account, no Workspace). In short: `npm run google:authorize`, `npm run google:setup`, `npm run google:check`.

> **Windows note.** Where Windows Application Control blocks unsigned native binaries, Next's native compiler cannot
> load. Use `npm run dev:win` / `npm run build:win` and add
> `NEXT_TEST_WASM_DIR=<project>/node_modules/@next/swc-wasm-nodejs` to `.env`. Not needed on Linux or the server.

## Tests

```bash
npm test              # mocked integration + API + UI tests (no network, no Google account)
npm run test:google   # LIVE Google Sheets/Drive test — needs credentials and GOOGLE_LIVE_TEST=1
npm run typecheck
npm run lint
```

See [docs/TESTING.md](docs/TESTING.md) for what each kind of test proves and the latest results.

## Configuring links

Edit `.env` (or the server env file) and rebuild:

```
CHALLENGE_CHRISTMAS_2050_URL=   # "Christmas in 2050" card
CHALLENGE_2027_UPGRADE_URL=     # "The 2027 Upgrade" card
CONTACT_EMAIL=
```

Empty or non-https values show a "coming soon" message instead of a broken link.

## Documentation

- [Google Sheets and Drive setup](docs/GOOGLE_SETUP.md)
- [Environment variables](docs/ENVIRONMENT.md)
- [Deployment to DigitalOcean](docs/DEPLOYMENT.md)
- [Security and data protection](docs/SECURITY.md)
- [Testing report](docs/TESTING.md)
- [Project status](docs/STATUS.md)
