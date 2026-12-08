# Security and data protection

## Authentication

- **Passwords:** Argon2id (19 MiB, 2 iterations, parallelism 1 — OWASP minimum). Never stored or logged in plain text.
  Unknown accounts still run a dummy Argon2 verification so response time does not reveal which emails exist.
- **Sessions:** random 256-bit tokens in `HttpOnly` cookies; only the SHA-256 hash is stored. In production the cookies
  use the `__Host-` prefix (forces `Secure`, `Path=/`, no `Domain`). Guardian cookie `SameSite=Lax` (so email links
  work), admin cookie `SameSite=Strict`. Fixed lifetimes (14 days / 8 hours). Logout and password reset delete
  sessions server-side.
- **Guardian and admin accounts are separate** (tables, sessions, cookies). A guardian session can never authorise an
  admin request (covered by tests).
- **Tokens** for email verification (24 h) and password reset (30 min) are single-use, hashed at rest, consumed with an
  atomic update, and invalidated when a newer one is issued.
- **No account enumeration:** registration, password reset and resend-verification give the same answer whether or not
  the email exists. Duplicate registration emails the existing owner instead.

## Brute force and abuse

Rate limits stored in PostgreSQL (shared across processes): login 10/15 min per IP and 5/15 min per email; admin login
5/15 min per IP and per email; registration 5/hour per IP; reset/resend 3–5/hour; token endpoints 20/15 min. Nginx adds
a second layer (`limit_req`) on auth endpoints. The app trusts `X-Real-IP`, which Nginx always overwrites, and listens
only on 127.0.0.1.

## Web protections

- **CSRF:** every state-changing endpoint checks `Origin` (or `Sec-Fetch-Site: same-origin`) against `APP_URL`, on top
  of SameSite cookies. Covered by tests and verified with cross-site requests (HTTP 403).
- **XSS:** React escapes all output; no `dangerouslySetInnerHTML`; email templates escape values.
  `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, HSTS (Nginx).
- **SQL injection:** Prisma parameterised queries; the one raw query (rate limiting) uses tagged-template parameters.
- **Input validation:** all input re-validated server-side with Zod (lengths, character sets, ages 6–19, Indian mobile
  format, state list); request bodies capped at 16 KB.
- **CSV export:** admin-only, audited, formula-injection safe (cells beginning with `= + - @` are prefixed).
- **API responses** never include password hashes, tokens or internal IDs; services use explicit field selection.

## Access control (RBAC)

| Permission | SUPER_ADMIN | ADMIN | VIEWER |
| --- | :-: | :-: | :-: |
| Overview, member list | ✓ | ✓ | ✓ |
| Guardian email/phone, parent concerns | ✓ | ✓ | masked |
| Verify guardian, change status | ✓ | ✓ | — |
| CSV export | ✓ | ✓ | — |

There is no public admin sign-up and no default credentials. Admins are created by `npm run admin:create` on the
server, which prints a one-time, 48-hour setup link. Audit log entries are written for admin logins (and failures),
viewing a member record, status changes, guardian verification, exports and provisioning.

## Children's data and DPDP

TinkerGram processes data of children, so India's Digital Personal Data Protection Act, 2023 and the DPDP Rules require
**verifiable consent of a parent or lawful guardian** before processing, and prohibit tracking, behavioural monitoring
and targeted advertising directed at children.

What the platform does:

- Only a parent/guardian can register; they declare guardianship and accept the policies (version and timestamp stored).
- The membership stays **pending** until (1) the guardian confirms their email and (2) in the default `manual_review`
  mode, a team member verifies the guardian and records **how** (phone/video call, document, DigiLocker, in person),
  **when** and **by whom**. Activation without a verified consent record is blocked in code.
- No analytics, trackers, third-party scripts or advertising. Fonts are self-hosted.
- Data collected is minimal (see DATABASE.md).

What it does **not** claim:

- A checkbox plus email confirmation is not treated as verifiable parental consent; `email_only` mode exists but is
  documented as insufficient on its own.
- The manual verification process (what staff check, how identity/age of the guardian is established, e.g. via
  DigiLocker or a consent manager) must be defined with legal counsel. **This build has not had legal review and does
  not claim legal compliance.**
- Still to implement with legal input: self-service consent withdrawal and erasure, retention-period deletion jobs,
  grievance officer details, breach-notification runbook.

## Operational

- Secrets only in `/etc/tinkergram/tinkergram.env` (mode 640); nothing uses `NEXT_PUBLIC_`.
- PostgreSQL bound to localhost with a least-privilege role owning only its database.
- Daily `pg_dump` backups with 14-day retention; an off-Droplet copy is recommended (paid — needs approval, see DEPLOYMENT.md).
- Recommended next: admin two-factor authentication (TOTP), automated dependency updates, uptime monitoring.
