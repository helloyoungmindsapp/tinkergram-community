import type { ExperienceSlug } from "@/content/experiences";

/** Each experience has its own colour (the same as on the homepage collage), so the four never read as one card. */
export const SURFACE: Record<ExperienceSlug, { box: string; ink: string; sub: string; tag: string }> = {
  "build-room": { box: "bg-grid bg-sky border-ink", ink: "text-ink", sub: "text-ink/85", tag: "text-ink" },
  "tinkering-series": { box: "bg-grid bg-mint border-ink", ink: "text-ink", sub: "text-ink/85", tag: "text-ink" },
  "weekly-challenges": { box: "bg-sun border-ink", ink: "text-ink", sub: "text-ink/85", tag: "text-ink" },
  workshops: { box: "bg-dots bg-tomato border-ink", ink: "text-ink", sub: "text-ink/85", tag: "text-ink" },
  "startup-irl": { box: "bg-ink border-ink", ink: "text-white", sub: "text-white/85", tag: "text-mint" },
};
