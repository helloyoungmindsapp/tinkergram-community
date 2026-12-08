# Testing report

Date: 8 December 2026 · Environment: Windows 11, Node.js 26.13, PostgreSQL 18.7 (embedded binaries), Next.js 16.5.1.

## Automated tests — `npm test`

Each run starts a fresh, real PostgreSQL server, applies the production migrations, and truncates tables between
tests (the member-number sequence is deliberately not reset, as in production).

**Result: 4 files, 56 tests, all passing.** Type-check (`tsc --noEmit`) and lint (`eslint`) clean.

| Suite | Covers |
| --- | --- |
| `registration.test.ts` (26) | Record saved to PostgreSQL (guardian, student, consent with policy version + timestamp); Argon2id hash, no plain text; `TG` member IDs unique and sequential; 14 invalid inputs rejected with field errors and nothing stored (negative/decimal/out-of-range age, bad email, bad Indian mobile, unknown state, script tags in names, password mismatch/too short, missing declarations); international phone + empty concerns accepted; duplicate email creates no second account and gives an identical response; registration rate limit; email verification → `PENDING_GUARDIAN_VERIFICATION`; tokens single-use, expiring, garbage rejected; resend invalidates old link; `email_only` mode activates and records method honestly |
| `auth.test.ts` (11) | Login blocked until email confirmed; case-insensitive login; session stored only as hash; identical errors for wrong password vs unknown email; per-email lockout across IPs; logout and expiry invalidate sessions; forged tokens rejected; password reset doesn't reveal account existence, is single-use, expires, revokes all sessions, old password stops working, newer request invalidates older link |
| `admin.test.ts` (14) | No default credentials; setup links single-use; guardian session is not an admin session; deactivated admin cannot log in; guardian verification activates membership and records method/time/admin + audit log; cannot verify unconfirmed email; cannot activate without verified consent; status change audited; search by name, status, consent and date (IST) filters; SQL-ish search input treated as data; VIEWER sees masked contacts and cannot update/verify/export (403); ADMIN sees full detail and the view is audited; CSV export content + audit; CSV formula-injection neutralised |
| `http.test.ts` (5) | CSRF origin check (own origin accepted, foreign/`null`/missing rejected unless `Sec-Fetch-Site: same-origin`); JSON-only bodies; oversized bodies rejected |

## Manual end-to-end check (development server + real local PostgreSQL)

Performed in a browser against `next dev` on 8 December 2026:

| Check | Result |
| --- | --- |
| Homepage renders (header, hero, illustration, two challenge cards, footer) desktop + 375 px mobile | ✓ |
| Header "Challenges" and mobile menu scroll to `#challenges`; mobile menu opens/closes | ✓ |
| "Submit a Silly Idea" and "Explore Challenge" with no URL configured show a coming-soon message | ✓ |
| Join Community → `/register`; empty/invalid submit shows server field errors and focuses first field | ✓ |
| Valid registration → success screen; database row `TG000001`, Argon2id hash, consent `GIVEN` + policy version | ✓ |
| Confirmation email generated (file transport) with single-use link; confirming → pending guardian verification | ✓ |
| Login with wrong password → error; correct password → `/dashboard` with all required fields | ✓ |
| Signed-in guardian opening `/admin` → redirected to team sign-in | ✓ |
| `npm run admin:create` → one-time setup link → password set → admin login | ✓ |
| Admin overview counts; member search; detail page; "Mark guardian verified" → consent `VERIFIED`, membership `ACTIVE` | ✓ |
| CSV export: `text/csv`, attachment filename, correct header and row | ✓ |
| Cross-site POSTs (foreign `Origin`, or no Origin) → 403; unauthenticated admin API → 401 | ✓ |
| Signed-out or forged-cookie `/dashboard`, `/dashboard/profile`, `/admin/members` → redirect to login | ✓ |
| Login response body contains no token; cookie `HttpOnly; SameSite=Lax` | ✓ |
| Security headers present (nosniff, DENY, Referrer-Policy, Permissions-Policy; no `X-Powered-By`) | ✓ |
| Production build (`next build`) completes; homepage prerendered static | ✓ |

Bugs found and fixed during the check: admin status dropdown kept the old value after an update; country-code
dropdown squeezed the phone field on mobile; legend divider line in the registration form.

## Not tested yet

- Real email delivery through an SMTP provider (no provider configured) — only the file/memory transports were used.
- Production mode on Linux behind Nginx: `Secure`/`__Host-` cookies, HTTPS redirects, HSTS, `X-Real-IP` handling.
- Deploy, rollback and backup scripts (no server access).
- Real iPhone/Android devices and tablets (only browser viewport emulation at 375 px and desktop).
- Load/performance testing and an external accessibility audit.
