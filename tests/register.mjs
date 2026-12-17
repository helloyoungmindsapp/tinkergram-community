// Lets Node run the TypeScript tests directly: resolves the site's "@/..." imports to src/ and adds the
// ".ts" extension to extensionless relative imports. Node strips the type annotations itself.
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SRC = path.resolve(import.meta.dirname, "..", "src");

function withExtension(file) {
  if (path.extname(file) && existsSync(file)) return file;
  for (const ext of [".ts", ".tsx", "/index.ts"]) if (existsSync(file + ext)) return file + ext;
  return null;
}

registerHooks({
  resolve(specifier, context, next) {
    let target = null;
    if (specifier.startsWith("@/")) target = withExtension(path.join(SRC, specifier.slice(2)));
    else if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL?.startsWith("file:")) {
      target = withExtension(path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier));
    }
    return next(target ? pathToFileURL(target).href : specifier, context);
  },
});
