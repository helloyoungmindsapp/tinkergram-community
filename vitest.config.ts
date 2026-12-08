import path from "node:path";
import { defineConfig } from "vitest/config";

/**
 * Default test run: everything EXCEPT the live Google test.
 * Google Sheets/Drive are replaced by tests/fake-google.ts (mocked integration tests);
 * UI tests run in jsdom. Real Google: `npm run test:google` (vitest.google.config.ts).
 */
export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  esbuild: { jsx: "automatic" },
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
    exclude: ["tests/google-live.test.ts", "**/node_modules/**"],
    setupFiles: ["tests/setup.ts"],
    testTimeout: 20_000,
    env: {
      NODE_ENV: "test",
      APP_URL: "http://localhost:3000",
      STORAGE_DRIVER: "google",
      GOOGLE_AUTH_MODE: "service_account",
      MEMBERSHIP_SPREADSHEET_ID: "sheet-members",
      MEMBERSHIP_SHEET_NAME: "Members",
      IDEAS_SPREADSHEET_ID: "sheet-ideas",
      IDEAS_SHEET_NAME: "Silly Idea Submissions",
      IDEAS_DRIVE_FOLDER_ID: "folder-root",
      CONSENT_POLICY_VERSION: "test-v1",
      GOOGLE_RETRY_BASE_MS: "0",
    },
  },
});
