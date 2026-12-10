"use client";

import { ChallengeCard } from "@/components/content/ChallengeCard";
import { useNow } from "@/components/content/LiveStatus";
import { PopupLink } from "@/components/join/Popups";
import { Bulb, Calendar, Trophy } from "@/components/ui/glyphs";
import { EmptyState, SectionHeading } from "@/components/ui/Section";
import { siteConfig } from "@/config/site";
import { challenges, statusAt } from "@/content/challenges";

/** Active, upcoming and completed challenges, grouped by their dates on the visitor's clock. */
export function ChallengeSections({ builtAt }: { builtAt: string }) {
  const now = useNow(builtAt);
  const active = challenges.filter((c) => statusAt(c, now) === "active");
  const upcoming = challenges.filter((c) => statusAt(c, now) === "upcoming");
  const completed = challenges.filter((c) => statusAt(c, now) === "completed");

  return (
    <>
      <section aria-labelledby="active" className="bg-grid bg-white"><div className="container-page section-y">
        <SectionHeading id="active" index="01" eyebrow={`${active.length} open now`} title="Active challenges" intro="Open for ideas right now. Pick one, or try them all." />
        {active.length ? (
          <div className="mt-12 grid gap-8">
            {active.map((c) => (
              <ChallengeCard key={c.slug} challenge={c} builtAt={builtAt} />
            ))}
          </div>
        ) : (
          <div className="mt-12">
            <EmptyState icon={<Bulb size={26} />} title="No challenge is open right now">
              The next one is on its way. Meanwhile, you can share any idea you like.
            </EmptyState>
          </div>
        )}
      </div></section>

      <section aria-labelledby="upcoming" className="border-y-2 border-brand bg-paper">
        <div className="container-page section-y">
          <SectionHeading id="upcoming" index="02" eyebrow="Next up" title="Upcoming challenges" />
          <div className="mt-12">
            {upcoming.length ? (
              <div className="grid gap-8">
                {upcoming.map((c) => (
                  <ChallengeCard key={c.slug} challenge={c} builtAt={builtAt} />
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

      <section aria-labelledby="completed" className="container-page section-y">
        <SectionHeading id="completed" index="03" eyebrow="Archive" title="Completed challenges" />
        <div className="mt-12">
          {completed.length ? (
            <div className="grid gap-8">
              {completed.map((c) => (
                <ChallengeCard key={c.slug} challenge={c} builtAt={builtAt} />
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
