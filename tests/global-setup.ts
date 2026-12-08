import { execSync } from "node:child_process";
import path from "node:path";
import { ensureDatabases, startLocalPostgres, stopLocalPostgres } from "../scripts/local-postgres";

/**
 * Starts a throwaway, real PostgreSQL server for the test run and applies the
 * project's migrations to it — the same migrations used in production.
 */
const PORT = 54329;

export default async function setup() {
  const pg = startLocalPostgres({ port: PORT, name: "test", fresh: true, databases: ["tinkergram_test"] });
  await ensureDatabases(pg.url("postgres"), ["tinkergram_test"]);
  execSync("npx prisma migrate deploy", {
    cwd: path.resolve(__dirname, ".."),
    env: { ...process.env, DATABASE_URL: pg.url("tinkergram_test") },
    stdio: "pipe",
  });
  return async () => stopLocalPostgres("test");
}
