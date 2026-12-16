"use client";

import { ChallengeCard } from "@/components/content/ChallengeCard";
import { useNow } from "@/components/content/LiveStatus";
import { PopupLink } from "@/components/join/Popups";
import { Bulb } from "@/components/ui/glyphs";
import { EmptyState, SectionHeading } from "@/components/ui/Section";
import { challenges, statusAt, type Challenge } from "@/content/challenges";

function Group({ title, items, builtAt }: { title: string; items: Challenge[]; builtAt: string }) {
  if (!items.length) return null;
  return (
    <div className="mt-10">
      <h3 className="tag flex items-center gap-3 text-brand">
        {title}
        <span className="h-px flex-1 bg-brand-line" />
      </h3>
      <div className="mt-5 grid gap-8">
        {items.map((c) => (
          <ChallengeCard key={c.slug} challenge={c} builtAt={builtAt} />
        ))}
      </div>
    </div>
  );
}

/** Activities → Challenges: open, coming up and finished, grouped by their dates on the visitor's clock. */
export function ChallengeSections({ builtAt, index }: { builtAt: string; index: string }) {
  const now = useNow(builtAt);
  const active = challenges.filter((c) => statusAt(c, now) === "active");
  const upcoming = challenges.filter((c) => statusAt(c, now) === "upcoming");
  const completed = challenges.filter((c) => statusAt(c, now) === "completed");

  return (
    <section id="challenges" aria-labelledby="challenges-title" className="bg-grid scroll-mt-20 bg-white">
      <div className="container-page section-y">
        <SectionHeading
          id="challenges-title"
          index={index}
          eyebrow={active.length ? `Challenges · ${active.length} open now` : "Challenges"}
          title="Pick a challenge. Make it yours."
          intro="Notice something. Ask “what if?” Try an idea and show us what you make. No wrong answers, only interesting ones."
        />
        {!active.length && !upcoming.length && (
          <div className="mt-10">
            <EmptyState icon={<Bulb size={26} />} title="No challenge is open right now">
              The next one is on its way. Meanwhile,{" "}
              <PopupLink kind="idea" href="/submit-idea/" className="link">
                share any idea you like
              </PopupLink>
              .
            </EmptyState>
          </div>
        )}
        <Group title="Open now" items={active} builtAt={builtAt} />
        <Group title="Coming up" items={upcoming} builtAt={builtAt} />
        <Group title="Finished" items={completed} builtAt={builtAt} />
      </div>
    </section>
  );
}
