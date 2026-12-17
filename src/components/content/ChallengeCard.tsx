import Link from "next/link";
import { challengeHref, formatChallengeDate, statusAt, type Challenge } from "@/content/challenges";
import { ArrowRight } from "@/components/ui/glyphs";
import { ChallengeCover } from "./Covers";
import { ChallengeStatusPill } from "./LiveStatus";
import { RewardTag } from "@/components/ui/Kit";

/**
 * A challenge as a spec-sheet row: the cover on the left, the brief on the right. The whole row opens the
 * challenge's page. Optional details (age group, difficulty, reward) appear only when they are filled in.
 */
export function ChallengeCard({ challenge, headingLevel = 3, builtAt = new Date().toISOString() }: { challenge: Challenge; headingLevel?: 2 | 3; builtAt?: string }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  const done = statusAt(challenge, new Date(builtAt)) === "completed";
  const short = { day: "numeric", month: "short" } as const;
  const meta = [
    challenge.opens && challenge.closes && `${formatChallengeDate(challenge.opens, short)} – ${formatChallengeDate(challenge.closes, short)}`,
    challenge.ageGroup,
    challenge.difficulty,
  ].filter(Boolean) as string[];

  return (
    <article className="group relative grid overflow-hidden rounded-xl border-2 border-brand bg-white transition-[transform,box-shadow] duration-200 focus-within:shadow-[6px_6px_0_var(--color-sun)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--color-sun)] md:grid-cols-[0.95fr_1.05fr]">
      <div className={`relative aspect-[16/10] overflow-hidden border-b-2 border-brand md:aspect-auto md:min-h-[22rem] md:border-r-2 md:border-b-0 ${done ? "grayscale-[40%]" : ""}`}>
        <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.03]">
          <ChallengeCover challenge={challenge} />
        </div>
      </div>

      <div className="flex flex-col p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <ChallengeStatusPill challenge={challenge} builtAt={builtAt} />
          {challenge.reward && <RewardTag>{challenge.reward.headline}</RewardTag>}
          <span className="tag text-brand-muted">{challenge.theme}</span>
        </div>
        <H className="h-display mt-[15px] text-[clamp(1.6rem,2.6vw,2.1rem)] leading-[1.08] tracking-[-0.7px] text-brand">
          <Link href={challengeHref(challenge.slug)} className="outline-none after:absolute after:inset-0 after:z-10 after:content-['']">
            {challenge.title}
          </Link>
        </H>
        {challenge.question && <p className="mt-2 font-display text-lg font-semibold text-brand-ink">{challenge.question}</p>}
        <p className={`mt-3 flex-1 text-[16px] leading-relaxed text-brand-ink/80 ${challenge.question ? "hidden sm:block" : ""}`}>{challenge.intro}</p>

        {meta.length > 0 && (
          <p className="tag mt-4 flex flex-wrap sm:mt-6 gap-x-4 gap-y-1 text-brand">
            {meta.map((m, i) => (
              <span key={m} className="flex items-center gap-4">
                {i > 0 && <span aria-hidden className="text-brand-line">/</span>}
                {m}
              </span>
            ))}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t-2 sm:mt-6 border-dashed border-brand-line pt-5">
          <ol aria-label="Challenge steps" className="tag flex flex-wrap items-center gap-x-3 gap-y-1 text-brand-muted">
            {challenge.steps.map((s, i) => (
              <li key={s} className="flex items-center gap-3">
                <span>
                  <span className="text-brand">{String(i + 1).padStart(2, "0")}</span> {s}
                </span>
                {i < challenge.steps.length - 1 && <span aria-hidden>→</span>}
              </li>
            ))}
          </ol>
          <span aria-hidden className="inline-flex items-center gap-2 font-extrabold text-brand">
            {done ? "See the challenge" : "Explore challenge"}
            <span className="grid size-9 place-items-center rounded-lg border-2 border-brand-night bg-sun text-brand-night transition-transform group-hover:translate-x-1">
              <ArrowRight size={18} />
            </span>
          </span>
        </div>
      </div>
    </article>
  );
}
