import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { challengeHref, challenges } from "@/content/challenges";
import { happeningHref, publishedHappenings } from "@/content/happenings";

export const dynamic = "force-static";

/** Every page (moved pages are left out), with one entry per challenge and per event. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/activities/",
    "/submit-idea/",
    "/register/",
    "/privacy/",
    "/terms/",
    ...challenges.map((c) => challengeHref(c.slug)),
    ...publishedHappenings().map((h) => happeningHref(h.slug)),
  ];
  return paths.map((p) => ({ url: `${siteConfig.url}${p}` }));
}
