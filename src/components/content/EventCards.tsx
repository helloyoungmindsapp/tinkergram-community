"use client";

import Link from "next/link";
import { ChallengeCover } from "@/components/content/Covers";
import { useNow } from "@/components/content/LiveStatus";
import { RegisterButton } from "@/components/membership/RegisterButton";
import { ArrowRight } from "@/components/ui/glyphs";
import { challengeHref, formatChallengeDate, statusAt, statusLine, type Challenge, type ChallengeStatus } from "@/content/challenges";

const STATUS_TONE: Record<ChallengeStatus, string> = { active: "bg-mint", upcoming: "bg-sky", completed: "bg-closed" };

/**
 * One event (challenge) as a poster card: artwork in a window frame with the live status, the hook,
 * period, prize and deadline, and a link to its own page. Status follows the dates in the visitor's
 * browser, so the card says "Completed" once the deadline passes without a rebuild.
 */
export function EventCard({ c, now, headingLevel = 3, tilt = 0 }: { c: Challenge; now: Date; headingLevel?: 2 | 3; tilt?: number }) {
  const s = statusAt(c, now);
  const H = `h${headingLevel}` as "h2" | "h3";
  const programme = c.programme ?? c.eyebrow;
  const register = s === "active" ? c.externalFormUrl : null;
  const period = c.periodLabel ?? (c.opens && c.closes ? `${formatChallengeDate(c.opens, { day: "numeric", month: "short" })} – ${formatChallengeDate(c.closes, { day: "numeric", month: "short" })}` : null);
  const facts = [
    period && { k: "Challenge period", short: "Period", v: period },
    c.reward && { k: "Prize", v: c.reward.headline.replace(/^Win\s+/i, "") },
    c.deadlineLabel && { k: "Deadline", v: c.deadlineLabel },
  ].filter(Boolean) as { k: string; short?: string; v: string }[];
  return (
    <article
      className="group relative flex h-full flex-col border-[3px] border-ink bg-white shadow-[5px_5px_0_var(--color-ink)] lg:shadow-[8px_8px_0_var(--color-ink)]"
      style={tilt ? { rotate: `${tilt}deg` } : undefined}
    >
      <div className="flex items-center justify-between gap-3 border-b-[3px] border-ink bg-sun px-3 py-1.5">
        <span className="tag truncate text-[12px]">{c.slug.replace(/-challenge$/, "")}.challenge</span>
        <span className={`tag shrink-0 border-2 border-ink px-2 py-0.5 text-[12px] ${STATUS_TONE[s]}`} aria-live="polite">
          {s === "completed" ? "Completed" : statusLine(c, now)}
        </span>
      </div>
      <div className={`relative aspect-[16/10] overflow-hidden border-b-[3px] border-ink`}>
        <ChallengeCover challenge={c} sizes="(min-width: 1024px) 600px, 100vw" />
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-7">
        {(programme || (s === "completed" && c.winner)) && (
          <p className="tag flex flex-wrap items-center gap-2 text-brand">
            {programme}
            {s === "completed" && c.winner && <span className="border-2 border-ink bg-sun px-1.5 py-0.5 text-[11px] text-ink">Winner announced</span>}
          </p>
        )}
        <H className="h-display mt-1.5 text-[1.75rem] min-[400px]:text-[2rem] sm:mt-2 sm:text-[2.5rem]">
          <Link href={challengeHref(c.slug)} className="after:absolute after:inset-0 after:content-['']">
            {c.title}
          </Link>
        </H>
        {c.slug === "the-2027-upgrade" && c.question && <p className="mt-1.5 text-[17px] leading-snug font-extrabold sm:mt-2 sm:text-[18px]">{c.question}</p>}
        <p className="mt-1.5 text-[15px] leading-relaxed text-ink/85 sm:mt-2 sm:text-[16px]">{c.intro}</p>
        {facts.length > 0 && (
          <dl className="mt-4 grid grid-cols-1 border-[3px] border-ink min-[420px]:grid-cols-3 sm:mt-5">
            {facts.map((f) => (
              // One line per fact on narrow phones; three columns from 420px.
              <div key={f.k} className="flex items-baseline justify-between gap-3 border-b-2 border-ink px-3 py-1.5 last:border-b-0 min-[420px]:block min-[420px]:border-r-[3px] min-[420px]:border-b-0 min-[420px]:py-2.5 min-[420px]:last:border-r-0">
                <dt className="tag shrink-0 text-[11px] text-ink/70">
                  {f.short ? (
                    <>
                      <span className="min-[420px]:hidden">{f.short}</span>
                      <span className="hidden min-[420px]:inline">{f.k}</span>
                    </>
                  ) : (
                    f.k
                  )}
                </dt>
                <dd className={`text-right font-display text-[14px] leading-tight font-extrabold min-[420px]:mt-0.5 min-[420px]:text-left min-[420px]:text-[15px] ${f.k === "Prize" ? "inline-block bg-sun px-1" : ""}`}>{f.v}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-4 sm:pt-6">
          {register ? (
            <>
              {/* Above the card's stretched link, so it opens the registration instead of the page. */}
              <RegisterButton url={register} programme={c.title} className="btn-primary relative z-10 px-6 py-3 text-[16px] uppercase">
                Register now
                <ArrowRight size={18} />
              </RegisterButton>
              <span aria-hidden className="inline-flex min-h-11 items-center gap-1.5 font-display text-[15px] font-extrabold uppercase underline decoration-[3px] underline-offset-4">
                Explore challenge
                <ArrowRight size={16} />
              </span>
            </>
          ) : (
            <span aria-hidden className="btn-primary px-6 py-3 text-[16px] uppercase">
              {s === "completed" ? "View challenge" : "Explore challenge"}
              <ArrowRight size={18} />
            </span>
          )}
        </div>
      </div>
    </article>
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
