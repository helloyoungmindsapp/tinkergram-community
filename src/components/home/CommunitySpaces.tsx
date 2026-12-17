import { ExperienceArt } from "@/components/experiences/ExperienceArt";
import { PopupLink } from "@/components/join/Popups";
import { Tag } from "@/components/ui/Kit";
import { ArrowRight, Check } from "@/components/ui/glyphs";
import { getExperience, type ExperienceSlug } from "@/content/experiences";

/** How each space card looks: Build Room on indigo, Startup IRL on cream (as in V1). */
const LOOK: Record<string, { card: string; ink: string; sub: string; label: string; tag: string; button: string }> = {
  "build-room": {
    card: "blueprint border-brand-night",
    ink: "text-white",
    sub: "text-white/80",
    label: "text-sun",
    tag: "border-white/30 text-white",
    button: "btn-primary",
  },
  "startup-irl": {
    card: "bg-sun-soft border-brand",
    ink: "text-brand",
    sub: "text-brand-ink/80",
    label: "text-brand",
    tag: "border-brand/30 text-brand",
    button: "btn-secondary",
  },
};

const SPACES: ExperienceSlug[] = ["build-room", "startup-irl"];

/**
 * "There's a space for what you love": the two community spaces, compact, on the homepage.
 * Each has an anchor (/#build-room, /#startup-irl) so the old pages can redirect here.
 * "I'm interested" opens Join Community; there are no separate space pages in V1.
 */
export function CommunitySpaces({ index }: { index: string }) {
  return (
    <section aria-labelledby="spaces" className="bg-grid-light bg-brand-night py-14 text-white sm:py-20">
      <div className="container-page">
        <Tag light index={index}>
          Find your people
        </Tag>
        <h2 id="spaces" className="h-display mt-4 text-[2.3rem] leading-[1.02] sm:text-[3.2rem]">
          There&apos;s a space for <span className="hl text-brand-night">what you love.</span>
        </h2>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-white/80">
          Whether you enjoy making things or you&apos;re already building a startup, connect with students who get it.
        </p>

        <div className="mt-9 grid gap-6 md:grid-cols-2">
          {SPACES.map((slug, i) => {
            const e = getExperience(slug);
            const look = LOOK[slug];
            return (
              <article key={slug} id={slug} aria-labelledby={`${slug}-title`} className={`scroll-mt-24 relative flex flex-col rounded-[18px] border-2 p-6 shadow-[0_8px_0_rgba(0,0,0,0.25)] sm:p-7 ${look.card}`}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className={`tag ${look.label}`}>
                      0{i + 1} · Community space · {e.audience}
                    </p>
                    <h3 id={`${slug}-title`} className={`h-display mt-3 text-[2.2rem] leading-none ${look.ink}`}>
                      {e.name}
                    </h3>
                  </div>
                  <ExperienceArt slug={slug} className="hidden h-auto w-28 shrink-0 sm:block" />
                </div>
                <p className={`mt-4 text-[16.5px] leading-relaxed ${look.sub}`}>{e.blurb}</p>
                <ul className="mt-4 space-y-1.5">
                  {e.moments.map((m) => (
                    <li key={m} className={`flex gap-2.5 text-[15.5px] font-bold ${look.ink}`}>
                      <Check size={18} className={`mt-0.5 shrink-0 ${look.label}`} />
                      {m}
                    </li>
                  ))}
                </ul>
                {e.tags && (
                  <ul aria-label="Tags" className="mt-5 flex flex-wrap gap-2">
                    {e.tags.map((t) => (
                      <li key={t} className={`tag rounded-md border-2 px-2.5 py-1 ${look.tag}`}>
                        {t}
                      </li>
                    ))}
                  </ul>
                )}
                <PopupLink kind="membership" href="/register/" origin={{ source: "space", activityId: slug }} className={`${look.button} mt-6 self-start px-5 py-3 text-[15px]`}>
                  I&apos;m interested in {e.name}
                  <ArrowRight size={16} />
                </PopupLink>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
