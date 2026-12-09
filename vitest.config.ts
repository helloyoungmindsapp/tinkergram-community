import path from "node:path";
import { defineConfig } from "vitest/config";

/**
 * All tests are offline. The backend tests run the real apps-script/*.js code in a SIMULATED Apps
 * Script runtime (tools/apps-script-sim.ts); they do not reach Google. Real Google Sheets/Drive are
 * tested by hand after deploying the Apps Script project (docs/GOOGLE_APPS_SCRIPT.md).
 */
export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  esbuild: { jsx: "automatic" },
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
    setupFiles: ["tests/setup.ts"],
    testTimeout: 20_000,
    env: {
      NODE_ENV: "test",
      NEXT_PUBLIC_APPS_SCRIPT_URL: "https://script.google.com/macros/s/TEST-DEPLOYMENT/exec",
    },
  },
});
