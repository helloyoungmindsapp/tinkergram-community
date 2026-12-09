import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import { siteConfig } from "@/config/site";
import "./globals.css";

// Both self-hosted by next/font at build time (no runtime request to Google).
// Nunito: friendly, highly readable body text. Fredoka: bold, rounded geometric display face for the
// brand name and headings (closest web match to the TinkerGram lettering reference).
const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", display: "swap" });
const display = Fredoka({ subsets: ["latin"], variable: "--font-rounded", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: `${siteConfig.name} — ${siteConfig.tagline}`, template: `%s · ${siteConfig.name}` },
  description: siteConfig.description,
  openGraph: { title: siteConfig.name, description: siteConfig.description, url: siteConfig.url, siteName: siteConfig.name, type: "website" },
};

export const viewport: Viewport = { themeColor: "#3F408C" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${nunito.variable} ${display.variable} h-full`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
