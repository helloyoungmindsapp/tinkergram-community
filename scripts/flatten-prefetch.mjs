/**
 * Runs after `next build` (static export). Next.js 16 writes route prefetch data as nested files,
 * e.g. out/privacy/__next.X/privacy/__PAGE__.txt, but the browser requests the dotted name
 * /privacy/__next.X.privacy.__PAGE__.txt. Static hosts (Cloudflare Pages included) cannot map one
 * to the other, so prefetches 404 (pages still work, just without prefetching). This copies each
 * file to the dotted name next to its folder.
 */
import { copyFileSync, existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const OUT = path.resolve("out");
let copied = 0;

function filesUnder(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? filesUnder(full) : [full];
  });
}

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (!statSync(full).isDirectory()) continue;
    if (name.startsWith("__next.")) {
      for (const file of filesUnder(full)) {
        const flat = path.join(dir, [name, ...path.relative(full, file).split(path.sep)].join("."));
        if (!existsSync(flat)) {
          copyFileSync(file, flat);
          copied++;
        }
      }
    } else if (name !== "_next") {
      walk(full);
    }
  }
}

if (!existsSync(OUT)) {
  console.error("flatten-prefetch: out/ not found (run next build first)");
  process.exit(1);
}
walk(OUT);
console.log(`flatten-prefetch: ${copied} prefetch file(s) copied to their requested names`);
