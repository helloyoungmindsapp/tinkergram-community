/**
 * One-time authorisation of the YoungMinds Google account for TinkerGram.
 *
 *   npm run google:authorize -- --client-file <client_secret_….json> --out <credentials file>
 *       [--port 8765] [--login-hint you@example.com] [--allow-existing-spreadsheets]
 *
 * Opens Google's own consent screen (you sign in there — this script never sees your password),
 * receives the result on http://127.0.0.1:<port> (this computer only), and writes the refresh token
 * to the --out file with owner-only permissions. The token is never printed.
 */
import { randomBytes } from "node:crypto";
import { readFileSync, renameSync, writeFileSync, chmodSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { TOKEN_URL } from "../src/server/google/client";
import {
  DEFAULT_SCOPES,
  EXISTING_SPREADSHEETS_SCOPE,
  buildConsentUrl,
  parseClientSecretFile,
  pkcePair,
  type OAuthCredentials,
} from "../src/server/google/oauth";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? undefined : process.argv[i + 1];
}
const flag = (name: string) => process.argv.includes(`--${name}`);

function fail(message: string): never {
  console.error(`\n✗ ${message}\n`);
  process.exit(1);
}

async function main() {
  const clientFile = arg("client-file");
  const out = arg("out");
  if (!clientFile || !out) {
    fail("Usage: npm run google:authorize -- --client-file <client_secret.json> --out <credentials file> [--port 8765]");
  }
  const client = parseClientSecretFile(readFileSync(clientFile, "utf8"));
  const scopes = flag("allow-existing-spreadsheets") ? [...DEFAULT_SCOPES, EXISTING_SPREADSHEETS_SCOPE] : [...DEFAULT_SCOPES];
  const state = randomBytes(16).toString("hex");
  const { verifier, challenge } = pkcePair();

  const server = createServer();
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(Number(arg("port") ?? 0), "127.0.0.1", resolve);
  });
  const port = (server.address() as AddressInfo).port;
  const redirectUri = `http://127.0.0.1:${port}/oauth2callback`;
  const url = buildConsentUrl({ clientId: client.client_id, redirectUri, scopes, state, codeChallenge: challenge, loginHint: arg("login-hint") });

  console.log("\nTinkerGram — authorise the YoungMinds Google account\n");
  console.log("Permissions requested:");
  for (const s of scopes) console.log(`  • ${s}`);
  console.log("\n1. Open this link in a browser on THIS computer (or through your SSH tunnel):\n");
  console.log(`   ${url}\n`);
  console.log("2. Sign in with the YoungMinds Google account and allow access.");
  console.log("   Waiting up to 5 minutes…\n");

  const code = await new Promise<string>((resolve) => {
    const timer = setTimeout(() => fail("Timed out waiting for Google. Run the command again."), 5 * 60_000);
    server.on("request", (req, res) => {
      const u = new URL(req.url ?? "/", redirectUri);
      if (u.pathname !== "/oauth2callback") {
        res.writeHead(404).end();
        return;
      }
      const reply = (ok: boolean, text: string) => {
        res.writeHead(ok ? 200 : 400, { "Content-Type": "text/html; charset=utf-8" });
        res.end(`<!doctype html><title>TinkerGram</title><body style="font-family:sans-serif;padding:3rem;color:#3F408C"><h1>${ok ? "TinkerGram is authorised" : "Authorisation failed"}</h1><p>${text}</p></body>`);
      };
      if (u.searchParams.get("state") !== state) {
        reply(false, "The response did not match this request. Start again from the terminal.");
        return;
      }
      const error = u.searchParams.get("error");
      if (error) {
        reply(false, "Access was not granted. You can close this tab.");
        clearTimeout(timer);
        fail(`Google returned "${error}". Nothing was saved.`);
      }
      reply(true, "You can close this tab and return to the terminal.");
      clearTimeout(timer);
      resolve(u.searchParams.get("code") ?? "");
    });
  });
  server.close();

  const tokenRes = await fetch(TOKEN_URL, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      client_id: client.client_id,
      client_secret: client.client_secret,
      redirect_uri: redirectUri,
      code_verifier: verifier,
    }),
  });
  const token = (await tokenRes.json()) as { access_token?: string; refresh_token?: string; scope?: string; error?: string };
  if (!tokenRes.ok || !token.access_token) fail(`Google refused the authorisation code (${token.error ?? tokenRes.status}).`);
  if (!token.refresh_token) {
    fail("Google did not return a refresh token. Remove TinkerGram at https://myaccount.google.com/connections and run this again.");
  }
  const granted = (token.scope ?? "").split(" ");
  const missing = scopes.filter((s) => !granted.includes(s));
  if (missing.length) fail(`These permissions were not granted (a box was left unticked): ${missing.join(", ")}. Run again and allow them.`);

  // Confirm which account was authorised, so a wrong sign-in is noticed now.
  const about = await fetch("https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)", {
    headers: { Authorization: `Bearer ${token.access_token}` },
  });
  const account = about.ok ? ((await about.json()) as { user?: { emailAddress?: string } }).user?.emailAddress : undefined;

  const credentials: OAuthCredentials = {
    type: "authorized_user",
    client_id: client.client_id,
    client_secret: client.client_secret,
    refresh_token: token.refresh_token,
    scopes: granted,
    account,
    authorized_at: new Date().toISOString(),
  };
  const target = path.resolve(out);
  const tmp = `${target}.tmp-${process.pid}`;
  writeFileSync(tmp, `${JSON.stringify(credentials, null, 2)}\n`, { mode: 0o600 });
  chmodSync(tmp, 0o600);
  renameSync(tmp, target);

  console.log(`✓ Authorised${account ? ` as ${account}` : ""}.`);
  console.log(`✓ Credentials saved to ${target} (owner-only permissions; the token is not shown).`);
  console.log("\nNext: set GOOGLE_OAUTH_CREDENTIALS_FILE to that path and run `npm run google:setup`.");
  console.log("Keep this file secret. Delete any copy that is not on the server.\n");
}

main().catch((err) => fail((err as Error).message));
