/**
 * SIMULATED backend for local development: runs the real apps-script/*.js code in the stand-in
 * runtime (tools/apps-script-sim.ts) on http://localhost:8787. Records and uploaded files are kept in
 * .local-data/apps-script-sim/ — nothing goes to Google. Never use this in production.
 *
 *   npm run dev:backend          then, in .env.local:  NEXT_PUBLIC_APPS_SCRIPT_URL=http://localhost:8787
 */
import http from "node:http";
import path from "node:path";
import { createAppsScriptSim } from "../tools/apps-script-sim";

const PORT = Number(process.env.MOCK_BACKEND_PORT ?? 8787);
const sim = createAppsScriptSim({ dataDir: path.resolve(".local-data", "apps-script-sim") });
if (!sim.get().configured) sim.run("setupTinkerGram");

const MAX = 15 * 1024 * 1024;

http
  .createServer((req, res) => {
    const send = (body: unknown) => {
      res.writeHead(200, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
      res.end(JSON.stringify(body));
    };
    if (req.method === "GET") return send(sim.get());
    if (req.method !== "POST") {
      res.writeHead(405).end();
      return;
    }
    const chunks: Buffer[] = [];
    let size = 0;
    req.on("data", (c: Buffer) => {
      size += c.length;
      if (size <= MAX) chunks.push(c);
    });
    req.on("end", () => {
      const reply = sim.post(Buffer.concat(chunks).toString("utf8"));
      console.log(`[simulated apps script] ${new Date().toISOString()} ${reply.ok ? `ok ${reply.reference}` : `failed ${reply.code}`}`);
      send(reply);
    });
  })
  .listen(PORT, () => console.log(`SIMULATED Apps Script backend on http://localhost:${PORT} (data: .local-data/apps-script-sim)`));
