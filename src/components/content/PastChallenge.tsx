import Link from "next/link";
import { ChallengeCover } from "@/components/content/Covers";
import { ChallengeStatusPill } from "@/components/content/LiveStatus";
import { ShareBar } from "@/components/content/ShareBar";
import { WinnerShowcase } from "@/components/content/WinnerShowcase";
import { Edge } from "@/components/ui/Kit";
import { ArrowLeft, ArrowRight } from "@/components/ui/glyphs";
import { challengeHref, challenges, newestFirst, statusAt, type Challenge } from "@/content/challenges";

/** Page of a completed challenge from the archive: what it was, its details, and its winner. Nothing to enter. */
export function PastChallenge({ challenge: c, builtAt }: { challenge: Challenge; builtAt: string }) {
  const others = challenges.filter((o) => o.slug !== c.slug && statusAt(o, new Date(builtAt)) === "completed").sort(newestFirst).slice(0, 3);
  const facts = [
    c.reward && { label: "Cash prize", value: c.reward.headline.replace(/^Win\s+/i, "") },
    c.ageGroup && { label: "Age group", value: c.ageGroup },
    c.tools && { label: "Tools", value: c.tools },
    c.mode && { label: "Submission mode", value: c.mode },
    c.deadlineLabel && { label: "Submission deadline", value: c.deadlineLabel },
    c.eyebrow && { label: "Category", value: c.eyebrow.replace(/^TinkerGram\s+/, "") },
  ].filter(Boolean) as { label: string; value: string }[];
  const square = c.artwork && c.artwork.width / c.artwork.height < 1.2;
  return (
    <article>
      <header className="relative overflow-hidden bg-sun">
        <div className="container-page grid items-center gap-6 pt-6 pb-12 sm:gap-10 sm:pt-10 sm:pb-16 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <div className="min-w-0">
            <Link href="/challenges/#completed" className="-my-2 inline-flex min-h-11 items-center gap-2 font-display text-[15px] font-extrabold underline decoration-[3px] underline-offset-4">
              <ArrowLeft size={16} />
              Past Challenges
            </Link>
            <div className="mt-3 flex flex-wrap items-center gap-3 sm:mt-5">
              <ChallengeStatusPill challenge={c} builtAt={builtAt} />
              {c.eyebrow && <span className="tag text-[13px]">{c.eyebrow}</span>}
            </div>
            <h1 className="h-display mt-4 text-[2.3rem] min-[375px]:text-[2.6rem] sm:text-[4rem]">{c.title}</h1>
            {c.question && <p className="mt-3 font-display text-[1.25rem] leading-tight font-extrabold text-brand sm:text-[1.6rem]">{c.question}</p>}
            {(c.welcome ?? [c.intro]).map((p) => (
              <p key={p} className="mt-3 max-w-xl text-[16px] leading-relaxed font-semibold text-ink/85 sm:text-[18px]">
                {p}
              </p>
            ))}
          </div>
          <div className={`mx-auto w-full min-w-0 border-[3px] border-ink bg-white shadow-[6px_6px_0_var(--color-ink)] lg:shadow-[10px_10px_0_var(--color-brand)] ${square ? "max-w-[30rem]" : ""}`} style={c.artwork && { aspectRatio: `${c.artwork.width} / ${c.artwork.height}` }}>
            <ChallengeCover challenge={c} eager sizes="(min-width: 1024px) 560px, 100vw" />
          </div>
        </div>
        <Edge color="text-white" className="absolute inset-x-0 bottom-0" />
      </header>

      <section aria-labelledby="details" className="bg-white py-8 sm:py-12">
        <div className="container-page">
          <h2 id="details" className="h-display text-[1.7rem] sm:text-[2.4rem]">
            Challenge details
          </h2>
          <dl className="mt-4 grid border-[3px] border-ink shadow-[4px_4px_0_var(--color-ink)] sm:mt-6 sm:flex sm:flex-wrap">
            {facts.map((f) => (
              <div key={f.label} className="flex items-baseline justify-between gap-4 border-b-2 border-ink px-4 py-2.5 last:border-b-0 sm:block sm:flex-1 sm:basis-36 sm:border-r-2 sm:border-b-0 sm:py-4 sm:last:border-r-0">
                <dt className="tag shrink-0 text-[12px] text-brand">{f.label}</dt>
                <dd className="text-right font-display text-[16px] leading-tight font-extrabold sm:mt-1 sm:text-left sm:text-[18px]">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {c.winner && <WinnerShowcase winner={c.winner} />}

      <section aria-label="More" className="bg-paper py-8 sm:py-14">
        <div className="container-page grid gap-8 lg:grid-cols-2">
          <div>
            <p className="tag mb-3">Share this challenge</p>
            <ShareBar path={challengeHref(c.slug)} title={c.title} />
          </div>
          <nav aria-label="Challenges" className="grid content-start gap-3">
            {others.map((o) => (
              <Link key={o.slug} href={challengeHref(o.slug)} className="group flex min-h-12 items-center justify-between gap-4 border-[3px] border-ink bg-white px-4 py-3 font-display text-[17px] font-extrabold shadow-[4px_4px_0_var(--color-ink)]">
                {o.title}
                <ArrowRight size={18} className="shrink-0 transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
            <Link href="/challenges/" className="btn-indigo justify-self-start px-6 py-3 text-[16px]">
              See all challenges
            </Link>
          </nav>
        </div>
      </section>
    </article>
  );
}
