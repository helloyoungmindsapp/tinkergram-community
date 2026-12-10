import type { NextConfig } from "next";

/**
 * Static export for GitHub Pages: `next build` writes plain HTML/CSS/JS to out/. There is no server:
 * the two forms post directly to the Google Apps Script web app (NEXT_PUBLIC_APPS_SCRIPT_URL).
 */
const appsScriptUrl = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL?.trim() ?? "";
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

if (appsScriptUrl && !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(appsScriptUrl) && !/^http:\/\/localhost:\d+\/?$/.test(appsScriptUrl)) {
  throw new Error("NEXT_PUBLIC_APPS_SCRIPT_URL must be the web app URL: https://script.google.com/macros/s/<deployment id>/exec");
}
// A GitHub Actions build without the backend URL would publish forms that cannot submit.
if (process.env.GITHUB_ACTIONS && !appsScriptUrl.startsWith("https://")) {
  throw new Error("Set the repository variable APPS_SCRIPT_URL (Settings → Secrets and variables → Actions → Variables).");
}
if (basePath && !/^\/[\w-]+$/.test(basePath)) {
  throw new Error("NEXT_PUBLIC_BASE_PATH must be empty or like /tinkergram-community");
}

const nextConfig: NextConfig = {
  output: "export",
  // Every page is exported as <path>/index.html, so /challenges/<slug>/ works when shared, opened directly or
  // refreshed on GitHub Pages (which also redirects /challenges/<slug> to it).
  trailingSlash: true,
  basePath: basePath || undefined,
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;
