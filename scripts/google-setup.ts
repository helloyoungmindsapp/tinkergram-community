/**
 * Creates (or finds again) TinkerGram's private folder and spreadsheets in the authorised Google account.
 *
 *   npm run google:setup
 *
 * Run after `npm run google:authorize`. Safe to run again: nothing is duplicated, nothing is shared.
 * Prints the three IDs to put in the server's environment file. These IDs are not secrets,
 * but the files stay private: only the YoungMinds account can open them.
 */
import "dotenv/config";

// The spreadsheet/folder IDs may not exist yet, and this script only makes sense against Google.
process.env.GOOGLE_SETUP_MODE = "1";
process.env.STORAGE_DRIVER = "google";

async function main() {
  const { env } = await import("../src/server/env");
  const { accountEmail } = await import("../src/server/google/drive");
  const { setupGoogleStorage } = await import("../src/server/google/setup");

  const e = env();
  console.log(`\nTinkerGram — Google storage setup (${e.GOOGLE_AUTH_MODE})\n`);
  const account = await accountEmail();
  console.log(`Google account: ${account ?? "(unknown)"}\n`);

  const result = await setupGoogleStorage({
    membershipSpreadsheetId: e.MEMBERSHIP_SPREADSHEET_ID,
    membershipSheetName: e.MEMBERSHIP_SHEET_NAME,
    ideasSpreadsheetId: e.IDEAS_SPREADSHEET_ID,
    ideasSheetName: e.IDEAS_SHEET_NAME,
    ideasFolderId: e.IDEAS_DRIVE_FOLDER_ID,
  });

  for (const line of result.log) console.log(`  ✓ ${line}`);
  for (const line of result.problems) console.log(`  ✗ ${line}`);

  console.log("\nPut these lines in the server environment file (/etc/tinkergram/tinkergram.env):\n");
  console.log(`MEMBERSHIP_SPREADSHEET_ID=${result.membershipSpreadsheetId}`);
  console.log(`IDEAS_SPREADSHEET_ID=${result.ideasSpreadsheetId}`);
  console.log(`IDEAS_DRIVE_FOLDER_ID=${result.ideasFolderId}`);

  if (result.problems.length) {
    console.log(`\n${result.problems.length} problem(s) found. Fix them and run this again.\n`);
    process.exit(1);
  }
  console.log("\nSetup complete. Next: npm run google:check\n");
}

main().catch((err) => {
  console.error(`\nSetup failed: ${(err as Error).message}\n`);
  process.exit(1);
});
