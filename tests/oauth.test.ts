/**
 * MOCKED tests of the OAuth (existing YoungMinds Google account) mode and of `npm run google:setup`.
 * The fake Google API stands in for Google; nothing here contacts Google.
 */
import { createHash } from "node:crypto";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { resetEnvCache } from "@/server/env";
import { googleFetch } from "@/server/google/client";
import { DEFAULT_SCOPES, EXISTING_SPREADSHEETS_SCOPE, buildConsentUrl, parseClientSecretFile, pkcePair } from "@/server/google/oauth";
import { NAMES, setupGoogleStorage } from "@/server/google/setup";
import { registerMember } from "@/server/services/membership";
import { IDEA_COLUMNS, MEMBERSHIP_COLUMNS } from "@/server/storage";
import { freshIp, validMembership } from "./helpers";
import { google } from "./setup";

const dir = mkdtempSync(path.join(tmpdir(), "tinkergram-oauth-"));
const credentialsFile = path.join(dir, "google-oauth.json");
writeFileSync(
  credentialsFile,
  JSON.stringify({ type: "authorized_user", client_id: "client-123.apps.googleusercontent.com", client_secret: "secret-abc", refresh_token: "refresh-xyz" }),
);

const saved = { ...process.env };
function oauthMode(extra: Record<string, string | undefined> = {}) {
  process.env.GOOGLE_AUTH_MODE = "oauth";
  process.env.GOOGLE_OAUTH_CREDENTIALS_FILE = credentialsFile;
  for (const [k, v] of Object.entries(extra)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  resetEnvCache();
}
afterEach(() => {
  process.env = { ...saved };
  resetEnvCache();
});

describe("OAuth mode (existing Google account)", () => {
  beforeEach(() => oauthMode());

  it("exchanges the stored refresh token for an access token", async () => {
    await googleFetch("drive", "https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)");
    const [req] = google.tokenRequests;
    expect(req.get("grant_type")).toBe("refresh_token");
    expect(req.get("client_id")).toBe("client-123.apps.googleusercontent.com");
    expect(req.get("client_secret")).toBe("secret-abc");
    expect(req.get("refresh_token")).toBe("refresh-xyz");
  });

  it("saves a membership with OAuth credentials", async () => {
    const res = await registerMember(validMembership(), { ip: freshIp(), now: new Date("2026-12-08T10:00:00Z") });
    expect(res).toEqual({ ok: true, reference: "TG000001" });
  });

  it("answers a revoked or expired refresh token with a clear, safe error", async () => {
    google.tokenError = "invalid_grant";
    const res = await registerMember(validMembership(), { ip: freshIp(), now: new Date() });
    expect(res.ok).toBe(false);
    await expect(googleFetch("drive", "https://www.googleapis.com/drive/v3/about")).rejects.toThrow(/google:authorize/);
    // The error never contains the token or the client secret.
    await googleFetch("drive", "https://www.googleapis.com/drive/v3/about").catch((err: Error) => {
      expect(err.message).not.toContain("refresh-xyz");
      expect(err.message).not.toContain("secret-abc");
    });
  });

  it("requires the credentials file (or all three inline variables)", async () => {
    oauthMode({ GOOGLE_OAUTH_CREDENTIALS_FILE: undefined });
    const { env } = await import("@/server/env");
    expect(() => env()).toThrow(/GOOGLE_OAUTH_CREDENTIALS_FILE/);
  });
});

describe("consent URL", () => {
  it("asks only for drive.file by default, offline, with PKCE and a loopback redirect", () => {
    const { verifier, challenge } = pkcePair();
    expect(createHash("sha256").update(verifier).digest("base64url")).toBe(challenge);
    const url = new URL(
      buildConsentUrl({ clientId: "c", redirectUri: "http://127.0.0.1:8765/oauth2callback", scopes: DEFAULT_SCOPES, state: "s", codeChallenge: challenge }),
    );
    expect(url.origin).toBe("https://accounts.google.com");
    const p = url.searchParams;
    expect(p.get("scope")).toBe("https://www.googleapis.com/auth/drive.file");
    expect(p.get("access_type")).toBe("offline");
    expect(p.get("prompt")).toBe("consent");
    expect(p.get("code_challenge_method")).toBe("S256");
    expect(p.get("redirect_uri")).toBe("http://127.0.0.1:8765/oauth2callback");
    expect(p.get("state")).toBe("s");
    expect(DEFAULT_SCOPES).not.toContain(EXISTING_SPREADSHEETS_SCOPE);
  });

  it("accepts only a Desktop app client file", () => {
    expect(parseClientSecretFile(JSON.stringify({ installed: { client_id: "a", client_secret: "b" } }))).toEqual({ client_id: "a", client_secret: "b" });
    expect(() => parseClientSecretFile(JSON.stringify({ web: { client_id: "a", client_secret: "b" } }))).toThrow(/Desktop app/);
    expect(() => parseClientSecretFile("{}")).toThrow(/Desktop app/);
  });
});

describe("google:setup", () => {
  beforeEach(() => oauthMode({ GOOGLE_SETUP_MODE: "1" }));
  const input = { membershipSheetName: "Members", ideasSheetName: "Silly Idea Submissions" };

  it("creates a private folder tree with both spreadsheets and their header rows", async () => {
    const result = await setupGoogleStorage(input);
    expect(result.problems).toEqual([]);

    const root = [...google.folders.values()].find((f) => f.name === NAMES.rootFolder)!;
    expect(root.parent).toBe("root");
    expect(google.folders.get(result.membershipSpreadsheetId)).toMatchObject({ name: NAMES.membershipSpreadsheet, parent: root.id });
    expect(google.folders.get(result.ideasSpreadsheetId)).toMatchObject({ name: NAMES.ideasSpreadsheet, parent: root.id });
    expect(google.folders.get(result.ideasFolderId)).toMatchObject({ name: NAMES.ideasFolder, parent: root.id });

    expect(google.rows(result.membershipSpreadsheetId, "Members")[0]).toEqual([...MEMBERSHIP_COLUMNS]);
    expect(google.rows(result.ideasSpreadsheetId, "Silly Idea Submissions")[0]).toEqual([...IDEA_COLUMNS]);
    expect(google.tabs.get(result.membershipSpreadsheetId)!.map((t) => t.title)).toEqual(["Members"]);
    // Nothing was shared: no request ever wrote a permission.
    expect(google.calls.some((c) => c.url.includes("/permissions") && c.method !== "GET")).toBe(false);
  });

  it("is safe to run again: finds the same items and duplicates nothing", async () => {
    const first = await setupGoogleStorage(input);
    const created = google.folders.size;
    const second = await setupGoogleStorage(input);
    expect(second).toMatchObject({
      membershipSpreadsheetId: first.membershipSpreadsheetId,
      ideasSpreadsheetId: first.ideasSpreadsheetId,
      ideasFolderId: first.ideasFolderId,
      problems: [],
    });
    expect(google.folders.size).toBe(created);
    expect(google.rows(first.membershipSpreadsheetId, "Members")).toHaveLength(1);
  });

  it("reports a folder shared with anyone with the link", async () => {
    const first = await setupGoogleStorage(input);
    google.permissions.set(first.ideasFolderId, [{ type: "anyone", role: "reader" }]);
    const again = await setupGoogleStorage(input);
    expect(again.problems.join("\n")).toMatch(/Uploads folder is shared with "anyone with the link"/);
  });

  it("explains how to reuse an existing spreadsheet it cannot open", async () => {
    const result = await setupGoogleStorage({ ...input, membershipSpreadsheetId: "someone-elses-sheet" });
    expect(result.problems.join("\n")).toMatch(/--allow-existing-spreadsheets/);
  });

  it("reuses an approved existing spreadsheet as it is", async () => {
    google.tabs.set("existing-members", [{ sheetId: 7, title: "Members" }]);
    const result = await setupGoogleStorage({ ...input, membershipSpreadsheetId: "existing-members" });
    expect(result.problems).toEqual([]);
    expect(result.membershipSpreadsheetId).toBe("existing-members");
    expect(google.rows("existing-members", "Members")[0]).toEqual([...MEMBERSHIP_COLUMNS]);
    expect(result.log.join("\n")).toMatch(/not shared by link/);
  });
});
