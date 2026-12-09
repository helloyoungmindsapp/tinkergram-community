# TinkerGram Community

A lightweight, independent static website for the TinkerGram community of school students, with two interactions:

1. **Become a Member** — a registration popup; records go to the membership Google Sheet.
2. **Submit a Silly Idea** — an idea popup with one optional file; files go to a private Google Drive folder and the
   record to a separate "TinkerGram – Silly Idea Submissions" sheet.

No logins, passwords, accounts, dashboards, admin area, server or database. Independent of the YoungMinds.app website.

**Stack:** Next.js 16 static export (React 19, TypeScript) · Tailwind CSS 4 · Zod · Google Apps Script web app
(running as the YoungMinds account) → Google Sheets + Drive · Cloudflare Pages · Vitest + Testing Library.

```
Browser ── static files ── Cloudflare Pages (tinkergram.org)
   └── form POST (JSON) ──▶ Apps Script web app ──▶ Sheets (Members, Ideas) + private Drive folder
```

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Homepage; header/hero buttons open the two popups |
| `/register`, `/submit-idea` | Full-page versions of the popups (direct links, new tabs) |
| `/privacy`, `/terms` | Draft legal pages |

## Project structure

```
src/
  app/                 pages (all prerendered to static HTML)
  components/          popups, accessible modal, forms, file field, icons
  config/              site.ts (links, logo), membership.ts, ideas.ts (file types/limits)
  lib/validation.ts    Zod rules used for in-browser checks
  lib/backend/         the one place that talks to the backend (types.ts, apps-script.ts, index.ts)
apps-script/           the Google Apps Script backend (pasted into script.google.com)
tools/apps-script-sim.ts  SIMULATED Apps Script runtime for tests and local development
scripts/               mock-backend.ts (simulated backend), serve-static.ts (preview out/), flatten-prefetch.mjs
public/_headers        security headers for Cloudflare Pages
tests/                 simulated backend tests, UI tests
docs/                  ARCHITECTURE, GOOGLE_APPS_SCRIPT, DEPLOYMENT, SECURITY, TESTING, STATUS
```

To move to another backend later (e.g. Supabase), write a new `SubmissionBackend` in `src/lib/backend/` and switch
`index.ts`; the forms do not change. Only one backend is used at a time.

## Local development

Requires Node.js 22.12+.

```bash
npm install
cp .env.example .env.local   # set NEXT_PUBLIC_APPS_SCRIPT_URL=http://localhost:8787
npm run dev:backend          # SIMULATED backend (nothing goes to Google)
npm run dev                  # http://localhost:3000
```

> **Windows note.** Where Windows Application Control blocks unsigned native binaries, use `npm run dev:win` /
> `npm run build:win` and set `NEXT_TEST_WASM_DIR=<project>/node_modules/@next/swc-wasm-nodejs`.

## Checks

```bash
npm run typecheck && npm run lint && npm test
npm run build && npm run preview:static   # static export in out/, served on http://localhost:4173
```

## Configuring links

Build-time variables (`.env.local` locally, Cloudflare Pages → Variables in production), then rebuild:
`NEXT_PUBLIC_APPS_SCRIPT_URL`, `CHALLENGE_CHRISTMAS_2050_URL`, `CHALLENGE_2027_UPGRADE_URL`, `CONTACT_EMAIL`.
Empty or non-https challenge links show a "coming soon" message instead of a broken link.

## Documentation

- [Architecture and launch checklist](docs/ARCHITECTURE.md)
- [Google Apps Script setup](docs/GOOGLE_APPS_SCRIPT.md)
- [Deployment to Cloudflare Pages](docs/DEPLOYMENT.md)
- [Security and data protection](docs/SECURITY.md)
- [Testing](docs/TESTING.md)
- [Project status](docs/STATUS.md)
