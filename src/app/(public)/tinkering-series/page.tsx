import type { Metadata } from "next";
import { JoinCommunity } from "@/components/community/JoinCommunity";
import { HappeningCard } from "@/components/content/HappeningCard";
import { ExperienceArt } from "@/components/experiences/ExperienceArt";
import { PopupLink } from "@/components/join/Popups";
import { ProgrammeArchive } from "@/components/programmes/ProgrammeArchive";
import { TechTuesdayMap } from "@/components/programmes/TechTuesdayMap";
import { ContactLine } from "@/components/ui/ContactLine";
import { Edge, Sticker } from "@/components/ui/Kit";
import { ArrowRight } from "@/components/ui/glyphs";
import { sortedHappenings } from "@/content/happenings";
import { TINKERING_LOGO } from "@/content/programmes";
import { withBase } from "@/lib/base-path";

export const metadata: Metadata = {
  title: "Tinkering Series",
  description: "Hands-on sessions led by young makers, mentors and experts from the TinkerGram community. Part of Tech Tuesday. See the Young Makers and Tinker Masters sessions so far.",
  alternates: { canonical: "/tinkering-series/" },
};

/** Tinkering Series: hero, where it sits in Tech Tuesday, the completed sessions of each category, and how to join. */
export default function Page() {
  const next = sortedHappenings().filter((h) => h.experience === "tinkering-series" && h.status !== "past");
  return (
    <article>
      <header className="bg-grid relative overflow-hidden border-b-[3px] border-ink bg-mint">
        <div className="container-page grid items-center gap-6 pt-8 pb-12 sm:pt-12 sm:pb-16 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <Sticker tone="ink" tilt={-2} className="text-[13px] uppercase">
              Part of Tech Tuesday
            </Sticker>
            <h1 className="mt-5">
              {/* The official logo, at its own proportions. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={withBase(TINKERING_LOGO.src)} width={TINKERING_LOGO.width} height={TINKERING_LOGO.height} alt="Tinkering Series" fetchPriority="high" className="block h-auto w-full max-w-[19rem] sm:max-w-[27rem] lg:max-w-[31rem]" />
            </h1>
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
          <TechTuesdayMap />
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
