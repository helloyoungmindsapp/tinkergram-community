import type { Metadata } from "next";
import { ChallengeCard } from "@/components/content/ChallengeCard";
import { PopupLink } from "@/components/join/Popups";
import { Bulb, Calendar, Trophy } from "@/components/ui/glyphs";
import { EmptyState, PageHero, SectionHeading } from "@/components/ui/Section";
import { siteConfig } from "@/config/site";
import { challengesByStatus } from "@/content/challenges";

export const metadata: Metadata = {
  title: "Challenges",
  description: "Open TinkerGram challenges for school students: imagine, invent and share ideas that could change how we live.",
  alternates: { canonical: "/challenges/" },
};

export default function ChallengesPage() {
  const active = challengesByStatus("active");
  const upcoming = challengesByStatus("upcoming");
  const completed = challengesByStatus("completed");

  return (
    <>
      <PageHero
        eyebrow="Challenges"
        title={
          <>
            Pick a challenge.
            <br className="hidden sm:block" /> <span className="text-brand-muted">Make something of it.</span>
          </>
        }
        intro="Every challenge starts with a question worth thinking about. Read it, imagine your answer, and share it with TinkerGram. There are no wrong answers, only interesting ones."
      >
        <a href="#active" className="btn-primary px-6 py-3 text-base">
          See open challenges
        </a>
      </PageHero>

      <section aria-labelledby="active" className="container-page py-14 sm:py-20">
        <SectionHeading id="active" eyebrow={`${active.length} open now`} title="Active challenges" intro="Open for ideas right now. Pick one, or try them all." />
        {active.length ? (
          <div className="mt-10 grid gap-7 md:grid-cols-2 lg:gap-9">
            {active.map((c) => (
              <ChallengeCard key={c.slug} challenge={c} />
            ))}
          </div>
        ) : (
          <div className="mt-10">
            <EmptyState icon={<Bulb size={26} />} title="No challenge is open right now">
              The next one is on its way. Meanwhile, you can share any idea you like.
            </EmptyState>
          </div>
        )}
      </section>

      <section aria-labelledby="upcoming" className="bg-paper">
        <div className="container-page py-14 sm:py-20">
          <SectionHeading id="upcoming" eyebrow="Next up" title="Upcoming challenges" />
          <div className="mt-10">
            {upcoming.length ? (
              <div className="grid gap-7 md:grid-cols-2 lg:gap-9">
                {upcoming.map((c) => (
                  <ChallengeCard key={c.slug} challenge={c} />
                ))}
              </div>
            ) : (
              <EmptyState icon={<Calendar size={26} />} title="New challenges are being prepared">
                Follow{" "}
                <a href={siteConfig.social.instagram.url} target="_blank" rel="noopener noreferrer" className="link">
                  {siteConfig.social.instagram.handle}
                </a>{" "}
                on Instagram to see them first, or{" "}
                <PopupLink kind="membership" href="/register/" className="link">
                  become a member
                </PopupLink>{" "}
                for free.
              </EmptyState>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="completed" className="container-page py-14 sm:py-20">
        <SectionHeading id="completed" eyebrow="Archive" title="Completed challenges" />
        <div className="mt-10">
          {completed.length ? (
            <div className="grid gap-7 md:grid-cols-2 lg:gap-9">
              {completed.map((c) => (
                <ChallengeCard key={c.slug} challenge={c} />
              ))}
            </div>
          ) : (
            <EmptyState icon={<Trophy size={26} />} title="The archive starts here">
              Finished challenges, and the ideas they inspired, will be collected here.
            </EmptyState>
          )}
        </div>
      </section>
    </>
  );
}
