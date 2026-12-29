import type { Metadata, Viewport } from "next";
import { Archivo, Nunito } from "next/font/google";
import { siteConfig } from "@/config/site";
import { ANALYTICS_ENABLED } from "@/lib/analytics";
import { APPS_SCRIPT_URL } from "@/lib/backend/apps-script";
import "./globals.css";

// Both self-hosted by next/font at build time (no runtime request to Google, so the CSP stays 'self').
// Archivo (variable weight and width): the bold, wide display face for headings, buttons and labels.
// Nunito: friendly, highly readable body text.
const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", display: "swap" });
const display = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: `${siteConfig.name} — ${siteConfig.tagline}`, template: `%s · ${siteConfig.name}` },
  description: siteConfig.description,
  openGraph: { title: siteConfig.name, description: siteConfig.description, url: siteConfig.url, siteName: siteConfig.name, type: "website", emails: [siteConfig.contact.email], phoneNumbers: [siteConfig.contact.phone.label] },
};

/** Organisation details for search engines, with the official contact. */
const ORGANISATION = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: siteConfig.name,
  url: siteConfig.url,
  logo: `${siteConfig.url}/brand/tinkergram-logo.svg`,
  description: siteConfig.description,
  email: siteConfig.contact.email,
  telephone: "+919497840431",
  sameAs: [siteConfig.social.instagram.url],
  contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: siteConfig.contact.email, telephone: "+919497840431", availableLanguage: "English" },
};

/**
 * GitHub Pages cannot send security headers, so the Content-Security-Policy is set with a <meta> tag:
 * scripts only from this site, network requests only to this site and the Google Apps Script backend.
 * (Production builds only: `next dev` needs eval for hot reload.)
 */
const backendOrigin = APPS_SCRIPT_URL.startsWith("http://localhost") ? ` ${new URL(APPS_SCRIPT_URL).origin}` : "";
// Google Tag Manager and Analytics are allowed only in a build that uses them (docs/ANALYTICS.md).
const gtm = ANALYTICS_ENABLED ? " https://www.googletagmanager.com" : "";
const ga = ANALYTICS_ENABLED ? " https://*.google-analytics.com https://*.analytics.google.com" : "";
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${gtm}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${gtm}${ga}`,
  "font-src 'self'",
  `connect-src 'self' https://script.google.com https://script.googleusercontent.com${backendOrigin}${gtm}${ga}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(backendOrigin ? [] : ["upgrade-insecure-requests"]),
].join("; ");

export const viewport: Viewport = { themeColor: "#FED700" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${nunito.variable} ${display.variable} h-full`}>
      <head>
        {process.env.NODE_ENV === "production" && <meta httpEquiv="Content-Security-Policy" content={CSP} />}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANISATION) }} />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
