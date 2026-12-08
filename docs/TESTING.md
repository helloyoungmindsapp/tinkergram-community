# Testing report

Date: 8 December 2026 · Windows 11, Node.js 26.13, Next.js 16.5.1, Vitest 3.2.

## Three kinds of test — what each one proves

| Kind | Command | Talks to real Google? | Status |
| --- | --- | --- | --- |
| **Mocked integration tests** | `npm test` | **No.** `tests/fake-google.ts` imitates the OAuth, Sheets and Drive REST endpoints. The real client code builds every request (refresh-token and JWT token requests, A1 ranges, `RAW` input, multipart upload, folder/spreadsheet creation) and the fake checks them. | **105 passing** |
| **Live Google integration test** | `npm run test:google` | **Yes**, using the credentials in `.env` (`GOOGLE_LIVE_TEST=1`). Point it at test copies of the sheets/folder. | **Not run** — no Google credentials were available. 3 tests, skipped. |
| **Manual browser check** | dev server, `STORAGE_DRIVER=local` | No (local disk storage) | Done, see below |

So: Google Sheets recording and Drive uploads are verified **against a faithful fake**, not against Google itself.
`npm run google:authorize` and `npm run google:setup` have not been run against Google either. Running them, then
`npm run google:check` and `npm run test:google`, once the YoungMinds account is authorised is the remaining step.

## Automated tests — `npm test` (5 files, 105 tests, all passing)

Type-check (`tsc`) and lint (`eslint`) clean; production build succeeds.

| Suite | Covers |
| --- | --- |
| `membership.test.ts` (31) | Row written to the membership sheet with all 15 columns; header row written to an empty sheet (regression: first record was being read as the header) and never overwritten; consent recorded as a pending declaration, never "verified"; service-account JWT signature verified; `RAW` input (formula text stored as text); sequential `TG` references, continuing from existing rows, unique under 8 concurrent registrations; **duplicates**: same submission twice (in parallel) → one row, same reference; same student + email → 409; sibling allowed; 10 invalid-input cases store nothing; international numbers; bad submission key; honeypot; too-fast submission; rate limit; **Sheets failures**: read failure, transient retry, append failure, "saved but reply lost" → success, bad credentials |
| `ideas.test.ts` (36) | Text-only idea; records kept apart from membership; file uploaded to the year folder inside the configured folder with only its file ID in the sheet (no URLs); year folder reused; per-year `SI` IDs; **privacy**: no permissions or links created, `copyRequiresWriterPermission`, public folder → file deleted and submission refused; **file validation**: JPG/JPEG/PNG/WEBP/PDF accepted by content, .exe, GIF, PDF renamed .png, executable renamed .jpg, PDF with JavaScript, empty file refused without uploading; exactly 10 MB accepted, 10 MB + 1 byte refused; file-name sanitising; 6 invalid-field cases; honeypot and rate limit; **duplicates**: parallel identical submissions → one upload, one row; same title + email → 409; **Drive failures**: upload error → nothing recorded, uploads not retried, folder lookup failure; **Sheets failures after upload**: file deleted, or journalled when deletion also fails; "saved but reply lost" keeps the file; unreadable sheet → nothing uploaded |
| `http.test.ts` (11) | Route handlers: success response contains only the reference, `no-store`; field errors; cross-site (foreign / `null` Origin) → 403; non-JSON and oversized bodies; 503 message when Sheets is down; multipart with a file; more than one file refused; >10 MB request refused before reading (413); cross-site and non-multipart uploads refused; no `GET` handler (records cannot be read back) |
| `oauth.test.ts` (11) | **OAuth mode** (existing Google account): stored refresh token exchanged with client ID/secret; membership saved; revoked/expired token (`invalid_grant`) → safe failure with a re-authorise hint and no token or secret in the message; credentials file required. **Consent URL**: only `drive.file`, `access_type=offline`, `prompt=consent`, PKCE S256, loopback redirect; only Desktop-app client files accepted. **`google:setup`**: creates `TinkerGram Community` in My Drive with both spreadsheets (tab renamed, header rows) and the uploads folder; re-run finds the same items and duplicates nothing; no permission ever written; link-shared folder reported; existing spreadsheet it cannot open → `--allow-existing-spreadsheets` hint; approved existing spreadsheet reused as is |
| `popups.test.tsx` (16, jsdom) | **Membership popup**: opens as a labelled `aria-modal` dialog instead of navigating (link keeps `/register` fallback); focus moves to the first field; background scroll locked and page made `inert`; **Escape** closes and returns focus to the opener; close button; **Tab/Shift+Tab trapped** inside; every field and both policy links labelled; loading state (disabled "Sending registration…"); success shows "Welcome to TinkerGram!", the message, the reference, focus on the heading, "Explore Challenges" closes it; repeated submits send one request; field errors focus the first invalid field and keep input; 503 message and retry reuses the same submission key; network error. **Idea popup**: heading + supporting text; file preview, replace and remove; unsupported type and >10 MB refused in the browser; multipart submission with the file → "Your idea has landed at TinkerGram!" + reference; Drive-unavailable message |

## Manual browser check (dev server, local storage) — 8 December 2026

| Check | Result |
| --- | --- |
| Homepage unchanged (hero, illustration, challenges, footer); "Login" removed from header and mobile menu | ✓ |
| Header "Join Community" → centred white card over a dimmed page, focus in Student name | ✓ |
| Real registration submitted → "Welcome to TinkerGram!" with `TG000001`; record stored with all columns, phone in `+91…` form, consent "Declared online - guardian verification pending" | ✓ |
| "Explore Challenges" closes the popup and scrolls to This Week in TinkerGram | ✓ |
| 375 px phone: "Submit a Silly Idea" opens a **full-screen** panel (375 × 812); PNG attached shows name, size, Replace, Remove | ✓ |
| Idea submitted → "Your idea has landed at TinkerGram!" with `SI-2026-00001`; row stored with file ID; file saved under `2026/` as `SI-2026-00001 - my sketch.png` | ✓ |
| Escape closes; scroll restored; page no longer inert; focus back on the button | ✓ |
| Mobile menu "Join Community" closes the menu and opens the full-screen popup | ✓ |
| Cross-site POST → 403; `GET /api/membership`, `GET /api/ideas` → 405; `/login`, `/admin`, `/dashboard` → 404 | ✓ |
| `/register` and `/submit-idea` full-page versions load | ✓ (after fix) |
| Production build: no Google endpoints or credential names in browser bundles | ✓ |

Bugs found and fixed during this check: (1) the first record in an empty sheet landed in row 1 and was treated as the
header, hiding it from duplicate checks and numbering — the header row is now written first, with regression tests;
(2) `/register` and `/submit-idea` returned 500 (a function passed from a server to a client component);
(3) the Replace/Remove buttons' accessible names ran together ("Replacefile …"); (4) forms now use `method="post"` so a
no-JavaScript submit can never put personal data in the URL.

## Not tested

- Real Google Sheets/Drive (live test written, not run — needs credentials and test copies of the sheets/folder).
- Production mode behind Nginx/HTTPS on the Droplet; the 11 MB Nginx upload limit.
- Real phones/tablets and screen readers (only viewport emulation and jsdom accessibility queries).
- Load testing. Malware scanning of uploads (only type/signature and PDF active-content checks).
- `npm audit` reports advisories in Vitest 3 (dev-only test runner, not shipped). The fix is Vitest 5, which cannot
  run on this PC (blocked native binary); CI on Linux could adopt it.
