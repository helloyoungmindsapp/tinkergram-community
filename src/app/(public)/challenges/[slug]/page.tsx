import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChallengeCard } from "@/components/content/ChallengeCard";
import { ChallengeCover } from "@/components/content/Covers";
import { ShareBar } from "@/components/content/ShareBar";
import { ChallengeStatusPill, WhenStatus } from "@/components/content/LiveStatus";
import { MissionChallenge } from "@/components/content/MissionChallenge";
import { PopupLink } from "@/components/join/Popups";
import { ArrowLeft, Bulb, Check, Shield, Upload } from "@/components/ui/glyphs";
import { CropMarks, Ruler, Tag } from "@/components/ui/Kit";
import { challengeHref, challenges, formatChallengeDate, getChallenge, statusAt } from "@/content/challenges";
import { COMMUNITY_GUIDELINES, SUBMISSION_STEPS } from "@/content/guidelines";

export const dynamicParams = false;

export function generateStaticParams() {
  return challenges.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = getChallenge((await params).slug);
  if (!c) return {};
  return {
    title: `${c.title} · Challenge`,
    description: c.intro,
    alternates: { canonical: challengeHref(c.slug) },
    openGraph: { title: `${c.title} — a TinkerGram challenge`, description: c.intro, url: challengeHref(c.slug), type: "article" },
  };
}

export default async function ChallengePage({ params }: { params: Promise<{ slug: string }> }) {
  const c = getChallenge((await params).slug);
  if (!c) notFound();
  const builtAt = new Date().toISOString();
  if (c.missions) return <MissionChallenge challenge={c} builtAt={builtAt} />;
  const others = challenges.filter((o) => o.slug !== c.slug && statusAt(o, new Date(builtAt)) !== "completed").slice(0, 2);
  const facts = [
    c.opens && { label: "Opens", value: formatChallengeDate(c.opens) },
    c.closes && { label: "Closes", value: formatChallengeDate(c.closes) },
    c.ageGroup && { label: "Suggested age", value: c.ageGroup },
    c.difficulty && { label: "Difficulty", value: c.difficulty },
    { label: "Steps", value: c.steps.join(" → ") },
  ].filter(Boolean) as { label: string; value: string }[];

  const submit = (className: string) => (
    <WhenStatus challenge={c} builtAt={builtAt} is={["active"]}>
      <PopupLink kind="idea" challenge={c.slug} href="/submit-idea/" className={className}>
        <Bulb size={20} />
        Submit Your Idea
      </PopupLink>
    </WhenStatus>
  );
  let n = 0;
  const idx = () => String(++n).padStart(2, "0");

  return (
    <article>
      {/* Hero */}
      <header className="blueprint relative overflow-hidden">
        <div className="container-page relative grid items-center gap-9 pt-8 pb-14 sm:gap-14 sm:pt-12 sm:pb-20 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            <Link href="/activities/#challenges" className="-my-2 inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-white/75 hover:text-white">
              <ArrowLeft size={16} />
              All challenges
            </Link>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <ChallengeStatusPill challenge={c} builtAt={builtAt} />
              <span className="tag text-white/70">{c.theme}</span>
            </div>
            <h1 className="h-display mt-5 text-[2.9rem] leading-[0.96] sm:text-6xl lg:text-[4.6rem]">{c.title}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/80 sm:text-xl">{c.intro}</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              {submit("btn-primary px-7 py-3.5 text-base")}
              <a href="#brief" className="btn-light px-6 py-3 text-base">
                Read the brief
              </a>
              {c.resourcesUrl && (
                <a href={c.resourcesUrl} target="_blank" rel="noopener noreferrer" className="btn-light px-6 py-3 text-base">
                  Challenge resources
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </div>
          </div>
          <CropMarks light className="mx-3 sm:mx-0">
            <div className="aspect-[16/11] overflow-hidden rounded-md">
              <ChallengeCover challenge={c} eager />
            </div>
          </CropMarks>
        </div>
        <Ruler light className="absolute inset-x-0 bottom-0" />
      </header>

      {/* The brief */}
      <div id="brief" className="bg-grid bg-white">
        <div className="container-page grid gap-10 py-12 sm:gap-14 sm:py-24 lg:grid-cols-[1fr_21rem] lg:gap-16">
          <div className="min-w-0 space-y-16">
            {c.opportunity && (
              <section aria-labelledby="opportunity">
                <Tag index={idx()}>The problem</Tag>
                <h2 id="opportunity" className="h-display mt-3 text-[2.2rem] leading-tight text-brand sm:text-[2.6rem]">The problem worth solving</h2>
                <p className="mt-4 text-lg leading-relaxed text-brand-ink/85">{c.opportunity}</p>
              </section>
            )}

            <section aria-labelledby="mission">
              <Tag index={idx()}>Your mission</Tag>
              <h2 id="mission" className="h-display mt-3 text-[2.2rem] leading-tight text-brand sm:text-[2.6rem]">Three steps, your way</h2>
              <ol className="mt-8 grid border-2 border-brand sm:grid-cols-3">
                {c.steps.map((s, i) => (
                  <li key={s} className={`bg-white p-6 ${i > 0 ? "border-t-2 border-brand sm:border-t-0 sm:border-l-2" : ""}`}>
                    <span className="tag text-brand-muted">Step {String(i + 1).padStart(2, "0")}</span>
                    <p className="h-display mt-3 text-[1.8rem] leading-none text-brand">{s}</p>
                  </li>
                ))}
              </ol>
              {c.tasks && c.tasks.length > 0 && (
                <ul className="mt-7 space-y-3">
                  {c.tasks.map((t) => (
                    <li key={t} className="flex gap-3 text-[16.5px] leading-relaxed text-brand-ink/90">
                      <Check size={20} className="mt-0.5 shrink-0 text-brand" />
                      {t}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section aria-labelledby="how-to-submit">
              <Tag index={idx()}>How to submit</Tag>
              <h2 id="how-to-submit" className="h-display mt-3 text-[2.2rem] leading-tight text-brand sm:text-[2.6rem]">Send it in</h2>
              <ol className="mt-8 border-t-2 border-brand">
                {SUBMISSION_STEPS.map((s, i) => (
                  <li key={s.title} className="grid grid-cols-[2.75rem_1fr] gap-x-4 border-b border-brand-line py-5">
                    <span aria-hidden className="grid size-9 place-items-center rounded-full border-2 border-brand-night bg-sun font-mono text-sm font-bold text-brand-night">
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-lg font-extrabold text-brand-ink">{s.title}</p>
                      <p className="mt-0.5 leading-relaxed text-brand-ink/75">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-8">{submit("btn-primary px-6 py-3 text-base")}</div>
            </section>

            <section aria-labelledby="guidelines">
              <Tag index={idx()}>Rules</Tag>
              <h2 id="guidelines" className="h-display mt-3 text-[2.2rem] leading-tight text-brand sm:text-[2.6rem]">Rules and guidelines</h2>
              <ul className="mt-6 space-y-3">
                {[...(c.rules ?? []), ...COMMUNITY_GUIDELINES].map((r) => (
                  <li key={r} className="flex gap-3 text-[16.5px] leading-relaxed text-brand-ink/90">
                    <Shield size={20} className="mt-0.5 shrink-0 text-brand" />
                    {r}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-[15px] text-brand-muted">
                The full rules are in the <Link href="/terms/" className="link">Terms and Conditions</Link>.
              </p>
            </section>
          </div>

          {/* Spec sheet */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="overflow-hidden rounded-xl border-2 border-brand bg-white shadow-[6px_6px_0_var(--color-brand)]">
              <div className="blueprint flex items-center justify-between px-5 py-3.5">
                <h2 className="tag text-sun">At a glance</h2>
                <ChallengeStatusPill challenge={c} builtAt={builtAt} />
              </div>
              <dl className="divide-y divide-brand-line px-5">
                {facts.map(({ label, value }) => (
                  <div key={label} className="py-3.5">
                    <dt className="tag text-brand-muted">{label}</dt>
                    <dd className="mt-1 font-extrabold text-brand">{value}</dd>
                  </div>
                ))}
              </dl>
              <WhenStatus challenge={c} builtAt={builtAt} is={["active"]}>
                <div className="grid gap-3 border-t-2 border-dashed border-brand-line p-5">
                  {submit("btn-primary w-full py-3")}
                  <p className="flex items-start gap-2 text-sm text-brand-muted">
                    <Upload size={16} className="mt-0.5 shrink-0" />
                    Add a drawing, photo or document if you have one.
                  </p>
                </div>
              </WhenStatus>
            </div>
            <div className="mt-8">
              <p className="tag text-brand-muted">Share this challenge</p>
              <div className="mt-3">
                <ShareBar path={challengeHref(c.slug)} title={c.title} />
              </div>
            </div>
          </aside>
        </div>
      </div>

      {others.length > 0 && (
        <section aria-labelledby="more" className="border-t-2 border-brand bg-paper">
          <div className="container-page section-y">
            <Tag index="→">Keep going</Tag>
            <h2 id="more" className="h-display mt-3 text-4xl text-brand sm:text-5xl">More challenges</h2>
            <div className="mt-10 grid gap-8">
              {others.map((o) => (
                <ChallengeCard key={o.slug} challenge={o} builtAt={builtAt} />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
