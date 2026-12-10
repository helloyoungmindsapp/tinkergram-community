import Link from "next/link";
import { challengeHref, formatChallengeDate, statusAt, type Challenge } from "@/content/challenges";
import { ArrowRight, Calendar, Flag, Trophy, Users } from "@/components/ui/glyphs";
import { ChallengeCover } from "./Covers";
import { ChallengeStatusPill } from "./LiveStatus";
import { StatusBadge } from "./StatusBadge";

const ACCENTS = {
  indigo: { dot: "bg-brand", step: "bg-brand text-white", cta: "btn-indigo" },
  sun: { dot: "bg-sun-dark", step: "bg-sun text-brand-night", cta: "btn-primary" },
} as const;

/**
 * Challenge card: the whole card opens the challenge's own page. Optional details (age group, difficulty,
 * deadline) appear only when the challenge defines them.
 */
export function ChallengeCard({ challenge, headingLevel = 3, builtAt = new Date().toISOString() }: { challenge: Challenge; headingLevel?: 2 | 3; builtAt?: string }) {
  const a = ACCENTS[challenge.accent];
  const H = headingLevel === 2 ? "h2" : "h3";
  const done = statusAt(challenge, new Date(builtAt)) === "completed";
  const short = { day: "numeric", month: "short" } as const;
  const meta = [
    challenge.opens && challenge.closes && {
      icon: Calendar,
      text: `${formatChallengeDate(challenge.opens, short)} – ${formatChallengeDate(challenge.closes, short)}`,
    },
    challenge.reward && { icon: Trophy, text: challenge.reward.headline },
    challenge.ageGroup && { icon: Users, text: challenge.ageGroup },
    challenge.difficulty && { icon: Flag, text: challenge.difficulty },
  ].filter(Boolean) as { icon: typeof Users; text: string }[];

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[1.75rem] bg-white ring-1 ring-brand-line transition duration-300 ease-out focus-within:ring-2 focus-within:ring-brand hover:-translate-y-1.5 hover:shadow-[0_28px_50px_-30px_rgba(36,37,90,0.55)] hover:ring-brand/25">
      <div className={`relative aspect-[16/10] overflow-hidden ${done ? "grayscale-[35%]" : ""}`}>
        <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]">
          <ChallengeCover challenge={challenge} />
        </div>
        <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-4 sm:p-5">
          <StatusBadge tone="plain" className="tracking-[0.06em] uppercase">{challenge.theme}</StatusBadge>
          <ChallengeStatusPill challenge={challenge} builtAt={builtAt} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <H className="font-display text-[1.75rem] leading-tight font-extrabold tracking-[-0.005em] text-brand sm:text-[2rem]">
          <Link href={challengeHref(challenge.slug)} className="outline-none after:absolute after:inset-0 after:z-10 after:content-['']">
            {challenge.title}
          </Link>
        </H>
        <p className="mt-3 flex-1 text-[16px] leading-relaxed text-brand-ink/85">{challenge.intro}</p>

        {meta.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {meta.map(({ icon: Icon, text }) => (
              <li key={text} className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-sm font-bold text-brand">
                <Icon size={15} />
                {text}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-4 border-t border-dashed border-brand-line pt-5">
          <ol aria-label="Challenge steps" className="flex items-center gap-2 text-sm font-bold text-brand-ink">
            {challenge.steps.map((s, i) => (
              <li key={s} className="flex items-center gap-2">
                <span aria-hidden className={`grid h-6 w-6 place-items-center rounded-full text-xs font-black ${a.step}`}>{i + 1}</span>
                {s}
                {i < challenge.steps.length - 1 && <span aria-hidden className="ml-0.5 text-brand-line">—</span>}
              </li>
            ))}
          </ol>
          <span aria-hidden className={`${done ? "btn-secondary" : a.cta} pointer-events-none shrink-0 whitespace-nowrap`}>
            {done ? "See the challenge" : "Explore Challenge"}
            <ArrowRight size={18} className="transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
}
