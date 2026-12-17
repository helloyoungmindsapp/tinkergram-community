import type { Metadata, Viewport } from "next";
import { siteConfig } from "@/config/site";
import { APPS_SCRIPT_URL } from "@/lib/backend/apps-script";
import "./globals.css";

// Type: Arial Rounded MT Bold for headings and Trebuchet MS for text, as in the approved V1 design
// (system faces, so no font files are downloaded). See --font-display / --font-sans in globals.css.

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: `${siteConfig.name} — ${siteConfig.tagline}`, template: `%s · ${siteConfig.name}` },
  description: siteConfig.description,
  openGraph: { title: siteConfig.name, description: siteConfig.description, url: siteConfig.url, siteName: siteConfig.name, type: "website" },
};

/**
 * GitHub Pages cannot send security headers, so the Content-Security-Policy is set with a <meta> tag:
 * scripts only from this site, network requests only to this site and the Google Apps Script backend.
 * (Production builds only: `next dev` needs eval for hot reload.)
 */
const backendOrigin = APPS_SCRIPT_URL.startsWith("http://localhost") ? ` ${new URL(APPS_SCRIPT_URL).origin}` : "";
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self' https://script.google.com https://script.googleusercontent.com${backendOrigin}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(backendOrigin ? [] : ["upgrade-insecure-requests"]),
].join("; ");

export const viewport: Viewport = { themeColor: "#3F408C" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className="h-full">
      <head>
        {process.env.NODE_ENV === "production" && <meta httpEquiv="Content-Security-Policy" content={CSP} />}
        <meta name="referrer" content="strict-origin-when-cross-origin" />
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
