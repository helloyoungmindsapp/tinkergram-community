"use client";

import Link from "next/link";
import { ChallengeCover } from "@/components/content/Covers";
import { useNow } from "@/components/content/LiveStatus";
import { ArrowRight } from "@/components/ui/glyphs";
import { challengeHref, formatChallengeDate, statusAt, statusLine, type Challenge, type ChallengeStatus } from "@/content/challenges";

const STATUS_TONE: Record<ChallengeStatus, string> = { active: "bg-mint", upcoming: "bg-sky", completed: "bg-closed" };

/**
 * One event (challenge) as a poster card: artwork in a window frame with the live status, the hook,
 * period, prize and deadline, and a link to its own page. Status follows the dates in the visitor's
 * browser, so the card says "Closed" once the deadline passes without a rebuild.
 */
export function EventCard({ c, now, headingLevel = 3, tilt = 0 }: { c: Challenge; now: Date; headingLevel?: 2 | 3; tilt?: number }) {
  const s = statusAt(c, now);
  const H = `h${headingLevel}` as "h2" | "h3";
  const programme = c.programme ?? c.eyebrow;
  const period = c.periodLabel ?? (c.opens && c.closes ? `${formatChallengeDate(c.opens, { day: "numeric", month: "short" })} – ${formatChallengeDate(c.closes, { day: "numeric", month: "short" })}` : null);
  const facts = [
    period && { k: "Challenge period", v: period },
    c.reward && { k: "Prize", v: c.reward.headline.replace(/^Win\s+/i, "") },
    c.deadlineLabel && { k: "Deadline", v: c.deadlineLabel },
  ].filter(Boolean) as { k: string; v: string }[];
  return (
    <article
      className="group relative flex h-full flex-col border-[3px] border-ink bg-white shadow-[5px_5px_0_var(--color-ink)] lg:shadow-[8px_8px_0_var(--color-ink)]"
      style={tilt ? { rotate: `${tilt}deg` } : undefined}
    >
      <div className="flex items-center justify-between gap-3 border-b-[3px] border-ink bg-sun px-3 py-1.5">
        <span className="tag truncate text-[12px]">{c.slug}.challenge</span>
        <span className={`tag shrink-0 border-2 border-ink px-2 py-0.5 text-[12px] ${STATUS_TONE[s]}`} aria-live="polite">
          {s === "completed" ? "Closed" : statusLine(c, now)}
        </span>
      </div>
      <div className={`relative aspect-[16/10] overflow-hidden border-b-[3px] border-ink ${s === "completed" ? "grayscale-[50%]" : ""}`}>
        <ChallengeCover challenge={c} sizes="(min-width: 1024px) 600px, 100vw" />
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-7">
        {programme && <p className="tag text-brand">{programme}</p>}
        <H className="h-display mt-2 text-[2rem] sm:text-[2.5rem]">
          <Link href={challengeHref(c.slug)} className="after:absolute after:inset-0 after:content-['']">
            {c.title}
          </Link>
        </H>
        {c.slug === "the-2027-upgrade" && c.question && <p className="mt-2 text-[18px] leading-snug font-extrabold">{c.question}</p>}
        <p className="mt-2 text-[16px] leading-relaxed text-ink/85">{c.intro}</p>
        {facts.length > 0 && (
          <dl className="mt-5 grid grid-cols-1 border-[3px] border-ink min-[420px]:grid-cols-3">
            {facts.map((f) => (
              <div key={f.k} className="border-b-[3px] border-ink px-3 py-2.5 last:border-b-0 min-[420px]:border-r-[3px] min-[420px]:border-b-0 min-[420px]:last:border-r-0">
                <dt className="tag text-[11px] text-ink/70">{f.k}</dt>
                <dd className={`mt-0.5 font-display text-[15px] leading-tight font-extrabold ${f.k === "Prize" ? "inline-block bg-sun px-1" : ""}`}>{f.v}</dd>
              </div>
            ))}
          </dl>
        )}
        <span aria-hidden className="btn-primary mt-6 self-start px-6 py-3 text-[16px] uppercase">
          Explore challenge
          <ArrowRight size={18} />
        </span>
      </div>
    </article>
  );
}

/** The events side by side (stacked on phones): open ones first, then coming soon, then closed. */
export function EventCards({ challenges, builtAt, headingLevel = 3 }: { challenges: Challenge[]; builtAt: string; headingLevel?: 2 | 3 }) {
  const now = useNow(builtAt);
  const order: Record<ChallengeStatus, number> = { active: 0, upcoming: 1, completed: 2 };
  const list = [...challenges].sort((a, b) => order[statusAt(a, now)] - order[statusAt(b, now)]);
  return (
    <ul className="grid gap-8 lg:grid-cols-2 lg:gap-10">
      {list.map((c, i) => (
        <li key={c.slug} className="min-w-0">
          <EventCard c={c} now={now} headingLevel={headingLevel} tilt={i % 2 ? 0.6 : -0.6} />
        </li>
      ))}
    </ul>
  );
}

/** "2 open now" for the challenges poster, by the visitor's clock. */
export function OpenCount({ challenges, builtAt }: { challenges: Challenge[]; builtAt: string }) {
  const now = useNow(builtAt);
  const open = challenges.filter((c) => statusAt(c, now) === "active").length;
  const soon = challenges.filter((c) => statusAt(c, now) === "upcoming").length;
  return (
    <span aria-live="polite">
      {open ? `${open} open now` : soon ? `${soon} coming soon` : "New ones soon"}
    </span>
  );
}
