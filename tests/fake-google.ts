/**
 * In-memory stand-in for the Google OAuth, Sheets and Drive REST endpoints, used by the
 * MOCKED integration tests. It receives exactly the HTTP requests the real code sends, so
 * request building (ranges, RAW input, multipart uploads, Shared Drive flags) is exercised.
 * Real Google is only contacted by tests/google-live.test.ts (npm run test:google).
 */
import { createPublicKey, createVerify, type KeyObject } from "node:crypto";

type Op =
  | "token"
  | "sheets.read"
  | "sheets.append"
  | "sheets.put"
  | "sheets.meta"
  | "sheets.batchUpdate"
  | "drive.list"
  /** Creates a folder or (with the spreadsheet MIME type) an empty spreadsheet. */
  | "drive.createFolder"
  | "drive.upload"
  | "drive.delete"
  | "drive.permissions"
  | "drive.about";

type Failure = { status: number; times: number; /** Perform the operation, then fail the response. */ afterApplying?: boolean };

export type FakeFile = { id: string; name: string; mimeType: string; parents: string[]; data: Buffer; metadata: Record<string, unknown> };

export class FakeGoogle {
  sheets = new Map<string, string[][]>(); // key: `${spreadsheetId}/${tab}`
  files = new Map<string, FakeFile>();
  /** Folders and Google-native files (spreadsheets) created through the Drive API. */
  folders = new Map<string, { id: string; name: string; parent: string; mimeType?: string }>();
  /** Tabs of spreadsheets the fake knows the metadata of. */
  tabs = new Map<string, { sheetId: number; title: string }[]>();
  /** When set, the token endpoint answers 400 with this OAuth error (e.g. "invalid_grant"). */
  tokenError: string | null = null;
  accountEmail = "owner@example.com";
  /** Permissions per file/folder id; files inherit their parents' entries. */
  permissions = new Map<string, { type: string; role: string }[]>();
  calls: { op: Op; url: string; method: string }[] = [];
  tokenRequests: URLSearchParams[] = [];
  private failures = new Map<Op, Failure>();
  private nextId = 1;

  constructor(private readonly publicKey?: KeyObject | string) {}

  fail(op: Op, status: number, opts: { times?: number; afterApplying?: boolean } = {}) {
    this.failures.set(op, { status, times: opts.times ?? Infinity, afterApplying: opts.afterApplying });
  }

  rows(spreadsheetId: string, tab: string) {
    return this.sheets.get(`${spreadsheetId}/${tab}`) ?? [];
  }

  count(op: Op) {
    return this.calls.filter((c) => c.op === op).length;
  }

  private takeFailure(op: Op): Failure | null {
    const f = this.failures.get(op);
    if (!f || f.times <= 0) return null;
    f.times--;
    return f;
  }

  private effectivePermissions(id: string): { type: string; role: string }[] {
    const own = this.permissions.get(id) ?? [];
    const parent = this.files.get(id)?.parents[0] ?? this.folders.get(id)?.parent;
    return parent ? [...own, ...this.effectivePermissions(parent)] : own;
  }

  fetch = async (input: string | URL | Request, init: RequestInit = {}): Promise<Response> => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
    const method = (init.method ?? "GET").toUpperCase();
    const op = this.classify(url, method);
    this.calls.push({ op, url: url.href, method });

    const failure = this.takeFailure(op);
    if (failure && !failure.afterApplying) return json({ error: { code: failure.status } }, failure.status);
    if (op !== "token") {
      const auth = new Headers(init.headers).get("authorization");
      if (auth !== "Bearer fake-access-token") return json({ error: { code: 401 } }, 401);
    }
    const response = await this.handle(op, url, init);
    if (failure?.afterApplying) return json({ error: { code: failure.status } }, failure.status);
    return response;
  };

  private classify(url: URL, method: string): Op {
    if (url.hostname === "oauth2.googleapis.com") return "token";
    if (url.hostname === "sheets.googleapis.com") {
      if (url.pathname.endsWith(":batchUpdate")) return "sheets.batchUpdate";
      if (!url.pathname.includes("/values/")) return "sheets.meta";
      if (url.pathname.endsWith(":append")) return "sheets.append";
      return method === "PUT" ? "sheets.put" : "sheets.read";
    }
    if (url.pathname === "/drive/v3/about") return "drive.about";
    if (url.pathname.startsWith("/upload/")) return "drive.upload";
    if (url.pathname.endsWith("/permissions")) return "drive.permissions";
    if (method === "DELETE") return "drive.delete";
    if (method === "POST") return "drive.createFolder";
    return "drive.list";
  }

  private async handle(op: Op, url: URL, init: RequestInit): Promise<Response> {
    switch (op) {
      case "token": {
        const body = new URLSearchParams(String(init.body));
        this.tokenRequests.push(body);
        if (this.tokenError) return json({ error: this.tokenError }, 400);
        if (body.get("grant_type") === "urn:ietf:params:oauth:grant-type:jwt-bearer" && this.publicKey) {
          const [h, c, s] = (body.get("assertion") ?? "").split(".");
          const valid = createVerify("RSA-SHA256").update(`${h}.${c}`).verify(typeof this.publicKey === "string" ? createPublicKey(this.publicKey) : this.publicKey, Buffer.from(s, "base64url"));
          if (!valid) return json({ error: "invalid_grant" }, 400);
        }
        return json({ access_token: "fake-access-token", expires_in: 3600 });
      }
      case "sheets.read":
      case "sheets.append":
      case "sheets.put": {
        // /v4/spreadsheets/{id}/values/{range}[:append]
        const parts = url.pathname.split("/");
        const id = decodeURIComponent(parts[3]);
        const range = decodeURIComponent(parts[5]).replace(/:append$/, "");
        const tab = /^'(.*)'!/.exec(range)![1].replace(/''/g, "'");
        const key = `${id}/${tab}`;
        const all = this.sheets.get(key) ?? [];
        this.sheets.set(key, all);
        const cells = range.slice(range.indexOf("!") + 1);
        if (op === "sheets.read") {
          const values = cells === "1:1" ? all.slice(0, 1) : all.slice(1);
          return json(values.length ? { values } : {});
        }
        const body = JSON.parse(String(init.body)) as { values: (string | number)[][] };
        if (op === "sheets.put") all[0] = body.values[0].map(String);
        else {
          if (url.searchParams.get("valueInputOption") !== "RAW") return json({ error: "expected RAW" }, 400);
          all.push(...body.values.map((r) => r.map(String)));
        }
        return json({});
      }
      case "drive.list": {
        if (url.searchParams.get("supportsAllDrives") !== "true") return json({ error: "expected supportsAllDrives" }, 400);
        const q = url.searchParams.get("q") ?? "";
        const name = /name = '([^']*)'/.exec(q)?.[1];
        const parent = /'([^']*)' in parents/.exec(q)?.[1];
        const mimeType = /mimeType = '([^']*)'/.exec(q)?.[1];
        const files = [...this.folders.values()]
          .filter((f) => f.name === name && f.parent === parent && (!mimeType || (f.mimeType ?? FOLDER) === mimeType))
          .map((f) => ({ id: f.id }));
        return json({ files });
      }
      case "drive.createFolder": {
        const meta = JSON.parse(String(init.body)) as { name: string; parents: string[]; mimeType?: string };
        const isSheet = meta.mimeType === "application/vnd.google-apps.spreadsheet";
        const id = `${isSheet ? "sheet" : "folder"}-${this.nextId++}`;
        this.folders.set(id, { id, name: meta.name, parent: meta.parents[0], mimeType: meta.mimeType ?? FOLDER });
        if (isSheet) this.tabs.set(id, [{ sheetId: 0, title: "Sheet1" }]);
        return json({ id });
      }
      case "sheets.meta": {
        const id = decodeURIComponent(url.pathname.split("/")[3]);
        const tabs = this.tabs.get(id);
        if (!tabs) return json({ error: { code: 404 } }, 404);
        return json({ sheets: tabs.map((t) => ({ properties: { ...t } })) });
      }
      case "sheets.batchUpdate": {
        const id = decodeURIComponent(url.pathname.split("/")[3].replace(/:batchUpdate$/, ""));
        const tabs = this.tabs.get(id);
        if (!tabs) return json({ error: { code: 404 } }, 404);
        const body = JSON.parse(String(init.body)) as { requests: { updateSheetProperties?: { properties: { sheetId: number; title: string } } }[] };
        for (const r of body.requests) {
          const p = r.updateSheetProperties?.properties;
          const tab = p && tabs.find((t) => t.sheetId === p.sheetId);
          if (!tab || !p) return json({ error: { code: 400 } }, 400);
          const rows = this.sheets.get(`${id}/${tab.title}`);
          if (rows) {
            this.sheets.delete(`${id}/${tab.title}`);
            this.sheets.set(`${id}/${p.title}`, rows);
          }
          tab.title = p.title;
        }
        return json({});
      }
      case "drive.about":
        return json({ user: { emailAddress: this.accountEmail } });
      case "drive.upload": {
        if (url.searchParams.get("uploadType") !== "multipart" || url.searchParams.get("supportsAllDrives") !== "true") {
          return json({ error: "bad upload params" }, 400);
        }
        const boundary = /boundary=(.+)$/.exec(new Headers(init.headers).get("content-type") ?? "")![1];
        const raw = Buffer.from(init.body as Uint8Array);
        const { metadata, data } = parseMultipart(raw, boundary);
        const id = `file-${this.nextId++}`;
        this.files.set(id, {
          id,
          name: String(metadata.name),
          mimeType: String(metadata.mimeType),
          parents: metadata.parents as string[],
          data,
          metadata,
        });
        return json({ id });
      }
      case "drive.delete": {
        const id = decodeURIComponent(url.pathname.split("/").pop()!);
        if (!this.files.delete(id)) return json({ error: "not found" }, 404);
        return new Response(null, { status: 204 });
      }
      case "drive.permissions": {
        const id = decodeURIComponent(url.pathname.split("/").at(-2)!);
        return json({ permissions: [{ type: "user", role: "organizer" }, ...this.effectivePermissions(id)] });
      }
    }
  }
}

const FOLDER = "application/vnd.google-apps.folder";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

function parseMultipart(raw: Buffer, boundary: string) {
  const delimiter = Buffer.from(`--${boundary}`);
  const first = raw.indexOf(delimiter);
  const second = raw.indexOf(delimiter, first + delimiter.length);
  const end = raw.indexOf(Buffer.from(`\r\n--${boundary}--`));
  const part1 = raw.subarray(first + delimiter.length, second).toString("utf8");
  const metadata = JSON.parse(part1.slice(part1.indexOf("\r\n\r\n") + 4).trim()) as Record<string, unknown>;
  const part2Start = raw.indexOf(Buffer.from("\r\n\r\n"), second) + 4;
  return { metadata, data: raw.subarray(part2Start, end) };
}
