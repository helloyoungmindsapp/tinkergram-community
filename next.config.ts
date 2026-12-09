import type { NextConfig } from "next";

/**
 * Static export for Cloudflare Pages: `next build` writes plain HTML/CSS/JS to out/.
 * There is no server: forms post directly to the Google Apps Script web app (apps-script/).
 * Security headers are in public/_headers (applied by Cloudflare Pages).
 */
const appsScriptUrl = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL?.trim() ?? "";

if (appsScriptUrl && !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(appsScriptUrl) && !/^http:\/\/localhost:\d+\/?$/.test(appsScriptUrl)) {
  throw new Error("NEXT_PUBLIC_APPS_SCRIPT_URL must be the web app URL: https://script.google.com/macros/s/<deployment id>/exec");
}
// A Cloudflare Pages build (CF_PAGES=1) without the backend URL would publish forms that cannot submit.
if (process.env.CF_PAGES && !appsScriptUrl.startsWith("https://")) {
  throw new Error("Set NEXT_PUBLIC_APPS_SCRIPT_URL (the Apps Script /exec URL) in the Cloudflare Pages build settings.");
}

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;
