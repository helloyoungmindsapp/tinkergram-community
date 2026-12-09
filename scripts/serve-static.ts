/**
 * Serves the static export (out/) the way Cloudflare Pages does, for a local check before deploying:
 * the "/*" rules from public/_headers, "/page" → page.html, and 404.html for unknown paths.
 *   npm run build && npm run preview:static      → http://localhost:4173
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import http from "node:http";
import path from "node:path";

const OUT = path.resolve("out");
const PORT = Number(process.env.PORT ?? 4173);
const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain",
  ".xml": "application/xml",
  ".json": "application/json",
};

function globalHeaders(): Record<string, string> {
  const lines = readFileSync(path.join(OUT, "_headers"), "utf8").split(/\r?\n/);
  const out: Record<string, string> = {};
  let inAll = false;
  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (!/^\s/.test(line)) {
      inAll = line.trim() === "/*";
      continue;
    }
    if (inAll) {
      const i = line.indexOf(":");
      out[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
  }
  return out;
}

const headers = globalHeaders();
// Local preview is plain http: the forms may call a local simulated backend.
headers["Content-Security-Policy"] = headers["Content-Security-Policy"]
  .replace("connect-src 'self'", "connect-src 'self' http://localhost:8787")
  .replace("; upgrade-insecure-requests", "");
delete headers["Strict-Transport-Security"];

function resolve(urlPath: string): string | null {
  const clean = decodeURIComponent(urlPath.split("?")[0]);
  const base = path.join(OUT, clean);
  if (!base.startsWith(OUT)) return null;
  for (const candidate of [base, `${base}.html`, path.join(base, "index.html")]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
}

http
  .createServer((req, res) => {
    const file = resolve(req.url ?? "/");
    const target = file ?? path.join(OUT, "404.html");
    res.writeHead(file ? 200 : 404, { ...headers, "Content-Type": TYPES[path.extname(target)] ?? "application/octet-stream" });
    res.end(readFileSync(target));
  })
  .listen(PORT, () => console.log(`Static preview of out/ on http://localhost:${PORT}`));
