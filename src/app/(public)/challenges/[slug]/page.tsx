import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChallengeCard } from "@/components/content/ChallengeCard";
import { ChallengeCover } from "@/components/content/Covers";
import { ShareBar } from "@/components/content/ShareBar";
import { ChallengeStatusPill, WhenStatus } from "@/components/content/LiveStatus";
import { MissionChallenge } from "@/components/content/MissionChallenge";
import { PopupLink } from "@/components/join/Popups";
import { ArrowLeft, Bulb, Check, Flag, Shield, Upload, Users } from "@/components/ui/glyphs";
import { challengeHref, challenges, getChallenge, statusAt } from "@/content/challenges";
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

const STEP_STYLE = ["bg-sun text-brand-night", "bg-brand text-white", "bg-white text-brand ring-2 ring-brand"];

export default async function ChallengePage({ params }: { params: Promise<{ slug: string }> }) {
  const c = getChallenge((await params).slug);
  if (!c) notFound();
  const builtAt = new Date().toISOString();
  if (c.missions) return <MissionChallenge challenge={c} builtAt={builtAt} />;
  const others = challenges.filter((o) => o.slug !== c.slug && statusAt(o, new Date(builtAt)) !== "completed").slice(0, 2);
  const facts = [
    c.ageGroup && { icon: Users, label: "Suggested age", value: c.ageGroup },
    c.difficulty && { icon: Flag, label: "Difficulty", value: c.difficulty },
  ].filter(Boolean) as { icon: typeof Flag; label: string; value: string }[];

  const submit = (className: string) => (
    <WhenStatus challenge={c} builtAt={builtAt} is={["active"]}>
      <PopupLink kind="idea" challenge={c.slug} href="/submit-idea/" className={className}>
        <Bulb size={20} />
        Submit Your Idea
      </PopupLink>
    </WhenStatus>
  );

  return (
    <article>
      {/* Hero */}
      <header className="relative overflow-hidden bg-paper">
        <div aria-hidden className="bg-dots absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_80%)] opacity-70" />
        <div className="container-page relative grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <div>
            <Link href="/challenges/" className="-my-2 inline-flex items-center gap-1.5 py-2.5 text-sm font-extrabold text-brand-muted hover:text-brand">
              <ArrowLeft size={16} />
              All challenges
            </Link>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <ChallengeStatusPill challenge={c} builtAt={builtAt} />
              <span className="chip">{c.theme}</span>
            </div>
            <h1 className="mt-5 font-display text-[2.7rem] leading-[1.02] font-extrabold tracking-[-0.005em] text-brand sm:text-6xl lg:text-[4.2rem]">
              {c.title}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-brand-ink/90 sm:text-xl">{c.intro}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              {submit("btn-primary px-7 py-3.5 text-base")}
              {c.resourcesUrl && (
                <a href={c.resourcesUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary px-6 py-3 text-base">
                  Challenge resources
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </div>
          </div>
          <div className="relative">
            <div aria-hidden className="absolute -right-3 -bottom-3 h-full w-full rounded-[2rem] bg-sun" />
            <div className="relative aspect-[16/11] overflow-hidden rounded-[2rem] ring-1 ring-brand-line">
              <ChallengeCover challenge={c} eager />
            </div>
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="container-page grid gap-12 py-14 sm:py-16 lg:grid-cols-[1fr_20rem] lg:gap-16">
        <div className="min-w-0 space-y-14">
          {c.opportunity && (
            <section aria-labelledby="opportunity">
              <h2 id="opportunity" className="font-display text-3xl font-extrabold text-brand">The problem worth solving</h2>
              <p className="mt-4 text-lg leading-relaxed text-brand-ink/90">{c.opportunity}</p>
            </section>
          )}

          <section aria-labelledby="mission">
            <h2 id="mission" className="font-display text-3xl font-extrabold text-brand">Your mission</h2>
            <p className="mt-3 text-lg leading-relaxed text-brand-ink/85">This challenge has three steps.</p>
            <ol className="mt-6 grid gap-4 sm:grid-cols-3">
              {c.steps.map((s, i) => (
                <li key={s} className="relative rounded-2xl border border-brand-line bg-white p-5">
                  <span aria-hidden className={`grid size-10 place-items-center rounded-full font-display text-lg font-black ${STEP_STYLE[i]}`}>{i + 1}</span>
                  <p className="mt-4 font-display text-2xl font-bold text-brand">{s}</p>
                </li>
              ))}
            </ol>
            {c.tasks && c.tasks.length > 0 && (
              <ul className="mt-6 space-y-3">
                {c.tasks.map((t) => (
                  <li key={t} className="flex gap-3 text-[16.5px] leading-relaxed text-brand-ink/90">
                    <Check size={20} className="mt-0.5 shrink-0 text-brand" />
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="how-to-submit" className="rounded-[1.75rem] bg-brand p-6 text-white sm:p-9">
            <h2 id="how-to-submit" className="font-display text-3xl font-extrabold">How to submit</h2>
            <ol className="mt-6 space-y-5">
              {SUBMISSION_STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-sun font-display font-black text-brand-night">{i + 1}</span>
                  <div>
                    <p className="font-extrabold">{s.title}</p>
                    <p className="mt-0.5 leading-relaxed text-white/80">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-8">{submit("btn-primary px-6 py-3 text-base")}</div>
          </section>

          <section aria-labelledby="guidelines">
            <h2 id="guidelines" className="font-display text-3xl font-extrabold text-brand">Rules and guidelines</h2>
            <ul className="mt-5 space-y-3">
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

        {/* Sidebar */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="panel p-6">
            <h2 className="text-[13px] font-extrabold tracking-[0.14em] text-brand-muted uppercase">At a glance</h2>
            <div className="mt-4">
              <ChallengeStatusPill challenge={c} builtAt={builtAt} />
            </div>
            <dl className="mt-2 divide-y divide-brand-line">
              {facts.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center justify-between gap-4 py-3">
                  <dt className="inline-flex items-center gap-2 text-sm font-bold text-brand-muted">
                    <Icon size={16} />
                    {label}
                  </dt>
                  <dd className="text-right font-extrabold text-brand">{value}</dd>
                </div>
              ))}
            </dl>
            <WhenStatus challenge={c} builtAt={builtAt} is={["active"]}>
              <div className="mt-5 grid gap-3">
                {submit("btn-primary w-full py-3")}
                <p className="flex items-start gap-2 text-sm text-brand-muted">
                  <Upload size={16} className="mt-0.5 shrink-0" />
                  Add a drawing, photo or document if you have one.
                </p>
              </div>
            </WhenStatus>
          </div>
          <div className="panel mt-5 p-6">
            <h2 className="text-[13px] font-extrabold tracking-[0.14em] text-brand-muted uppercase">Share this challenge</h2>
            <div className="mt-4">
              <ShareBar path={challengeHref(c.slug)} title={c.title} />
            </div>
          </div>
        </aside>
      </div>

      {others.length > 0 && (
        <section aria-labelledby="more" className="bg-paper">
          <div className="container-page py-14 sm:py-16">
            <h2 id="more" className="font-display text-3xl font-extrabold text-brand sm:text-4xl">More challenges</h2>
            <div className="mt-8 grid gap-7 md:grid-cols-2">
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
