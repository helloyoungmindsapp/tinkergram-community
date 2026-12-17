# Google Apps Script backend — setup (YoungMinds Google account)

The two forms post to one Apps Script web app that runs **as the YoungMinds account**. Visitors need no Google account.
The code is in `apps-script/` in this repository; Google holds the copy that runs. Nothing here is secret: the script
has no keys or passwords, and access to the Sheets/Drive files comes from the account that deploys it.

Time needed: about 15 minutes. Do every step signed in as the YoungMinds account (check the avatar at top right).

## 1. Create the project

1. Open <https://script.google.com> → **New project**. Rename it `TinkerGram backend`.
2. **Project Settings** (gear) → tick **Show "appsscript.json" manifest file in editor**. Time zone: (GMT+05:30) India.
3. In the editor, replace the contents of `appsscript.json` with `apps-script/appsscript.json`.
4. Delete `Code.gs`. Add one script file per file in `apps-script/` (`+` → Script) with the same name — `Config`,
   `Validation`, `Files`, `Store`, `Submissions`, `Main`, `Setup` — and paste each file's contents. Save.

   The manifest turns on the Drive (v3) and Sheets (v4) advanced services and asks for only one permission:
   `drive.file` — the script can reach only the files it creates itself, nothing else in the account.

## 2. Create the storage (once)

1. Choose `Setup.gs`, function **setupTinkerGram**, **Run**.
2. Google asks for authorisation: review the account and the single permission ("See, edit, create and delete only the
   specific Google Drive files you use with this app") → **Allow**. If Google says the app isn't verified, it is your
   own script: **Advanced → Go to TinkerGram backend**.
3. The log lists what was created, inside one new Drive folder **TinkerGram**:
   - `TinkerGram – Membership Registrations` (tab `Members`)
   - `TinkerGram – Silly Idea Submissions` (tabs `Ideas` and `Cleanup`)
   - `Idea uploads` folder (year subfolders are created automatically)

   It ends with a check: headers in place and nothing shared publicly. Running it again changes nothing.
   `showTinkerGramLinks` prints the links later.
4. Share the TinkerGram folder only with the team members who need it, as **Viewer** or **Editor** by email. Never
   "Anyone with the link" — the backend refuses to keep uploads if the uploads folder becomes public.

## 3. Deploy the web app

1. **Deploy → New deployment** → type **Web app**.
2. Description `v1`. **Execute as: Me**. **Who has access: Anyone**. → **Deploy**.
3. Copy the **Web app URL** (`https://script.google.com/macros/s/…/exec`). This is `NEXT_PUBLIC_APPS_SCRIPT_URL`.
   It is public (it appears in the site's JavaScript) — that is expected: it accepts only the two validated forms.
4. Open the URL in a browser: it should show `{"ok":true,"service":"tinkergram","configured":true}`.

**Updating the code later:** paste the changed files, then **Deploy → Manage deployments → edit (pencil) → Version: New
version → Deploy**. The URL stays the same. (Creating a *new deployment* gives a new URL; the site would need rebuilding.)

## 4. Real tests before launch (required)

Point a local build at the real URL (`.env.local`: `NEXT_PUBLIC_APPS_SCRIPT_URL=<url>`, then `npm run build` and
`npm run preview:static`) and check, writing down the references:

| Test | Expected |
| --- | --- |
| Register a test member | Reference `TG000001`; row in `Members` with IST time and `Pending` verification |
| Submit the same form twice quickly | One row, same reference |
| Register the same student + email again | "already registered" message, no new row |
| Idea without a file | `SI-2026-00001`; row in `Ideas` |
| Idea with a JPG, a PNG, a WEBP, a PDF and a DOCX | Each file in `Idea uploads/2026`, named `<reference> - <file>`, not shared |
| Idea with a file close to 10 MB | Stored; note how long it took on a mobile connection |
| A `.gif`, a renamed `.exe`, a file over 10 MB | Refused with a clear message, nothing stored |
| Formula text such as `=1+1` in a field | Stored as text in the sheet |
| Phone (real device, mobile data) | Both forms submit; success screen shows the reference |

Afterwards delete the test rows and test files (keep the header row), so real references start again at 1.

## If something goes wrong

- **Executions** (left sidebar) lists each request with errors; the logs contain no personal data.
- `NOT_CONFIGURED`: run `setupTinkerGram` again. `STORAGE_MISCONFIGURED`: the uploads folder was shared publicly —
  remove the public link. Rows in the `Cleanup` tab list uploads that could not be removed after a failure: delete
  those files by hand.
- To cut off the backend at once: **Deploy → Manage deployments → Archive**. To revoke its Google access: Google
  Account → Security → Third-party access → TinkerGram backend → Remove.
