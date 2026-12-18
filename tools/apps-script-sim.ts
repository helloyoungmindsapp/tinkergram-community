/**
 * SIMULATED Google Apps Script runtime, for tests and local development only.
 *
 * Loads the real backend code from apps-script/*.js into a sandbox and supplies stand-ins for the
 * Google services it uses (Sheets, Drive, Utilities, Properties, Cache, Lock, Content). Nothing here
 * talks to Google: passing tests prove the backend's logic, not the live Google integration.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve(import.meta.dirname, "..", "apps-script");

type Row = (string | number)[];
type SimFile = { id: string; name: string; mimeType?: string; parents: string[]; description?: string; size?: number; public?: boolean };
type SheetState = { title: string; tabs: Record<string, string[][]> };

export type SimState = {
  props: Record<string, string>;
  sheets: Record<string, SheetState>;
  files: Record<string, SimFile>;
  nextId: number;
};

/** Failure switches: each counts down the number of calls that should throw. */
export type SimFaults = { read: number; append: number; upload: number; permissions: number; remove: number; mail: number; propsWrite: number; appendLandsAnyway: boolean };

/** An email the simulated MailApp "sent". Only ever kept in memory; nothing leaves the machine. */
export type SimMail = { to: string; subject: string; htmlBody: string; body: string; name?: string };

const toSigned = (buf: Buffer) => Array.from(buf, (b) => (b > 127 ? b - 256 : b));
const toBuffer = (bytes: number[]) => Buffer.from(bytes.map((b) => b & 0xff));

const colNumber = (letters: string) => [...letters].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0);

function parseRange(range: string) {
  const [tab, cells] = range.split("!");
  const m = /^([A-Z]+)(\d+)(?::([A-Z]+)(\d+)?)?$/.exec(cells);
  if (!m) throw new Error(`sim: unsupported range ${range}`);
  return { tab, startCol: colNumber(m[1]) - 1, startRow: Number(m[2]), endRow: m[4] ? Number(m[4]) : undefined };
}

export function createAppsScriptSim(opts: { dataDir?: string } = {}) {
  const statePath = opts.dataDir ? path.join(opts.dataDir, "apps-script-sim.json") : null;
  const filesDir = opts.dataDir ? path.join(opts.dataDir, "drive") : null;
  let state: SimState =
    statePath && existsSync(statePath) ? JSON.parse(readFileSync(statePath, "utf8")) : { props: {}, sheets: {}, files: {}, nextId: 1 };
  const save = () => {
    if (!statePath) return;
    mkdirSync(path.dirname(statePath), { recursive: true });
    writeFileSync(statePath, JSON.stringify(state, null, 2));
  };
  const faults: SimFaults = { read: 0, append: 0, upload: 0, permissions: 0, remove: 0, mail: 0, propsWrite: 0, appendLandsAnyway: false };
  const mail = { quota: 100, sent: [] as SimMail[] };
  const trip = (k: Exclude<keyof SimFaults, "appendLandsAnyway">) => {
    if (faults[k] > 0) {
      faults[k]--;
      throw new Error(`simulated ${k} failure`);
    }
  };
  const newId = (prefix: string) => `${prefix}${String(state.nextId++).padStart(6, "0")}`;
  const cache = new Map<string, string>();
  const readCalls = { n: 0, ranges: [] as string[] };
  const logs: string[] = [];

  const tabOf = (id: string, tab: string) => {
    const sheet = state.sheets[id];
    if (!sheet) throw new Error(`sim: no spreadsheet ${id}`);
    sheet.tabs[tab] ??= [];
    return sheet.tabs[tab];
  };

  const Sheets = {
    Spreadsheets: {
      create(req: { properties: { title: string }; sheets: { properties: { title: string } }[] }) {
        const id = newId("sheet");
        state.sheets[id] = { title: req.properties.title, tabs: Object.fromEntries(req.sheets.map((s) => [s.properties.title, []])) };
        state.files[id] = { id, name: req.properties.title, parents: ["root"] };
        save();
        return { spreadsheetId: id };
      },
      Values: {
        get(id: string, range: string) {
          trip("read");
          readCalls.n++;
          readCalls.ranges.push(range);
          const { tab, startRow, endRow, startCol } = parseRange(range);
          const rows = tabOf(id, tab).slice(startRow - 1, endRow ?? undefined).map((r) => r.slice(startCol));
          return rows.length ? { values: rows.map((r) => [...r]) } : {};
        },
        append(body: { values: Row[] }, id: string, range: string, o: { valueInputOption: string }) {
          if (o.valueInputOption !== "RAW") throw new Error("sim: expected RAW input");
          const { tab } = parseRange(range);
          if (faults.append > 0) {
            faults.append--;
            if (faults.appendLandsAnyway) tabOf(id, tab).push(...body.values.map((r) => r.map(String)));
            save();
            throw new Error("simulated append failure");
          }
          tabOf(id, tab).push(...body.values.map((r) => r.map(String)));
          save();
          return {};
        },
        update(body: { values: Row[] }, id: string, range: string) {
          const { tab, startRow, startCol } = parseRange(range);
          const rows = tabOf(id, tab);
          body.values.forEach((r, i) => {
            const row = (rows[startRow - 1 + i] ??= []);
            r.forEach((v, j) => (row[startCol + j] = String(v)));
          });
          save();
          return {};
        },
      },
    },
  };

  const Drive = {
    Files: {
      create(meta: { name: string; mimeType?: string; parents?: string[]; description?: string }, blob: { bytes: number[]; mimeType: string } | null) {
        if (blob) trip("upload");
        const id = newId("file");
        const parents = meta.parents ?? ["root"];
        const inheritsPublic = parents.some((p) => state.files[p]?.public);
        state.files[id] = {
          id,
          name: meta.name,
          mimeType: meta.mimeType ?? blob?.mimeType,
          parents,
          description: meta.description,
          size: blob?.bytes.length,
          public: inheritsPublic,
        };
        if (blob && filesDir) {
          mkdirSync(filesDir, { recursive: true });
          writeFileSync(path.join(filesDir, `${id} ${meta.name.replace(/[\\/:*?"<>|]/g, "_")}`), toBuffer(blob.bytes));
        }
        save();
        return { id };
      },
      get(id: string) {
        const f = state.files[id];
        if (!f) throw new Error(`sim: no file ${id}`);
        return { id, parents: f.parents };
      },
      update(_meta: object, id: string, _media: null, o: { addParents?: string; removeParents?: string }) {
        const f = state.files[id];
        const remove = (o.removeParents ?? "").split(",").filter(Boolean);
        f.parents = [...f.parents.filter((p) => !remove.includes(p)), ...(o.addParents ? [o.addParents] : [])];
        save();
        return { id };
      },
      remove(id: string) {
        trip("remove");
        delete state.files[id];
        save();
      },
    },
    Permissions: {
      list(id: string) {
        trip("permissions");
        const f = state.files[id];
        return { permissions: [{ type: "user" }, ...(f?.public ? [{ type: "anyone" }] : [])] };
      },
    },
  };

  const Utilities = {
    base64Decode(s: string) {
      if (!/^[A-Za-z0-9+/]*={0,2}$/.test(s)) throw new Error("Could not decode string.");
      return toSigned(Buffer.from(s, "base64"));
    },
    newBlob(bytes: number[], mimeType: string, name: string) {
      return { bytes, mimeType, name };
    },
    formatDate(date: Date, tz: string, fmt: string) {
      const p = Object.fromEntries(
        new Intl.DateTimeFormat("en-GB", {
          timeZone: tz,
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hourCycle: "h23",
        })
          .formatToParts(date)
          .map((x) => [x.type, x.value]),
      );
      if (fmt === "yyyy") return p.year;
      if (fmt === "yyyy-MM-dd HH:mm:ss") return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second}`;
      throw new Error(`sim: unsupported date format ${fmt}`);
    },
    DigestAlgorithm: { SHA_256: "sha256" },
    computeDigest(_alg: string, s: string) {
      return toSigned(createHash("sha256").update(s, "utf8").digest());
    },
  };

  const sandbox: Record<string, unknown> = {
    Sheets,
    Drive,
    Utilities,
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k: string) => state.props[k] ?? null,
        setProperty: (k: string, v: string) => {
          trip("propsWrite");
          state.props[k] = v;
          save();
        },
        deleteProperty: (k: string) => {
          delete state.props[k];
          save();
        },
        getProperties: () => ({ ...state.props }),
      }),
    },
    CacheService: {
      getScriptCache: () => ({
        get: (k: string) => cache.get(k) ?? null,
        put: (k: string, v: string) => void cache.set(k, v),
        remove: (k: string) => void cache.delete(k),
      }),
    },
    MailApp: {
      getRemainingDailyQuota: () => mail.quota,
      sendEmail(m: SimMail) {
        trip("mail");
        if (mail.quota <= 0) throw new Error("Service invoked too many times for one day: email.");
        mail.quota--;
        mail.sent.push({ ...m });
      },
    },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => undefined }) },
    ContentService: {
      MimeType: { JSON: "application/json" },
      createTextOutput: (text: string) => ({ setMimeType: () => ({ getContent: () => text }) }),
    },
    console: { log: (s: string) => logs.push(String(s)), error: (s: string) => logs.push(String(s)) },
  };
  const context = vm.createContext(sandbox);
  for (const file of readdirSync(ROOT).filter((f) => f.endsWith(".js")).sort()) {
    vm.runInContext(readFileSync(path.join(ROOT, file), "utf8"), context, { filename: `apps-script/${file}` });
  }

  const g = context as Record<string, (...args: unknown[]) => unknown>;
  return {
    /** Calls doPost with a JSON body, as the website does; returns the parsed reply. */
    post(body: unknown): Record<string, unknown> {
      const text = typeof body === "string" ? body : JSON.stringify(body);
      const out = g.doPost({ postData: { contents: text, type: "text/plain" } }) as { getContent(): string };
      return JSON.parse(out.getContent());
    },
    get(): Record<string, unknown> {
      return JSON.parse((g.doGet() as { getContent(): string }).getContent());
    },
    run(fn: string, ...args: unknown[]) {
      return g[fn](...args);
    },
    global: g,
    get state() {
      return state;
    },
    reset() {
      state = { props: {}, sheets: {}, files: {}, nextId: 1 };
      cache.clear();
      save();
    },
    faults,
    logs,
    /** Simulated MailApp: remaining quota (settable) and every email "sent". */
    mail,
    rows(kind: "membership" | "idea" | "cleanup") {
      const id = state.props[kind === "membership" ? "MEMBERSHIP_SPREADSHEET_ID" : "IDEAS_SPREADSHEET_ID"];
      const tab = kind === "membership" ? "Members" : kind === "idea" ? "Ideas" : "Cleanup";
      return state.sheets[id]?.tabs[tab] ?? [];
    },
    makePublic(fileId: string) {
      state.files[fileId].public = true;
    },
    /** Reproduces the live spreadsheets before the V1 migration: only the original header columns. */
    useLegacyHeaders() {
      const g2 = context as unknown as { LEGACY_MEMBERSHIP_COLUMNS: string[]; LEGACY_IDEA_COLUMNS: string[] };
      state.sheets[state.props.MEMBERSHIP_SPREADSHEET_ID].tabs.Members[0] = [...g2.LEGACY_MEMBERSHIP_COLUMNS];
      state.sheets[state.props.IDEAS_SPREADSHEET_ID].tabs.Ideas[0] = [...g2.LEGACY_IDEA_COLUMNS];
      cache.clear();
    },
    /** Every row as a header → value record (the header row itself excluded). */
    records(kind: "membership" | "idea") {
      const [header, ...rows] = this.rows(kind);
      return rows.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ""])));
    },
    /** Drive files that hold uploaded bytes (not folders or spreadsheets). */
    uploads() {
      return Object.values(state.files).filter((f) => f.size !== undefined);
    },
    /** Counts how many times the sheets were read (to prove verification reads nothing it shouldn't). */
    readCount: () => readCalls.n,
    /** Every range read from the sheets, in order (cleared with clearReads). */
    readRanges: () => [...readCalls.ranges],
    clearReads: () => void (readCalls.ranges.length = 0),
    /** Clears the rate-limit and schema caches (as if an hour has passed). */
    clearCache: () => cache.clear(),
  };
}

export type AppsScriptSim = ReturnType<typeof createAppsScriptSim>;
