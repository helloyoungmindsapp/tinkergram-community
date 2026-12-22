"use client";

import { useNow } from "@/components/content/LiveStatus";
import { EventCard } from "@/components/content/EventCards";
import { Bulb, Trophy } from "@/components/ui/glyphs";
import { EmptyState, SectionHeading } from "@/components/ui/Section";
import { siteConfig } from "@/config/site";
import { challenges, newestFirst, statusAt, type Challenge } from "@/content/challenges";

function Tickets({ list, now }: { list: Challenge[]; now: Date }) {
  return (
    <ul className="grid gap-8 lg:grid-cols-2 lg:gap-10">
      {list.map((c, i) => (
        <li key={c.slug} className="min-w-0">
          <EventCard c={c} now={now} tilt={i % 2 ? 0.6 : -0.6} />
        </li>
      ))}
    </ul>
  );
}

/** Open, upcoming and completed challenges, grouped by their dates on the visitor's clock. */
export function ChallengeSections({ builtAt }: { builtAt: string }) {
  const now = useNow(builtAt);
  const active = challenges.filter((c) => statusAt(c, now) === "active");
  const upcoming = challenges.filter((c) => statusAt(c, now) === "upcoming");
  const completed = challenges.filter((c) => statusAt(c, now) === "completed").sort(newestFirst);
  const instagram = siteConfig.social.instagram;

  return (
    <>
      <section aria-labelledby="active" className="bg-grid bg-white">
        <div className="container-page section-y">
          <SectionHeading id="active" eyebrow={`${active.length} open now`} title="Active Challenges" intro="Pick one, or try them all." />
          <div className="mt-10 sm:mt-12">
            {active.length ? (
              <Tickets list={active} now={now} />
            ) : (
              <EmptyState icon={<Bulb size={28} />} title="No challenge is open right now">
                The next one is on its way. Follow{" "}
                <a href={instagram.url} target="_blank" rel="noopener noreferrer" className="link">
                  {instagram.handle}
                </a>{" "}
                to hear first.
              </EmptyState>
            )}
          </div>
        </div>
      </section>

      {upcoming.length > 0 && (
        <section aria-labelledby="upcoming" className="border-t-[3px] border-ink bg-sky/40">
          <div className="container-page section-y">
            <SectionHeading id="upcoming" eyebrow="Next up" title="Upcoming Challenges" />
            <div className="mt-8 sm:mt-12">
              <Tickets list={upcoming} now={now} />
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="completed" className="border-t-[3px] border-ink bg-paper">
        <div className="container-page section-y">
          <SectionHeading id="completed" eyebrow="Archive" title="Past Challenges" intro="Explore the challenges our community has taken on before." />
          <div className="mt-10 sm:mt-12">
            {completed.length ? (
              <Tickets list={completed} now={now} />
            ) : (
              <EmptyState icon={<Trophy size={28} />} title="Nothing here yet">
                Our first challenges are still running. Each one moves here when its deadline passes.
              </EmptyState>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
