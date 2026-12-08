# Environment variables

Validated at startup by `src/server/env.ts`; the app refuses to start with an invalid configuration. In production the
file is `/etc/tinkergram/tinkergram.env` (owner `root`, group `tinkergram`, mode `640`). Never commit real values.

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `DATABASE_URL` | yes | — | PostgreSQL URL for the least-privilege `tinkergram_app` role. Plain `postgresql://user:pass@host:5432/db` (no `?schema=`; `pg_dump` uses the same URL). |
| `APP_URL` | yes (prod) | `http://localhost:3000` | Canonical origin, used in email links and the CSRF origin check. Must be `https://tinkergram.org` in production. |
| `EMAIL_TRANSPORT` | yes (prod) | `console` | `smtp` (production) · `file` (dev: writes to `.outbox/`) · `console` (dev) · `memory` (tests). Production refuses anything but `smtp`. |
| `EMAIL_FROM` | no | `TinkerGram Community <no-reply@tinkergram.org>` | Sender. The domain must be verified with your email provider (SPF + DKIM + DMARC). |
| `SMTP_HOST` | yes (prod) | — | SMTP server of the transactional email provider. |
| `SMTP_PORT` | no | `587` | `587` (STARTTLS, enforced) or `465` (TLS). |
| `SMTP_USER` / `SMTP_PASSWORD` | provider | — | SMTP credentials. |
| `GUARDIAN_VERIFICATION_MODE` | no | `manual_review` | `manual_review`: after email confirmation a team member verifies the guardian before activation. `email_only`: email confirmation activates — **not verifiable parental consent on its own**; use only if legal review approves. |
| `CONSENT_POLICY_VERSION` | no | `2026-12-v1` | Stored with every consent. Bump when the Privacy Policy/Terms change materially. |
| `SESSION_TTL_DAYS` | no | `14` | Guardian session lifetime (1–90). |
| `ADMIN_SESSION_TTL_HOURS` | no | `8` | Admin session lifetime (1–72). |
| `SILLY_IDEA_URL` | no | empty | "Submit a Silly Idea" destination (https only). **Build-time**: rebuild after changing. |
| `CHALLENGE_CHRISTMAS_2050_URL` | no | empty | "Christmas in 2050" card destination. Build-time. |
| `CHALLENGE_2027_UPGRADE_URL` | no | empty | "The 2027 Upgrade" card destination. Build-time. |
| `CONTACT_EMAIL` | no | empty | Shown in footer, profile and privacy policy. Build-time. |
| `BACKUP_RETENTION_DAYS` | no | `14` | Used by `deploy/scripts/backup-db.sh`. |
| `NEXT_TEST_WASM_DIR` | no | — | Windows development only (see README). Never set on the server. |

`NODE_ENV`, `PORT` (3100) and `HOSTNAME` (127.0.0.1) are set by `deploy/ecosystem.config.cjs`.

## Secrets checklist

- Generate the database password with `openssl rand -base64 32`.
- SMTP credentials come from the email provider dashboard; restrict the key to sending only.
- No secret is ever exposed to the browser: nothing uses the `NEXT_PUBLIC_` prefix.
