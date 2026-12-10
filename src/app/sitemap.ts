import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { challengeHref, challenges } from "@/content/challenges";
import { experiences } from "@/content/experiences";
import { happeningHref, publishedHappenings } from "@/content/happenings";

export const dynamic = "force-static";

/** Every page, including one entry per challenge and per What's Happening item. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/challenges/",
    "/ideas/",
    "/whats-happening/",
    "/submit-idea/",
    "/register/",
    "/privacy/",
    "/terms/",
    ...experiences.map((e) => e.href).filter((h) => h !== "/challenges/"),
    ...challenges.map((c) => challengeHref(c.slug)),
    ...publishedHappenings().map((h) => happeningHref(h.slug)),
  ];
  return paths.map((p) => ({ url: `${siteConfig.url}${p}` }));
}
