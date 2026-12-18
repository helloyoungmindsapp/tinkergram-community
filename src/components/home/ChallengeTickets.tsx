"use client";

import Link from "next/link";
import { ChallengeCover } from "@/components/content/Covers";
import { useNow } from "@/components/content/LiveStatus";
import { ArrowRight } from "@/components/ui/glyphs";
import { challengeHref, formatChallengeDate, statusAt, statusLine, type Challenge, type ChallengeStatus } from "@/content/challenges";

const STUB: Record<ChallengeStatus, string> = { active: "bg-mint", upcoming: "bg-sky", completed: "bg-closed" };
const ORDER: Record<ChallengeStatus, number> = { active: 0, upcoming: 1, completed: 2 };

/** One challenge as a ticket: cover, title and steps on the left, a tear-off stub with the live status on the right. */
export function ChallengeTicket({ challenge: c, now, headingLevel = 3 }: { challenge: Challenge; now: Date; headingLevel?: 2 | 3 }) {
  const s = statusAt(c, now);
  const H = `h${headingLevel}` as "h2" | "h3";
  const dates = c.opens && c.closes ? `${formatChallengeDate(c.opens, { day: "numeric", month: "short" })} – ${formatChallengeDate(c.closes, { day: "numeric", month: "short" })}` : null;
  return (
    <article className="group relative flex flex-col border-[3px] border-ink bg-white shadow-[5px_5px_0_var(--color-ink)] sm:flex-row lg:shadow-[8px_8px_0_var(--color-ink)]">
      <div className="relative aspect-[16/9] shrink-0 overflow-hidden border-b-[3px] border-ink sm:aspect-auto sm:w-[38%] sm:border-r-[3px] sm:border-b-0">
        <ChallengeCover challenge={c} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
        <p className="tag text-brand">{c.theme}</p>
        <H className="h-display mt-2 text-[1.9rem] sm:text-[2.2rem]">
          <Link href={challengeHref(c.slug)} className="after:absolute after:inset-0 after:content-['']">
            {c.title}
          </Link>
        </H>
        <p className="mt-2 text-[16px] leading-relaxed text-ink/85">{c.intro}</p>
        <ol className="mt-4 flex flex-wrap gap-2" aria-label="Steps">
          {c.steps.map((step, i) => (
            <li key={step} className="tag flex items-center gap-1.5 border-2 border-ink bg-paper px-2 py-1 text-[12px]">
              <span aria-hidden className="grid size-5 place-items-center bg-ink text-[11px] text-sun">{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
        <span aria-hidden className="mt-5 inline-flex items-center gap-2 font-display text-[17px] font-extrabold underline decoration-sun decoration-[4px] underline-offset-[6px] group-hover:decoration-ink">
          Explore challenge <ArrowRight size={18} />
        </span>
      </div>
      {/* the stub */}
      <div className={`relative flex shrink-0 flex-row items-center justify-between gap-3 border-t-[3px] border-dashed border-ink px-5 py-3.5 sm:w-36 sm:flex-col sm:justify-center sm:border-t-0 sm:border-l-[3px] sm:px-3 sm:text-center ${STUB[s]}`}>
        <span aria-hidden className="absolute -top-[11px] -left-[11px] hidden size-5 rounded-full border-[3px] border-ink bg-paper sm:block" />
        <span aria-hidden className="absolute -bottom-[11px] -left-[11px] hidden size-5 rounded-full border-[3px] border-ink bg-paper sm:block" />
        <div>
          <p className="tag text-[11px] text-ink/75">Status</p>
          <p className="h-display mt-1 text-[1.2rem] sm:text-[1.35rem]" aria-live="polite">
            {statusLine(c, now)}
          </p>
          {dates && <p className="mt-1 text-[13px] font-bold">{dates}</p>}
        </div>
        {c.reward && (
          <p className="tag border-2 border-ink bg-sun px-2 py-1 text-[13px] whitespace-nowrap sm:mt-3 sm:-rotate-3">{c.reward.headline}</p>
        )}
      </div>
    </article>
  );
}

/**
 * Challenge tickets, open first. Statuses follow the dates by the visitor's clock (the first render uses
 * the build time so it matches the exported HTML). `hideClosed` drops finished challenges on its own.
 */
export function ChallengeTickets({ challenges, builtAt, hideClosed = true, headingLevel = 3 }: { challenges: Challenge[]; builtAt: string; hideClosed?: boolean; headingLevel?: 2 | 3 }) {
  const now = useNow(builtAt);
  const list = challenges
    .filter((c) => !hideClosed || statusAt(c, now) !== "completed")
    .sort((a, b) => ORDER[statusAt(a, now)] - ORDER[statusAt(b, now)]);
  if (!list.length) return null;
  return (
    <ul className="grid gap-8 sm:gap-10">
      {list.map((c, i) => (
        <li key={c.slug} className={i % 2 ? "lg:ml-16 lg:rotate-[0.6deg]" : "lg:mr-16 lg:-rotate-[0.6deg]"}>
          <ChallengeTicket challenge={c} now={now} headingLevel={headingLevel} />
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
