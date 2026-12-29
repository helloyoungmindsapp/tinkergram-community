"use client";

import Link from "next/link";
import { ChallengeCover } from "@/components/content/Covers";
import { useNow } from "@/components/content/LiveStatus";
import { ArrowRight } from "@/components/ui/glyphs";
import { challengeHref, formatChallengeDate, statusAt, statusLine, type Challenge, type ChallengeStatus } from "@/content/challenges";

const STATUS_TONE: Record<ChallengeStatus, string> = { active: "bg-mint", upcoming: "bg-sky", completed: "bg-closed" };

/** The deadline on a card: the date in India, day first with the year, then the time as announced ("..., 11:00 PM IST"). */
function cardDeadline(c: Challenge): string | undefined {
  const time = c.deadlineLabel?.match(/, (\d{1,2}:\d{2} [AP]M IST)$/)?.[1];
  return c.closes && time ? `${formatChallengeDate(c.closes)}, ${time}` : c.deadlineLabel;
}

/** The illustrations drawn in code have this shape. */
const COVER_RATIO = 400 / 240;

/**
 * One challenge as a compact card: category and status, the whole poster in a small fixed-height frame (never cropped
 * or stretched), title, short description, prize and deadline. Everything else, the full-size poster and registration
 * are on the challenge's own page. Status follows the dates in the visitor's browser, so the card says "Completed"
 * once the deadline passes without a rebuild.
 */
export function EventCard({ c, now, headingLevel = 3 }: { c: Challenge; now: Date; headingLevel?: 2 | 3 }) {
  const s = statusAt(c, now);
  const H = `h${headingLevel}` as "h2" | "h3";
  const category = (c.programme ?? c.eyebrow ?? c.theme).replace(/^TinkerGram[\s|]+/, "");
  const ratio = c.artwork ? c.artwork.width / c.artwork.height : COVER_RATIO;
  const deadline = cardDeadline(c);
  const facts = [
    c.reward && { k: "Prize", v: c.reward.headline.replace(/^Win\s+/i, "") },
    deadline && { k: "Deadline", v: deadline },
  ].filter(Boolean) as { k: string; v: string }[];
  return (
    <article className="group relative flex h-full flex-col border-[3px] border-ink bg-white shadow-[5px_5px_0_var(--color-ink)]">
      <div className="flex items-center justify-between gap-3 border-b-[3px] border-ink bg-sun px-3 py-1.5">
        <span className="tag truncate text-[12px]">{category}</span>
        <span className={`tag shrink-0 border-2 border-ink px-2 py-0.5 text-[12px] ${STATUS_TONE[s]}`} aria-live="polite">
          {s === "completed" ? "Completed" : statusLine(c, now)}
        </span>
      </div>
      {/* Same frame on every card; --poster is the tallest a poster gets, and its width follows its own shape. */}
      <div data-poster className="bg-dots grid h-[158px] place-items-center border-b-[3px] border-ink bg-paper px-4 [--poster:134px] sm:h-[210px] sm:[--poster:182px] lg:h-[252px] lg:[--poster:220px]">
        <div className="overflow-hidden outline-2 outline-ink" style={{ width: `min(100%, calc(var(--poster) * ${ratio.toFixed(4)}))`, aspectRatio: ratio }}>
          <ChallengeCover challenge={c} sizes="(min-width: 640px) 360px, 240px" />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <H className="h-display text-[1.45rem] sm:text-[1.6rem]">
          <Link href={challengeHref(c.slug)} className="after:absolute after:inset-0 after:content-['']">
            {c.title}
          </Link>
        </H>
        <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-ink/85">{c.intro}</p>
        <div className="mt-auto pt-4">
          {facts.length > 0 && (
            <dl className="border-t-2 border-ink">
              {facts.map((f) => (
                <div key={f.k} className="flex items-baseline justify-between gap-3 border-b-2 border-ink py-1.5">
                  <dt className="tag shrink-0 text-[11px] text-ink/70">{f.k}</dt>
                  <dd className={`text-right font-display text-[14px] leading-tight font-extrabold ${f.k === "Prize" ? "bg-sun px-1" : ""}`}>{f.v}</dd>
                </div>
              ))}
            </dl>
          )}
          <span aria-hidden className="btn-primary mt-4 w-full justify-center px-5 py-2.5 text-[15px] uppercase">
            View challenge
            <ArrowRight size={17} />
          </span>
        </div>
      </div>
    </article>
  );
}

/** The one grid for challenge cards: one column on phones, two on tablets, three on desktops, equal heights in a row. */
export function ChallengeGrid({ list, now, headingLevel = 3 }: { list: Challenge[]; now: Date; headingLevel?: 2 | 3 }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
      {list.map((c) => (
        <li key={c.slug} className="min-w-0">
          <EventCard c={c} now={now} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}

/** The current events side by side (stacked on phones): open first, then coming soon. Completed ones live under Past Challenges on /challenges/. */
export function EventCards({ challenges, builtAt, headingLevel = 3 }: { challenges: Challenge[]; builtAt: string; headingLevel?: 2 | 3 }) {
  const now = useNow(builtAt);
  const order: Record<ChallengeStatus, number> = { active: 0, upcoming: 1, completed: 2 };
  const list = challenges.filter((c) => statusAt(c, now) !== "completed").sort((a, b) => order[statusAt(a, now)] - order[statusAt(b, now)]);
  if (!list.length)
    return (
      <div className="border-[3px] border-dashed border-ink bg-white p-6 sm:p-8">
        <p className="h-display text-[1.7rem]">The next challenge is on its way</p>
        <p className="mt-2 text-[17px]">
          Until then, see our{" "}
          <Link href="/challenges/#completed" className="link">
            past challenges
          </Link>
          .
        </p>
      </div>
    );
  return <ChallengeGrid list={list} now={now} headingLevel={headingLevel} />;
}
