# Membership emails and members-only entries (`v1-2026-12-18-membership-email`)

Branch `backend/membership-email`, built on `backend/optional-email` (optional guardian email), which is built
on the exact live code (`backup/live-apps-script-2026-12-17`). **Not deployed.** Test in the TEST project first;
production only on the agreed date and with approval.

## What changes

| Area | Change | Default |
|---|---|---|
| `Mail.js` (new) | Welcome email after a membership is stored, only when an email was given | On |
| `Mail.js` | Team notification for each new member | **Off** until `TEAM_NOTIFY_EMAIL` is set |
| `Submissions.js` `registerMember` | Calls `sendMembershipEmails_` after the row is stored (also when an append error landed anyway). Replays return earlier, so they never email | — |
| `Submissions.js` `submitIdea` | `REQUIRE_MEMBERSHIP = "true"` refuses entries without a Member ID (`MEMBERSHIP_REQUIRED`). Member entries were already checked against the sheet (V1) | **Off** |
| `appsscript.json` | Adds scope `https://www.googleapis.com/auth/script.send_mail` | — |
| `Setup.js` `checkTinkerGram` | Reports mail on/off, remaining quota, team notification, members-only | — |

Nothing changes in the sheets: no new columns, tabs or spreadsheets. Email statuses are kept in Script Properties.

## Email status (no duplicates)

One status per Member ID and email kind, in Script Properties: `MAIL_W_<MemberID>` (welcome), `MAIL_T_<MemberID>` (team).

- **Pending** is written *before* sending. If it cannot be written, nothing is sent.
- **Sent** after `MailApp.sendEmail` returns. **Failed** when the quota is used up or sending throws.
- An existing status is never sent again. A leftover **Pending** (the run stopped mid-send, so delivery is uncertain) becomes **Requires review**.
- The membership answer never depends on email. Requests are serialised by the script lock.
- `membershipEmailReport()` (run from the editor) lists Member IDs and statuses only, and turns Pending into Requires review. To resend after a Failed or Requires review, check the Sent folder first, then send by hand.
- Capacity: about 50 bytes per email status; Script Properties hold about 500 KB, so roughly 5,000 members with both emails. Before that, archive old `MAIL_*` keys (or move statuses to a tab).

## Script Properties (all optional)

| Property | Meaning |
|---|---|
| `TEAM_NOTIFY_EMAIL` | Address for team notifications. Unset or invalid = off. Content: student name, Member ID, registration date, contact phone and email. |
| `MAIL_DISABLED` | `true` = no membership emails at all. |
| `REQUIRE_MEMBERSHIP` | `true` = only members' entries. Turn on **only after** the new website is live (the current site sends anonymous entries). |

## Sender

`MailApp` sends from the account that deploys the web app (Execute as: me). The display name is "TinkerGram Community".
Gmail accounts can send about 100 emails a day; Workspace accounts about 1,500. `MailApp` cannot choose a different "from" address.

## TEST project steps

1. Paste every file from `apps-script/` (including the new `Mail.js`) and `appsscript.json` into **TinkerGram backend (TEST)**.
2. Run `checkTinkerGram()` and allow the new "Send email as you" permission.
3. Deploy a TEST web app version. Register with an email address **you own** (never a student's or guardian's), then check the inbox and `membershipEmailReport()`.
4. Register without an email: no email, status absent.
5. Optional: set `TEAM_NOTIFY_EMAIL` to your own address and register again.
6. Set `REQUIRE_MEMBERSHIP = true` and try an anonymous entry (refused) and a member entry (accepted).

## Production (only with approval, after the challenges are verified)

1. Back up the live code (as in `LIVE-BACKEND-BACKUP.md`).
2. Paste the files, run `checkTinkerGram()` and re-authorise (new scope).
3. Deploy → Manage deployments → edit the existing web-app deployment → New version. The URL stays the same.
4. Leave `REQUIRE_MEMBERSHIP` off until the new website is live, then set it.

Rollback: Manage deployments → choose the previous version. Statuses in Script Properties are harmless to leave.

## Tests

`npm test` runs `tests/apps-script-mail.test.ts` against the simulator (fictional data, `@example.test`, no real email):
valid email, no email, invalid email, duplicate request, duplicate student, quota used up, delivery failure, status
not writable, leftover Pending, append that landed, storage failure, mail disabled, HTML escaping, team notification off,
invalid and on, the report, and members-only off and on (accepted, NOT_VERIFIED). These prove the logic, not Google's delivery.

## Phone numbers from every country (`v1-2026-12-19-intl-phone`)

Added 19 December 2026 on this branch, together with the redesign's new phone field (searchable list of every
country, India first; `IntlPhoneInput` on `redesign/neo-brutalist`). **Not deployed**: same TEST-first route as above.

- `COUNTRY_CODES` (Config.js) now lists every country calling code (206, from intl-tel-input 29.5.13) instead of 11.
  The site checks the same list (`CALLING_CODES` in `src/config/membership.ts` on the redesign branch).
- Nothing else changes: India keeps the 10-digit mobile rule (6–9 first), other countries 6–15 digits in total;
  the number is stored as before, with its country code (`+4915123456789`) in the same `Phone` column; duplicate
  detection and member verification compare the same way. No new column, sheet or setting.
- Until this is deployed, the live V1 backend accepts only the 11 old codes, so the new site and this backend go
  live together (backend first).
- Tests: `4a. phone numbers from every country` in `tests/apps-script-v1.test.ts` (231/231 pass).
