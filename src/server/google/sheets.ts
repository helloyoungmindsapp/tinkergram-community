import { StorageError, type Cell, type RecordTable } from "../storage/types";
import { googleFetch } from "./client";

const API = "https://sheets.googleapis.com/v4/spreadsheets";

/** A1 range for a tab, quoting the tab name as Sheets requires ('It''s here'!A1:Z). */
const range = (sheet: string, cells: string) => `'${sheet.replace(/'/g, "''")}'!${cells}`;

/** One tab of a Google spreadsheet, used as an append-only record table. */
export class GoogleSheetTable implements RecordTable {
  constructor(
    private readonly spreadsheetId: string,
    private readonly sheet: string,
    readonly label: string,
  ) {}

  private url(cells: string, suffix = "") {
    return `${API}/${encodeURIComponent(this.spreadsheetId)}/values/${encodeURIComponent(range(this.sheet, cells))}${suffix}`;
  }

  private async values(cells: string): Promise<string[][]> {
    try {
      const res = await googleFetch("sheets", this.url(cells, "?majorDimension=ROWS&valueRenderOption=FORMATTED_VALUE"));
      const data = (await res.json()) as { values?: unknown[][] };
      return (data.values ?? []).map((row) => row.map((v) => (v == null ? "" : String(v))));
    } catch (err) {
      throw new StorageError("sheets", `Could not read ${this.label}`, err);
    }
  }

  readRows() {
    return this.values("A2:Z");
  }

  async appendRow(row: Cell[]) {
    try {
      // RAW: values are stored exactly as text/numbers and never interpreted as formulas.
      await googleFetch("sheets", this.url("A1", ":append?valueInputOption=RAW&insertDataOption=INSERT_ROWS"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ values: [row] }),
        // A retried append could write the row twice; the caller re-reads the sheet instead.
        retries: 0,
      });
    } catch (err) {
      throw new StorageError("sheets", `Could not append to ${this.label}`, err);
    }
  }

  async ensureHeader(header: readonly string[]) {
    const [existing = []] = await this.values("1:1");
    if (existing.every((c) => !c)) {
      try {
        await googleFetch("sheets", this.url("A1", "?valueInputOption=RAW"), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ values: [header] }),
        });
      } catch (err) {
        throw new StorageError("sheets", `Could not write header to ${this.label}`, err);
      }
      return "written" as const;
    }
    return header.every((h, i) => existing[i]?.trim() === h) ? ("matches" as const) : ("differs" as const);
  }
}

/** Renames the first tab of a new spreadsheet (Google calls it "Sheet1"). */
export async function renameFirstTab(spreadsheetId: string, title: string) {
  const meta = await googleFetch("sheets", `${API}/${encodeURIComponent(spreadsheetId)}?fields=sheets.properties(sheetId,title)`);
  const sheets = ((await meta.json()) as { sheets?: { properties: { sheetId: number; title: string } }[] }).sheets ?? [];
  if (sheets.some((s) => s.properties.title === title)) return;
  const sheetId = sheets[0]?.properties.sheetId ?? 0;
  await googleFetch("sheets", `${API}/${encodeURIComponent(spreadsheetId)}:batchUpdate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ requests: [{ updateSheetProperties: { properties: { sheetId, title }, fields: "title" } }] }),
  });
}

/** Tab titles of a spreadsheet (also proves the credentials can open it). */
export async function tabTitles(spreadsheetId: string): Promise<string[]> {
  const meta = await googleFetch("sheets", `${API}/${encodeURIComponent(spreadsheetId)}?fields=sheets.properties.title`);
  return (((await meta.json()) as { sheets?: { properties: { title: string } }[] }).sheets ?? []).map((s) => s.properties.title);
}
