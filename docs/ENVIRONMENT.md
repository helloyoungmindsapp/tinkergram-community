# Environment variables

Validated at start-up by `src/server/env.ts`; the app refuses to run with an invalid or incomplete configuration.
Template: `.env.example`. Production file: `/etc/tinkergram/tinkergram.env` (`root:tinkergram`, mode 640).
Nothing uses the `NEXT_PUBLIC_` prefix, so no variable is ever sent to browsers.

| Variable | Default | Notes |
| --- | --- | --- |
| `APP_URL` | `http://localhost:3000` | Canonical origin. Must be `https://` in production. Used to reject cross-site form posts. |
| `CONSENT_POLICY_VERSION` | `2026-12-v2` | Recorded with every registration. Bump when the Privacy Policy/Terms change. |
| `STORAGE_DRIVER` | `local` | `google` in production (enforced). `local` = JSON files + uploads under `LOCAL_DATA_DIR`, for development. |
| `LOCAL_DATA_DIR` | `.local-data` | Development data; in production holds only the orphaned-uploads journal. Use `/var/lib/tinkergram`. |
| `GOOGLE_AUTH_MODE` | `oauth` | `oauth` = the existing YoungMinds Google account, authorised once. `service_account` needs a Workspace Shared Drive (not used). See GOOGLE_SETUP.md. |
| `GOOGLE_OAUTH_CREDENTIALS_FILE` | — | **Secret file** written by `npm run google:authorize`: `/etc/tinkergram/google-oauth.json`, `root:tinkergram`, mode 640. |
| `GOOGLE_OAUTH_CLIENT_ID` / `_SECRET` / `_REFRESH_TOKEN` | — | Inline alternative to the credentials file (all three required). |
| `GOOGLE_SERVICE_ACCOUNT_KEY_FILE` | — | Only for `service_account` mode. |
| `MEMBERSHIP_SPREADSHEET_ID`, `MEMBERSHIP_SHEET_NAME` | —, `Members` | Membership records. The IDs are printed by `npm run google:setup` and are not secret. |
| `IDEAS_SPREADSHEET_ID`, `IDEAS_SHEET_NAME` | —, `Silly Idea Submissions` | Idea records. Must differ from the membership sheet/tab (enforced). |
| `IDEAS_DRIVE_FOLDER_ID` | — | Private upload folder. |
| `GOOGLE_SETUP_MODE` | — | Set automatically by `npm run google:setup` (IDs may not exist yet). Do not set by hand. |
| `GOOGLE_RETRY_BASE_MS` | `400` | Back-off for retrying Google calls. |
| `CHALLENGE_CHRISTMAS_2050_URL`, `CHALLENGE_2027_UPGRADE_URL` | — | Build-time. `https://` only; empty shows "coming soon". |
| `CONTACT_EMAIL` | — | Build-time. Shown in the footer and Privacy Policy. |
| `GOOGLE_LIVE_TEST` | — | `1` enables `npm run test:google`. |
| `NEXT_TEST_WASM_DIR` | — | Local Windows workaround only (see README). |
