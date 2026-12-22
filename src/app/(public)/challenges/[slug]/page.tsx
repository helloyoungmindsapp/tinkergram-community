import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChallengeCover } from "@/components/content/Covers";
import { ShareBar } from "@/components/content/ShareBar";
import { ChallengeStatusPill, WhenStatus } from "@/components/content/LiveStatus";
import { MissionChallenge } from "@/components/content/MissionChallenge";
import { TimelineChallenge } from "@/components/content/TimelineChallenge";
import { PastChallenge } from "@/components/content/PastChallenge";
import { PopupLink } from "@/components/join/Popups";
import { ArrowLeft, Bulb, Check, Shield, Upload } from "@/components/ui/glyphs";
import { Edge, Sticker, Tag } from "@/components/ui/Kit";
import { EventCards } from "@/components/content/EventCards";
import { challengeHref, challenges, entryHref, formatChallengeDate, getChallenge, isArchived, statusAt } from "@/content/challenges";
import { COMMUNITY_GUIDELINES, SUBMISSION_STEPS } from "@/content/guidelines";

export const dynamicParams = false;

export function generateStaticParams() {
  return challenges.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = getChallenge((await params).slug);
  if (!c) return {};
  return {
    title: c.programme ? `${c.title} · ${c.programme}` : `${c.title} · Challenge`,
    description: c.intro,
    alternates: { canonical: challengeHref(c.slug) },
    openGraph: { title: `${c.title} — a TinkerGram challenge`, description: c.intro, url: challengeHref(c.slug), type: "article", ...(c.artwork && { images: [{ url: c.artwork.src, width: c.artwork.width, height: c.artwork.height, alt: c.artwork.alt }] }) },
  };
}

export default async function ChallengePage({ params }: { params: Promise<{ slug: string }> }) {
  const c = getChallenge((await params).slug);
  if (!c) notFound();
  const builtAt = new Date().toISOString();
  if (isArchived(c)) return <PastChallenge challenge={c} builtAt={builtAt} />;
  if (c.missions) return <MissionChallenge challenge={c} builtAt={builtAt} />;
  if (c.timeline) return <TimelineChallenge challenge={c} builtAt={builtAt} />;
  const others = challenges.filter((o) => o.slug !== c.slug && statusAt(o, new Date(builtAt)) !== "completed").slice(0, 2);
  const facts = [
    c.opens && { label: "Opens", value: formatChallengeDate(c.opens) },
    c.closes && { label: "Closes", value: formatChallengeDate(c.closes) },
    c.ageGroup && { label: "Suggested age", value: c.ageGroup },
    c.difficulty && { label: "Difficulty", value: c.difficulty },
    c.steps && { label: "Steps", value: c.steps.join(" → ") },
  ].filter(Boolean) as { label: string; value: string }[];

  const submit = (className: string) => (
    <WhenStatus challenge={c} builtAt={builtAt} is={["active"]}>
      <PopupLink kind="idea" challenge={c.slug} href={entryHref(c)} className={className}>
        <Bulb size={20} />
        Enter this challenge
      </PopupLink>
    </WhenStatus>
  );
  let n = 0;
  const idx = () => String(++n).padStart(2, "0");
  const H2 = "h-display mt-4 text-[2.3rem] sm:text-[3rem]";

  return (
    <article>
      {/* Hero */}
      <header className="relative overflow-hidden border-b-[3px] border-ink bg-sun">
        <div className="container-page relative grid items-center gap-10 pt-8 pb-16 sm:gap-14 sm:pt-12 sm:pb-20 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Link href="/challenges/" className="-my-2 inline-flex min-h-11 items-center gap-2 font-display text-[15px] font-extrabold underline decoration-[3px] underline-offset-4">
              <ArrowLeft size={16} />
              All challenges
            </Link>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <ChallengeStatusPill challenge={c} builtAt={builtAt} />
              <Sticker tone="white" tilt={-2} className="text-[13px] uppercase">
                {c.theme}
              </Sticker>
            </div>
            <h1 className="h-display mt-5 text-[3rem] sm:text-[4.4rem] lg:text-[5rem]">{c.title}</h1>
            <p className="mt-5 max-w-xl text-[18px] leading-relaxed font-semibold text-ink/85 sm:text-xl">{c.intro}</p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
              {submit("btn-dark px-7 py-3.5 text-[18px]")}
              <a href="#brief" className="btn-secondary px-6 py-3.5 text-[17px]">
                Read the brief
              </a>
              {c.resourcesUrl && (
                <a href={c.resourcesUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary px-6 py-3.5 text-[17px]">
                  Challenge resources
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="rotate-[0.8deg] border-[3px] border-ink bg-white shadow-[6px_6px_0_var(--color-ink)] lg:shadow-[10px_10px_0_var(--color-brand)]">
              <div className="flex items-center justify-between border-b-[3px] border-ink bg-sky px-3 py-1.5">
                <span className="tag text-[12px]">{c.slug}.challenge</span>
                <span aria-hidden className="flex gap-1">
                  <i className="block size-3 border-2 border-ink bg-white" />
                  <i className="block size-3 border-2 border-ink bg-white" />
                </span>
              </div>
              <div className="aspect-[16/11] overflow-hidden">
                <ChallengeCover challenge={c} eager />
              </div>
            </div>
          </div>
        </div>
        <Edge kind="torn" color="text-white" className="absolute inset-x-0 bottom-0" />
      </header>

      {/* The brief */}
      <div id="brief" className="bg-grid bg-white">
        <div className="container-page grid gap-12 py-14 sm:gap-14 sm:py-24 lg:grid-cols-[1fr_22rem] lg:gap-16">
          <div className="min-w-0 space-y-16">
            {c.opportunity && (
              <section aria-labelledby="opportunity">
                <Tag index={idx()}>The problem</Tag>
                <h2 id="opportunity" className={H2}>The problem worth solving</h2>
                <p className="mt-4 text-[18px] leading-relaxed">{c.opportunity}</p>
              </section>
            )}

            <section aria-labelledby="mission">
              <Tag index={idx()}>Your mission</Tag>
              <h2 id="mission" className={H2}>Three steps, your way</h2>
              <ol className="mt-8 grid gap-5 sm:grid-cols-3">
                {(c.steps ?? []).map((s, i) => (
                  <li key={s} className={`border-[3px] border-ink p-5 shadow-[4px_4px_0_var(--color-ink)] ${["bg-sky", "bg-tomato", "bg-mint"][i % 3]} ${i % 2 ? "sm:rotate-1" : "sm:-rotate-1"}`}>
                    <span className="tag">Step {i + 1}</span>
                    <p className="h-display mt-3 text-[2rem]">{s}</p>
                  </li>
                ))}
              </ol>
              {c.tasks && c.tasks.length > 0 && (
                <ul className="mt-7 space-y-3">
                  {c.tasks.map((t) => (
                    <li key={t} className="flex gap-3 text-[17px] leading-relaxed">
                      <Check size={20} className="mt-1 shrink-0" />
                      {t}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section aria-labelledby="how-to-submit">
              <Tag index={idx()}>How to enter</Tag>
              <h2 id="how-to-submit" className={H2}>Send it in</h2>
              <ol className="mt-8 border-[3px] border-ink bg-white">
                {SUBMISSION_STEPS.map((s, i) => (
                  <li key={s.title} className="grid grid-cols-[2.75rem_1fr] gap-x-4 border-b-[3px] border-ink p-4 last:border-b-0 sm:p-5">
                    <span aria-hidden className="grid size-10 -rotate-3 place-items-center border-[3px] border-ink bg-sun font-display text-[17px] font-black">
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-display text-[18px] font-extrabold">{s.title}</p>
                      <p className="mt-0.5 leading-relaxed text-ink/80">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-8">{submit("btn-primary px-7 py-3.5 text-[18px]")}</div>
            </section>

            <section aria-labelledby="guidelines">
              <Tag index={idx()}>Rules</Tag>
              <h2 id="guidelines" className={H2}>Rules and guidelines</h2>
              <ul className="mt-6 space-y-3">
                {[...(c.rules ?? []), ...COMMUNITY_GUIDELINES].map((r) => (
                  <li key={r} className="flex gap-3 text-[17px] leading-relaxed">
                    <Shield size={20} className="mt-1 shrink-0 text-brand" />
                    {r}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-[16px]">
                The full rules are in the <Link href="/terms/" className="link">Terms and Conditions</Link>.
              </p>
            </section>
          </div>

          {/* At a glance */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="border-[3px] border-ink bg-white shadow-[6px_6px_0_var(--color-ink)]">
              <div className="flex items-center justify-between gap-3 border-b-[3px] border-ink bg-ink px-5 py-3.5">
                <h2 className="tag text-sun">At a glance</h2>
                <ChallengeStatusPill challenge={c} builtAt={builtAt} />
              </div>
              <dl className="divide-y-[3px] divide-ink/10 px-5">
                {facts.map(({ label, value }) => (
                  <div key={label} className="py-3.5">
                    <dt className="tag text-brand">{label}</dt>
                    <dd className="mt-1 font-display text-[17px] font-extrabold">{value}</dd>
                  </div>
                ))}
              </dl>
              <WhenStatus challenge={c} builtAt={builtAt} is={["active"]}>
                <div className="grid gap-3 border-t-[3px] border-dashed border-ink p-5">
                  {submit("btn-primary w-full py-3.5")}
                  <p className="flex items-start gap-2 text-[15px] text-ink/80">
                    <Upload size={16} className="mt-1 shrink-0" />
                    Add a drawing, photo or document if you have one.
                  </p>
                </div>
              </WhenStatus>
            </div>
            <div className="mt-8">
              <p className="tag">Share this challenge</p>
              <div className="mt-3">
                <ShareBar path={challengeHref(c.slug)} title={c.title} />
              </div>
            </div>
          </aside>
        </div>
      </div>

      {others.length > 0 && (
        <section aria-labelledby="more" className="border-t-[3px] border-ink bg-paper">
          <div className="container-page section-y">
            <Tag index="→">Keep going</Tag>
            <h2 id="more" className="h-display mt-4 text-[2.5rem] sm:text-[3.2rem]">More challenges</h2>
            <div className="mt-10">
              <EventCards challenges={others} builtAt={builtAt} />
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
