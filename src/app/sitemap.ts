import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/register", "/login", "/privacy", "/terms"].map((p) => ({ url: `${siteConfig.url}${p}` }));
}
