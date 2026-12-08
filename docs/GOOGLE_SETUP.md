# Google Sheets and Drive setup (existing YoungMinds Google account)

TinkerGram stores its records and uploaded files in the **existing YoungMinds Google account**. No new Gmail account,
no Google Workspace and no billing account are needed: the Google Sheets API and Google Drive API are free to use at
TinkerGram's volume.

The account owner authorises TinkerGram **once**, on Google's own consent screen. Google returns a *refresh token*,
which is stored in a private file on the server. From then on the Next.js backend uses it to act on the account's
behalf.

**Website visitors never sign in to Google** and never see any Google credential. Browsers only talk to
`/api/membership` and `/api/ideas`, which accept submissions and return a reference number. No endpoint returns
records or files.

## What gets created

```
My Drive (YoungMinds account)
└── TinkerGram Community/                        private folder
    ├── TinkerGram – Membership Registrations    spreadsheet, tab "Members"
    ├── TinkerGram – Silly Idea Submissions      spreadsheet, tab "Silly Idea Submissions"
    └── Silly Idea Submissions/                  idea attachments (subfolders "2026", "2027", … added automatically)
```

Nothing is ever shared by TinkerGram. Every item is private to the YoungMinds account. You can still share the
spreadsheets yourself with named team members in Google Drive. Never choose "Anyone with the link".

## Permissions TinkerGram asks for

| Scope | Default? | What it allows | Google classification |
| --- | --- | --- | --- |
| `https://www.googleapis.com/auth/drive.file` | **Yes, the only one** | Create files and folders, and see or change **only the files TinkerGram created itself**. It cannot list, open or change anything else in the YoungMinds Drive or any other spreadsheet. The Sheets API also accepts this scope for spreadsheets TinkerGram created. | Non-sensitive: no Google verification needed |
| `https://www.googleapis.com/auth/spreadsheets` | Only if you approve reusing existing spreadsheets (see [Optional](#optional-reuse-spreadsheets-that-already-exist)) | Read and write **all** Google Sheets in the account | Sensitive |

TinkerGram never asks for full Drive access, Gmail, Contacts or anything else.

---

## Step 1: Google Cloud project (once)

1. Go to <https://console.cloud.google.com/>, signed in as the **YoungMinds Google account**.
2. Accept the Google Cloud terms if asked. You do **not** need to add a billing account or start a free trial.
3. Project picker (top bar) → **New project** → name `tinkergram` → **Create**, then select it.

## Step 2: Enable the two APIs

**APIs & Services → Library**, then enable both:

- **Google Sheets API**
- **Google Drive API**

## Step 3: OAuth consent screen ("Google Auth Platform")

Open **APIs & Services → OAuth consent screen**. Google may call this section **Google Auth Platform**. If it says
"not configured yet", click **Get started**.

1. **Branding / App information**
   - App name: `TinkerGram`
   - User support email: the YoungMinds address
   - **Do not upload a logo.** A logo triggers Google's brand verification, which is not needed here.
   - Developer contact email: the YoungMinds address
2. **Audience**
   - User type: **External**. Internal is only offered to Workspace organisations; External is correct for a
     personal Google account.
3. **Data access**
   - **Add or remove scopes** → tick only `.../auth/drive.file` ("See, edit, create and delete only the specific
     Google Drive files you use with this app"). If it is not listed, paste
     `https://www.googleapis.com/auth/drive.file` into "Manually add scopes".
   - **Save**.
4. **Audience → Publishing status → Publish app → Confirm** (status becomes **In production**).
   - **This matters.** While an External app is in **Testing**, Google expires its refresh tokens after **7 days**
     and the website would stop saving submissions.
   - With only the non-sensitive `drive.file` scope, publishing needs no Google review. You do not need a privacy
     policy URL, a logo or a domain for this.
   - Publishing does not make anything public. It only means the consent screen may be shown to accounts other than
     test users. Nobody but you will ever be sent to it.

## Step 4: Create the OAuth client

**APIs & Services → Credentials → Create credentials → OAuth client ID** (or **Clients → Create client**):

- Application type: **Desktop app** (not "Web application")
- Name: `TinkerGram server`
- **Create** → **Download JSON**. The file is named like `client_secret_….apps.googleusercontent.com.json`.

The Desktop app type is deliberate. The one-time authorisation receives Google's answer on
`http://127.0.0.1:<port>` on the machine you run it on, so the live website never needs a callback page. The
TinkerGram script refuses a "Web application" client file.

The client secret is a credential: keep the JSON file private, never commit it and never email it. You can delete it
once Step 5 is done, because its values are copied into the credentials file.

## Step 5: Authorise the YoungMinds account (once)

This runs a small helper on a computer you control:

1. It prints a Google link.
2. You open the link, sign in as the YoungMinds account and click **Allow**.
3. It saves the credentials file.

Your password is typed only into Google's page; the script never sees it.

**Option A: on the server through an SSH tunnel (recommended; the token never leaves the server).**

On your PC, open a tunnel and keep it open:

```bash
ssh -L 8765:127.0.0.1:8765 <you>@<droplet-ip>
```

In that SSH session, on the server, from the app directory:

```bash
sudo install -d -o root -g tinkergram -m 750 /etc/tinkergram
# Copy the client JSON up first (scp), then:
sudo -u tinkergram npm run google:authorize -- \
  --client-file ~/client_secret.json \
  --out /tmp/google-oauth.json \
  --port 8765 \
  --login-hint <youngminds address>
sudo install -o root -g tinkergram -m 640 /tmp/google-oauth.json /etc/tinkergram/google-oauth.json
sudo rm /tmp/google-oauth.json ~/client_secret.json
```

Open the printed link in your PC's browser. When Google redirects to `http://127.0.0.1:8765/…`, the tunnel carries
the answer to the server.

**Option B: on your own PC, then copy the file to the server.**

```bash
npm run google:authorize -- --client-file client_secret.json --out google-oauth.json
scp google-oauth.json <you>@<droplet-ip>:/tmp/
# on the server:
sudo install -o root -g tinkergram -m 640 /tmp/google-oauth.json /etc/tinkergram/google-oauth.json
sudo rm /tmp/google-oauth.json
```

Then delete `google-oauth.json` and `client_secret.json` from your PC.

**What the helper does and checks:**

- Requests offline access (so Google issues a refresh token) with PKCE and a random `state`.
- Stops if a permission box was left unticked, or if no refresh token was returned.
- Prints which Google account was authorised, so a wrong sign-in is caught at once.
- Writes the file with owner-only permissions. It never prints the token.

**On the consent screen you will see** "TinkerGram wants access to your Google Account": "See, edit, create and
delete only the specific Google Drive files you use with this app". That is the `drive.file` scope and nothing more.

## Step 6: Point the app at the credentials and create the storage

In `/etc/tinkergram/tinkergram.env`:

```bash
STORAGE_DRIVER=google
GOOGLE_AUTH_MODE=oauth
GOOGLE_OAUTH_CREDENTIALS_FILE=/etc/tinkergram/google-oauth.json
```

Then create the folder and spreadsheets in the YoungMinds Drive:

```bash
sudo -u tinkergram bash -c 'set -a; . /etc/tinkergram/tinkergram.env; set +a; npm run google:setup'
```

`google:setup`:

- creates the folder `TinkerGram Community`, the two spreadsheets (with header rows) and the `Silly Idea Submissions`
  uploads folder;
- confirms that none of them is shared by link;
- prints three lines to add to `tinkergram.env`:

```bash
MEMBERSHIP_SPREADSHEET_ID=…
IDEAS_SPREADSHEET_ID=…
IDEAS_DRIVE_FOLDER_ID=…
```

These IDs are not secrets: without the YoungMinds account nobody can open them.

It is safe to run again. Items TinkerGram created are found again rather than duplicated. Do not rename or move
them before the IDs are in `tinkergram.env`: a re-run looks them up by name in `My Drive / TinkerGram Community`.

## Step 7: Check

```bash
sudo -u tinkergram bash -c 'set -a; . /etc/tinkergram/tinkergram.env; set +a; npm run google:check'
```

The check confirms:

- the authorised account;
- the header rows;
- that the sheets are readable;
- that the uploads folder is not shared by link;
- that this year's subfolder exists;
- any orphaned uploads.

To also run the live end-to-end test against Google: make **test copies** first (run `google:setup` with a separate
credentials file, or point the IDs at test spreadsheets), then run `GOOGLE_LIVE_TEST=1 npm run test:google`. See
TESTING.md.

---

## Optional: reuse spreadsheets that already exist

Only do this if you decide TinkerGram should write into a spreadsheet that already exists in the YoungMinds account
(for example an existing membership sheet). `drive.file` cannot open spreadsheets TinkerGram did not create, so this
needs the broader `spreadsheets` scope.

That scope lets the server read and write **every** spreadsheet in the account. If the server were ever compromised,
all of the account's spreadsheets would be exposed, not just TinkerGram's. The default (new spreadsheets) avoids this.

If you approve it:

1. Step 3, Data access: also add `https://www.googleapis.com/auth/spreadsheets`.
2. Because this scope is *sensitive* and the app is unverified, the consent screen shows **"Google hasn't verified
   this app"**. Since you are the developer and the only user, click **Advanced → Go to TinkerGram (unsafe)**.
   Unverified apps are limited to 100 users, which does not matter here. Keep the app **In production**: in Testing
   the token still expires after 7 days.
3. Step 5: add `--allow-existing-spreadsheets` to `npm run google:authorize`.
4. Step 6: put the existing spreadsheet's ID (from its URL, `…/spreadsheets/d/<ID>/edit`) in
   `MEMBERSHIP_SPREADSHEET_ID` (and/or `IDEAS_SPREADSHEET_ID`) **before** running `google:setup`. Setup then uses that
   spreadsheet as it is, needs a tab with the configured name (`MEMBERSHIP_SHEET_NAME`, default `Members`), writes the
   header row if the tab is empty, and warns if row 1 differs from TinkerGram's columns.
5. Check that spreadsheet's **Share** settings yourself. TinkerGram cannot read the sharing of files it did not
   create, so `google:setup` reminds you rather than checking it.

The uploads folder is always created by TinkerGram. An existing Drive folder cannot be reused under `drive.file`.

## Managing the authorisation

- **See or revoke access:** <https://myaccount.google.com/connections> → TinkerGram → *Delete all connections*.
  The website then fails safely: visitors see "nothing has been submitted, please try again" and nothing is stored.
- **Re-authorise** after a revocation, or when `google:check` / the logs say *"refresh token was revoked or expired"*:
  repeat Step 5 and replace `/etc/tinkergram/google-oauth.json`, then `pm2 reload tinkergram`. The spreadsheet and
  folder IDs stay the same.
- **Other causes of an expired token:**
  - the consent screen was left in Testing (7 days);
  - the token was not used for 6 months;
  - more than 100 tokens were issued for this client in the account (only the newest 100 work, so don't run
    `google:authorize` in a loop).
- **If the credentials file leaks:**
  - revoke access at the link above;
  - in Cloud Console → Credentials → the OAuth client, **reset the client secret** (or delete the client and create a
    new one);
  - re-authorise.
- **Changing the Google password does not break the token** (TinkerGram uses no Gmail scopes). Revoking it does.

## Where the credentials live

| Item | Location | Permissions |
| --- | --- | --- |
| Credentials file (client ID, client secret, refresh token) | `/etc/tinkergram/google-oauth.json` on the server, outside the app folder | `root:tinkergram`, mode `640` |
| Environment file (IDs, path to the credentials file) | `/etc/tinkergram/tinkergram.env` | `root:tinkergram`, mode `640` |
| Client JSON downloaded from Google Cloud | Deleted after Step 5 | n/a |

The credentials are read only by server code in `src/server/google/`, which client components never import. The
production build is checked to contain no Google endpoint, credential name or key material in the browser bundles.
The inline variables `GOOGLE_OAUTH_CLIENT_ID` / `_SECRET` / `_REFRESH_TOKEN` still work, but the file is preferred:
it keeps the token out of the process environment.

*Service account mode* (`GOOGLE_AUTH_MODE=service_account`) is still supported in the code but does not fit
TinkerGram. Service accounts have no Drive storage of their own, so uploads would need a Workspace Shared Drive.

---

## Sheet columns

Rows are appended in this order. `google:setup` / `google:check` write these headers into empty tabs and warn if
existing headers differ.

**Members:** Membership Reference · Registration Date · Student Name · Age · Parent/Guardian Name ·
Parent/Guardian Email · Phone · City · State · Parent Expectations · Consent Status · Consent Policy Version ·
Consent Timestamp · Guardian Verification · Submission Key

**Silly Idea Submissions:** Submission ID · Submission Date · Student Name · Age · Parent Email · Idea Title ·
Idea Description · Original Filename · Google Drive File ID · File Type · File Size · Consent Status · Submission Key

- Values are written with `valueInputOption=RAW`: text is stored exactly as typed and never evaluated as a formula.
- `Submission Key` is a random ID the browser creates for each form. Double submissions and retries then return the
  original reference instead of adding a second row. You can hide the column in the sheet.
- The Drive **file ID** is stored, never a shareable link. To open a file, search Drive for the ID or the submission
  reference. Files are named like `SI-2026-00001 - original-name.png`.
- `Guardian Verification` starts as `Pending`. After calling the family, the team updates it (for example
  `Verified - phone call - 2026-12-10 - initials`) and changes `Consent Status` to match.

## Reference numbers

- Membership: `TG000001`, `TG000002`, …: one higher than the highest reference in the sheet.
- Ideas: `SI-2026-00001`, …: numbered per year.

Numbers are allocated inside a lock in the single app process (PM2 runs one instance). Do not run more than one
instance against the same sheets, and do not reuse a number by editing the sheet.

## Failure handling

| Situation | What happens |
| --- | --- |
| Google unreachable or token revoked (before anything is saved) | Family sees "nothing has been submitted, please try again"; nothing stored. The server log says why. |
| Drive upload fails | "We couldn't upload your file … hasn't been submitted"; no row is written. Uploads are never retried automatically, because a retry could create a second copy. |
| Upload succeeds, Sheets append fails | The sheet is re-read. If the row did land, the submission succeeds. Otherwise the uploaded file is deleted and the family is asked to retry. |
| …and the file cannot be deleted either | The file ID and reference are logged and written to `LOCAL_DATA_DIR/orphaned-uploads.jsonl`. `npm run google:check` lists them for manual deletion. |
| Uploads folder found to be shared by link | The new file is deleted immediately and the submission is refused until the sharing is fixed. |

Success is shown only after every required storage step has completed.
