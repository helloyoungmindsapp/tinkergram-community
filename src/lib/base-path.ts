/**
 * Where the site lives under its domain. Empty for a custom domain (https://tinkergram.org);
 * "/tinkergram-community-site" when served as a GitHub Pages project site
 * (https://<owner>.github.io/tinkergram-community-site/). Set at build time by the deploy workflow.
 *
 * next/link and Next's own assets add it automatically; plain <a> and <img> paths must use withBase().
 */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

export function withBase(path: string): string {
  return path.startsWith("/") && !path.startsWith("//") ? `${BASE_PATH}${path}` : path;
}
