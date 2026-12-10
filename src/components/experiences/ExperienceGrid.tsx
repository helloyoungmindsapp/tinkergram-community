import Link from "next/link";
import { ChallengeStatusPill } from "@/components/content/LiveStatus";
import { ArrowRight } from "@/components/ui/glyphs";
import { challengeHref, challenges, statusAt } from "@/content/challenges";
import { experiences, type ExperienceSlug } from "@/content/experiences";
import { ExperienceArt } from "./ExperienceArt";

/** Each experience keeps its own surface, so the four never read as one repeated card. */
export const SURFACE: Record<ExperienceSlug, { box: string; ink: string; sub: string; tag: string }> = {
  "tinkering-series": { box: "blueprint border-brand-night", ink: "text-white", sub: "text-white/80", tag: "text-sun" },
  "weekly-challenges": { box: "bg-grid bg-white border-brand", ink: "text-brand", sub: "text-brand-ink/80", tag: "text-brand" },
  workshops: { box: "bg-dots bg-paper border-brand", ink: "text-brand", sub: "text-brand-ink/80", tag: "text-brand" },
  "startup-irl": { box: "bg-grid-light bg-brand-night border-brand-night", ink: "text-white", sub: "text-white/80", tag: "text-sun" },
};

/** Grid spans on large screens: a wide and a narrow tile per row, flipped on the second row. */
const SPAN: Record<ExperienceSlug, string> = {
  "tinkering-series": "lg:col-span-7",
  "weekly-challenges": "lg:col-span-5",
  workshops: "lg:col-span-5",
  "startup-irl": "lg:col-span-7",
};
const WIDE: ExperienceSlug[] = ["tinkering-series", "startup-irl"];

/**
 * "Four ways in": one tile per experience, each a link to its page. The Weekly Challenges tile also lists
 * the challenges that are open or coming up (their links sit above the tile's own link).
 */
export function ExperienceGrid({ builtAt }: { builtAt: string }) {
  const now = new Date(builtAt);
  const live = challenges.filter((c) => statusAt(c, now) !== "completed");

  return (
    <ul className="grid gap-4 sm:gap-5 lg:grid-cols-12">
      {experiences.map((e, i) => {
        const s = SURFACE[e.slug];
        const wide = WIDE.includes(e.slug);
        return (
          <li
            key={e.slug}
            className={`group relative overflow-hidden rounded-xl border-2 transition-[transform,box-shadow] duration-200 focus-within:shadow-[6px_6px_0_var(--color-sun)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--color-sun)] ${s.box} ${SPAN[e.slug]}`}
          >
            <div className={`grid h-full ${wide ? "sm:grid-cols-[1fr_1.35fr] sm:items-center" : ""}`}>
              <div className={`px-4 pt-4 sm:px-6 sm:pt-6 ${wide ? "sm:order-2 sm:pb-6" : ""}`}>
                <ExperienceArt slug={e.slug} className={`mx-auto h-auto w-full transition-transform duration-500 group-hover:scale-[1.03] ${wide ? "max-w-[32rem]" : "max-w-[22rem]"}`} />
              </div>
              <div className="flex flex-col p-5 pt-3 sm:p-7 sm:pt-4">
                <p className={`tag ${s.tag}`}>
                  0{i + 1} <span className="opacity-60">—</span> {e.short}
                </p>
                <h3 className={`h-display mt-2 text-[1.9rem] leading-[1.02] sm:text-[2.2rem] ${s.ink}`}>
                  <Link href={e.href} className="outline-none after:absolute after:inset-0 after:z-10 after:content-['']">
                    {e.name}
                  </Link>
                </h3>
                <p className={`mt-2 text-[16.5px] leading-snug font-bold ${s.sub}`}>{e.line}</p>

                {e.slug === "weekly-challenges" && live.length > 0 && (
                  <ul className="relative z-20 mt-4 space-y-1.5">
                    {live.map((c) => (
                      <li key={c.slug}>
                        <Link href={challengeHref(c.slug)} className="inline-flex min-h-10 items-center gap-2.5 font-extrabold text-brand hover:underline hover:decoration-sun hover:decoration-[3px] hover:underline-offset-4">
                          <ChallengeStatusPill challenge={c} builtAt={builtAt} />
                          {c.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}

                <span aria-hidden className={`mt-5 inline-flex items-center gap-2 self-start font-extrabold ${s.ink}`}>
                  {e.slug === "weekly-challenges" ? "All challenges" : "Take a look"}
                  <span className="grid size-9 place-items-center rounded-lg border-2 border-brand-night bg-sun text-brand-night transition-transform group-hover:translate-x-1">
                    <ArrowRight size={18} />
                  </span>
                </span>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
