/**
 * Development/test helper: runs a real PostgreSQL server from the
 * `embedded-postgres` npm binaries, with no system installation needed.
 * Never used in production (production uses the server's own PostgreSQL).
 *
 * Binaries and data live under the OS temp folder, because Windows cannot
 * start executables from very long paths inside node_modules.
 *
 * CLI:  npx tsx scripts/local-postgres.ts start|stop [port] [name]
 */
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";

const require = createRequire(import.meta.url);

function platformPackage(): string {
  const arch = process.arch === "arm64" ? "arm64" : "x64";
  const platform = process.platform === "win32" ? "windows" : process.platform;
  return `@embedded-postgres/${platform}-${arch}`;
}

function binDir(): string {
  // The package only exports dist/index.js; its root is two levels up.
  const pkgRoot = path.resolve(path.dirname(require.resolve(platformPackage())), "..");
  const { version } = JSON.parse(readFileSync(path.join(pkgRoot, "package.json"), "utf8")) as { version: string };
  const source = path.join(pkgRoot, "native");
  const target = path.join(os.tmpdir(), "tinkergram-pg", `pg-${version}`);
  if (!existsSync(path.join(target, "bin"))) {
    mkdirSync(target, { recursive: true });
    cpSync(source, target, { recursive: true });
  }
  return path.join(target, "bin");
}

const exe = (name: string) => (process.platform === "win32" ? `${name}.exe` : name);

function run(bin: string, args: string[], detachOutput = false) {
  // The server started by pg_ctl inherits stdio; piping it would block forever.
  const r = spawnSync(path.join(binDir(), exe(bin)), args, {
    encoding: "utf8",
    stdio: detachOutput ? "ignore" : "pipe",
    timeout: 120_000,
  });
  if (r.status !== 0) throw new Error(`${bin} failed (${r.status}): ${r.stderr || r.stdout || r.error}`);
  return r.stdout;
}

export type LocalPg = { url: (db: string) => string; dataDir: string; port: number };

export function dataDirFor(name: string) {
  return path.join(os.tmpdir(), "tinkergram-pg", `data-${name}`);
}

/** Starts (initialising if needed) a local server. `fresh` wipes existing data first. */
export function startLocalPostgres(opts: { port: number; name: string; fresh?: boolean; databases: string[] }): LocalPg {
  const dataDir = dataDirFor(opts.name);
  stopLocalPostgres(opts.name);
  if (opts.fresh) rmSync(dataDir, { recursive: true, force: true });
  if (!existsSync(path.join(dataDir, "PG_VERSION"))) {
    mkdirSync(dataDir, { recursive: true });
    const pw = path.join(os.tmpdir(), `tg-pg-pw-${process.pid}`);
    writeFileSync(pw, "postgres");
    try {
      run("initdb", [`--pgdata=${dataDir}`, "--auth=password", "--username=postgres", `--pwfile=${pw}`, "--encoding=UTF8", "--locale=C"]);
    } finally {
      rmSync(pw, { force: true });
    }
  }
  run("pg_ctl", ["start", "-D", dataDir, "-w", "-l", path.join(dataDir, "server.log"), "-o", `-p ${opts.port} -c listen_addresses=127.0.0.1`], true);
  const url = (db: string) => `postgresql://postgres:postgres@127.0.0.1:${opts.port}/${db}`;
  return { url, dataDir, port: opts.port };
}

export function stopLocalPostgres(name: string) {
  const dataDir = dataDirFor(name);
  if (existsSync(path.join(dataDir, "postmaster.pid"))) {
    spawnSync(path.join(binDir(), exe("pg_ctl")), ["stop", "-D", dataDir, "-m", "fast", "-w"], { stdio: "ignore", timeout: 60_000 });
  }
}

/** Creates databases that don't exist yet, using a plain pg connection. */
export async function ensureDatabases(adminUrl: string, names: string[]) {
  const { Client } = await import("pg");
  const client = new Client({ connectionString: adminUrl });
  await client.connect();
  try {
    for (const name of names) {
      if (!/^[a-z_][a-z0-9_]*$/.test(name)) throw new Error(`bad database name ${name}`);
      const exists = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [name]);
      if (exists.rowCount === 0) await client.query(`CREATE DATABASE ${name}`);
    }
  } finally {
    await client.end();
  }
}

// CLI for local development: `npm run db:start` / `npm run db:stop`.
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const [cmd = "start", port = "54320", name = "dev"] = process.argv.slice(2);
  if (cmd === "stop") {
    stopLocalPostgres(name);
    console.log("Local PostgreSQL stopped.");
  } else {
    const pg = startLocalPostgres({ port: Number(port), name, databases: ["tinkergram_dev"] });
    ensureDatabases(pg.url("postgres"), ["tinkergram_dev"]).then(() => {
      console.log(`Local PostgreSQL running. DATABASE_URL=${pg.url("tinkergram_dev")}`);
    });
  }
}
