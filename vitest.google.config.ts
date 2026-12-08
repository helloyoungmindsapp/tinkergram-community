import path from "node:path";
import { defineConfig } from "vitest/config";

/**
 * LIVE Google integration test (`npm run test:google`). Talks to the real Google Sheets and
 * Drive APIs using the credentials in .env — point it at TEST spreadsheets and a TEST folder.
 */
export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: {
    include: ["tests/google-live.test.ts"],
    testTimeout: 60_000,
  },
});
