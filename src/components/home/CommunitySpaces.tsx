import { ExperienceArt } from "@/components/experiences/ExperienceArt";
import { PopupLink } from "@/components/join/Popups";
import { SectionHeading } from "@/components/ui/Section";
import { ArrowRight } from "@/components/ui/glyphs";
import { getExperience, type ExperienceSlug } from "@/content/experiences";

/** How each space card looks: Build Room on indigo, Startup IRL on cream (as in the approved design). */
const LOOK: Record<string, { card: string; ink: string; sub: string; label: string; chip: string; button: string }> = {
  "build-room": {
    card: "blueprint border-brand-night",
    ink: "text-white",
    sub: "text-white/[0.82]",
    label: "text-sun",
    chip: "border-white/35 text-white",
    button: "btn-primary",
  },
  "startup-irl": {
    card: "bg-cream-deep border-brand-night",
    ink: "text-brand",
    sub: "text-[#55577a]",
    label: "text-brand",
    chip: "border-brand/30 text-brand",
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
    <section aria-labelledby="spaces" className="blueprint py-14 sm:py-[76px]">
      <div className="container-page">
        <SectionHeading
          id="spaces"
          index={index}
          eyebrow="Find your people"
          invert
          title={
            <>
              There&apos;s a space for <span className="hl text-brand-night">what you love.</span>
            </>
          }
          intro="Whether you enjoy making things or you're already building a startup, connect with students who get it."
        />

        <div className="grid gap-6 md:grid-cols-2">
          {SPACES.map((slug, i) => {
            const e = getExperience(slug);
            const look = LOOK[slug];
            return (
              <article
                key={slug}
                id={slug}
                aria-labelledby={`${slug}-title`}
                className={`relative flex min-w-0 scroll-mt-24 flex-col rounded-[18px] border-[1.5px] p-[23px] shadow-[5px_6px_0_rgba(23,24,61,0.16)] sm:p-7 lg:min-h-[365px] lg:px-[34px] lg:py-8 ${look.card}`}
              >
                <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className={`text-[11px] font-black tracking-[1.7px] uppercase ${look.label}`}>0{i + 1} / Community space</p>
                  {e.audience && <span className={`rounded-[7px] border px-2.5 py-1.5 text-[10px] font-black tracking-[1.1px] uppercase ${look.chip}`}>{e.audience}</span>}
                </div>
                <div className="grid flex-1 items-center gap-2 pt-[18px] min-[521px]:grid-cols-[minmax(0,1fr)_88px] md:grid-cols-[minmax(0,1fr)_112px] lg:grid-cols-[minmax(0,1fr)_142px] lg:gap-4">
                  <div className="flex min-w-0 flex-col items-start">
                    <h3 id={`${slug}-title`} className={`h-display mb-3 text-[clamp(2.1rem,1.5rem+2.2vw,2.875rem)] leading-[0.98] ${look.ink}`}>
                      {e.name}
                    </h3>
                    <p className={`mb-[17px] text-[14px] leading-[1.5] sm:text-[15px] ${look.sub}`}>{e.blurb}</p>
                    {e.tags && (
                      <ul aria-label="Tags" className="mb-5 flex flex-wrap gap-2">
                        {e.tags.map((t) => (
                          <li key={t} className={`rounded-[7px] border px-2.5 py-1 text-[11px] font-black tracking-[0.8px] uppercase ${look.chip}`}>
                            {t}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <ExperienceArt slug={slug} className="hidden h-auto w-full min-[521px]:block" />
                </div>
                <PopupLink
                  kind="membership"
                  href="/register/"
                  origin={{ source: "space", activityId: slug }}
                  className={`${look.button} mt-auto self-start text-center whitespace-normal max-sm:px-[13px] max-sm:py-[11px] max-sm:text-[12px]`}
                >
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
