import path from "node:path";
import { defineConfig } from "vitest/config";

export const TEST_DB_PORT = 54329;

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: {
    include: ["tests/**/*.test.ts"],
    globalSetup: ["tests/global-setup.ts"],
    setupFiles: ["tests/setup.ts"],
    // One real PostgreSQL database is shared, so test files run one at a time.
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 120_000,
    env: {
      NODE_ENV: "test",
      DATABASE_URL: `postgresql://postgres:postgres@127.0.0.1:${TEST_DB_PORT}/tinkergram_test`,
      APP_URL: "http://localhost:3000",
      EMAIL_TRANSPORT: "memory",
      GUARDIAN_VERIFICATION_MODE: "manual_review",
      CONSENT_POLICY_VERSION: "test-v1",
    },
  },
});
