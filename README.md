# TinkerGram Community

An open innovation and entrepreneurship community for school students — public website, guardian-led membership
registration, member dashboard and team admin area. Independent of the YoungMinds.app website: separate code,
database and deployment.

**Stack:** Next.js 16 (App Router, React 19, TypeScript) · Tailwind CSS 4 · PostgreSQL · Prisma 7 · Argon2id ·
Nodemailer (any SMTP provider) · Vitest · PM2 + Nginx on a DigitalOcean Droplet.

## What's inside

| Area | Routes |
| --- | --- |
| Public | `/` (hero + This Week in TinkerGram), `/privacy`, `/terms` |
| Membership | `/register`, `/verify-email`, `/login`, `/forgot-password`, `/reset-password` |
| Member area | `/dashboard`, `/dashboard/profile` |
| Admin area | `/admin/login`, `/admin/setup`, `/admin`, `/admin/members`, `/admin/members/[memberId]` |
| API | `/api/auth/*`, `/api/admin/*`, `/api/health` |

## Project structure

```
src/
  app/                 routes (route groups: (public), (member), admin/(auth), admin/(panel), api/)
  components/          home/, forms/, layout/, member/, admin/, ui/
  config/
    site.ts            ALL configurable links (silly idea, challenge URLs, contact, logo)
    membership.ts      ages, states/UTs, country codes, status labels, verification methods
  lib/                 validation (zod), formatting, browser API client
  server/              server-only code: env, db, crypto, email, rate limiting, sessions, http guards
    services/          business logic (registration, guardian auth, admin auth, admin members)
  generated/prisma/    generated Prisma client (not committed)
prisma/                schema.prisma + migrations
scripts/               create-admin.ts (admin provisioning), local-postgres.ts (dev/test database)
tests/                 Vitest suites — run against a real PostgreSQL
deploy/                Nginx, PM2, deploy/rollback/backup scripts, read-only server inspection
docs/                  ENVIRONMENT, DATABASE, DEPLOYMENT, SECURITY, TESTING, STATUS
```

Business rules live in `src/server/services/*` and are called by thin route handlers. Future modules (challenges,
idea submissions, portfolios, announcements) slot in the same way: a Prisma model + a service + routes.

## Local development

Requires Node.js 22.12+.

```bash
npm install
cp .env.example .env          # then edit DATABASE_URL etc.
npm run db:start              # optional: local PostgreSQL from npm binaries (no install), port 54320
npm run db:migrate            # apply migrations
npm run dev                   # http://localhost:3000
```

With `EMAIL_TRANSPORT=file`, emails (confirmation and reset links) are written to `.outbox/`.

Create a team account (prints a one-time setup link):

```bash
npm run admin:create -- --email you@youngminds.app --name "Your Name" --role SUPER_ADMIN
```

> **Windows note.** On machines where Windows Application Control blocks unsigned native binaries, Next's native
> compiler cannot load. Use `npm run dev:win` / `npm run build:win` and add
> `NEXT_TEST_WASM_DIR=<project>/node_modules/@next/swc-wasm-nodejs` to `.env`. Not needed on Linux or the server.

## Tests

```bash
npm test          # starts a throwaway PostgreSQL, applies migrations, runs all suites
npm run typecheck
npm run lint
```

See [docs/TESTING.md](docs/TESTING.md) for what is covered and the latest results.

## Configuring links

Edit `.env` (or the server env file) and rebuild — no code changes:

```
SILLY_IDEA_URL=                 # "Submit a Silly Idea" button
CHALLENGE_CHRISTMAS_2050_URL=   # "Christmas in 2050" card
CHALLENGE_2027_UPGRADE_URL=     # "The 2027 Upgrade" card
CONTACT_EMAIL=
```

Empty or non-https values show a "coming soon" message instead of a broken link.

## Documentation

- [Environment variables](docs/ENVIRONMENT.md)
- [Database schema](docs/DATABASE.md)
- [Deployment to DigitalOcean](docs/DEPLOYMENT.md)
- [Security and data protection](docs/SECURITY.md)
- [Testing report](docs/TESTING.md)
- [Project status](docs/STATUS.md)
