import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, vi } from "vitest";
import { resetEnvCache } from "@/server/env";
import { resetGoogleTokenCache } from "@/server/google/client";
import { resetGuards } from "@/server/guards";
import { setStorage } from "@/server/storage";
import { FakeGoogle } from "./fake-google";

// A throwaway service-account key: the fake token endpoint verifies the JWT signature with it.
const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const dir = mkdtempSync(path.join(tmpdir(), "tinkergram-test-"));
const keyFile = path.join(dir, "service-account.json");
writeFileSync(
  keyFile,
  JSON.stringify({ client_email: "tinkergram-test@example.iam.gserviceaccount.com", private_key: privateKey.export({ type: "pkcs8", format: "pem" }) }),
);
process.env.GOOGLE_SERVICE_ACCOUNT_KEY_FILE = keyFile;
process.env.LOCAL_DATA_DIR = path.join(dir, "data");

export let google: FakeGoogle;
export const testDataDir = process.env.LOCAL_DATA_DIR;

beforeEach(() => {
  google = new FakeGoogle(publicKey);
  vi.stubGlobal("fetch", google.fetch);
  resetEnvCache();
  resetGoogleTokenCache();
  resetGuards();
  setStorage(null);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

// DOM matchers (toHaveAttribute, toBeDisabled, …) for the jsdom UI tests.
import "@testing-library/jest-dom/vitest";
