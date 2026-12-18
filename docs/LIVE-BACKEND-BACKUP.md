# Live backend backup (17 December 2026)

`apps-script/` on this branch is an exact copy of the code in the production Apps Script project
"TinkerGram backend", exported read-only through Google Drive on 18 December 2026. The project was last edited on
17 December 2026 at 11:34 UTC (`BACKEND_CODE_VERSION = "v1-2026-12-17-ratelimit"`).

- Compared with `v1/integration`: Validation.js, Store.js, Migrate.js, Files.js and appsscript.json are identical.
  Config.js, Main.js and Submissions.js add the gentler Member-ID rate limit (only failed matches count).
  Setup.js adds `inspectTinkerGramStorage()` and `clearTestStorageReferences()`.
- This is the project's current code. The web app serves whichever version is selected under
  Deploy → Manage deployments, so check that version there.
- To restore: paste these files into the project (or select the earlier version in Manage deployments).

Nothing else on this branch differs from `v1/integration`.
