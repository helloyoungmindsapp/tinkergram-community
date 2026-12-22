import type { Metadata } from "next";
import { JoinCommunity } from "@/components/community/JoinCommunity";
import { HappeningCard } from "@/components/content/HappeningCard";
import { ExperienceArt } from "@/components/experiences/ExperienceArt";
import { PopupLink } from "@/components/join/Popups";
import { ProgrammeArchive } from "@/components/programmes/ProgrammeArchive";
import { PROGRAMME_TONE } from "@/components/programmes/ProgrammeCard";
import { ContactLine } from "@/components/ui/ContactLine";
import { Edge, Sticker } from "@/components/ui/Kit";
import { ArrowRight } from "@/components/ui/glyphs";
import { sortedHappenings } from "@/content/happenings";
import { PROGRAMME_CATEGORIES, type ProgrammeCategory } from "@/content/programmes";

export const metadata: Metadata = {
  title: "Tinkering Series",
  description: "Hands-on sessions led by young makers, mentors and experts from the TinkerGram community. See the Young Makers and Tinker Master sessions so far.",
  alternates: { canonical: "/tinkering-series/" },
};

/** Tinkering Series: hero, the two session formats, the completed sessions of each, and how to join. */
export default function Page() {
  const next = sortedHappenings().filter((h) => h.experience === "tinkering-series" && h.status !== "past");
  return (
    <article>
      <header className="bg-grid relative overflow-hidden border-b-[3px] border-ink bg-mint">
        <div className="container-page grid items-center gap-6 pt-8 pb-12 sm:pt-12 sm:pb-16 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <h1 className="h-display text-[2.7rem] sm:text-[4rem] lg:text-[4.6rem]">Tinkering Series</h1>
            <p className="mt-3 font-display text-[1.3rem] leading-tight font-extrabold sm:text-[1.8rem]">Learn something new. Make something real.</p>
            <p className="mt-3 max-w-xl text-[17px] leading-relaxed font-semibold text-ink/85 sm:text-[18px]">
              A series of hands-on sessions led by young makers, mentors and experts from the TinkerGram community.
            </p>
          </div>
          <ExperienceArt slug="tinkering-series" className="mx-auto hidden h-auto w-full max-w-[24rem] sm:block" />
        </div>
        <Edge color="text-white" className="absolute inset-x-0 bottom-0" />
      </header>

      <section aria-labelledby="formats" className="bg-white py-10 sm:py-16">
        <div className="container-page">
          <h2 id="formats" className="h-display text-[1.9rem] sm:text-[2.8rem]">
            Two ways to learn
          </h2>
          <ul className="mt-5 grid gap-5 sm:mt-8 md:grid-cols-2 md:gap-8">
            {(Object.keys(PROGRAMME_CATEGORIES) as ProgrammeCategory[]).map((c, i) => {
              const f = PROGRAMME_CATEGORIES[c];
              return (
                <li key={c} className={`flex flex-col border-[3px] border-ink p-5 shadow-[6px_6px_0_var(--color-ink)] sm:p-8 ${PROGRAMME_TONE[c].fill}`}>
                  <div>
                    <Sticker tone={i ? "sun" : "white"} tilt={i ? 2 : -2} className="text-[13px] uppercase">
                      {f.who}
                    </Sticker>
                  </div>
                  <h3 className="h-display mt-4 text-[2.1rem] sm:text-[3rem]">{f.name}</h3>
                  <p className="mt-1 font-display text-[1.15rem] font-extrabold sm:text-[1.35rem]">{f.line}</p>
                  <p className="mt-3 text-[16px] leading-relaxed font-semibold sm:text-[17px]">{f.description}</p>
                </li>
              );
            })}
          </ul>
          {next.length > 0 && (
            <div className="mt-10">
              <h2 className="h-display text-[1.9rem] sm:text-[2.4rem]">Coming up</h2>
              <ul className="mt-5 grid gap-5 md:grid-cols-2">
                {next.map((h) => (
                  <li key={h.slug}>
                    <HappeningCard item={h} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <div className="bg-dots border-y-[3px] border-ink bg-paper py-10 sm:py-16">
        <div className="container-page">
          <ProgrammeArchive />
        </div>
      </div>

      <section aria-labelledby="join-in" className="bg-white py-10 sm:py-16">
        <div className="container-page">
          <div className="border-[3px] border-ink bg-sun p-5 shadow-[6px_6px_0_var(--color-ink)] sm:p-8">
            <h2 id="join-in" className="h-display text-[2rem] leading-tight sm:text-[2.8rem]">
              Be there for the next one
            </h2>
            <p className="mt-2 max-w-xl text-[17px] font-semibold">Become a TinkerGram member to discover future sessions. It&apos;s free, and a parent or guardian signs you up.</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-start">
              <PopupLink kind="membership" href="/register/" className="btn-indigo px-6 py-3.5 text-[17px] [--btn-shadow:var(--color-ink)]">
                Become a Member
                <ArrowRight size={18} />
              </PopupLink>
              <JoinCommunity className="btn-secondary px-6 py-3.5 text-[17px]" />
            </div>
          </div>
          <ContactLine className="mt-8" />
        </div>
      </section>
    </article>
  );
}
