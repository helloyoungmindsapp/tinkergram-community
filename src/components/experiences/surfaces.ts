import type { ExperienceSlug } from "@/content/experiences";

/** Each experience keeps its own surface, so the four never read as one repeated card. */
export const SURFACE: Record<ExperienceSlug, { box: string; ink: string; sub: string; tag: string }> = {
  "tinkering-series": { box: "blueprint border-brand-night", ink: "text-white", sub: "text-white/80", tag: "text-sun" },
  "weekly-challenges": { box: "bg-grid bg-white border-brand", ink: "text-brand", sub: "text-brand-ink/80", tag: "text-brand" },
  workshops: { box: "bg-dots bg-[#F1DEBB] border-brand-night", ink: "text-brand", sub: "text-brand-ink/80", tag: "text-brand" },
  "startup-irl": { box: "bg-grid-light bg-brand-night border-brand-night", ink: "text-white", sub: "text-white/80", tag: "text-sun" },
};
