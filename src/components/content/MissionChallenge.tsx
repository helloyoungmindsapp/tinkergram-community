import Link from "next/link";
import type { ComponentType } from "react";
import { MissionEntryForm } from "@/components/forms/MissionEntryForm";
import { ArrowLeft, ArrowRight, Bulb, Calendar, Check, Cube, Frame, Hand, Pencil, Play, Sparkles, Trophy, type GlyphProps } from "@/components/ui/glyphs";
import { CropMarks, Ruler, Tag } from "@/components/ui/Kit";
import { REVIEW_PREVIEW } from "@/config/flags";
import { challengeHref, formatChallengeDate, type Challenge, type Mission } from "@/content/challenges";
import { ChallengeCover } from "./Covers";
import { ChallengeStatusPill, WhenStatus } from "./LiveStatus";
import { MissionArt } from "./MissionArt";
import { ShareBar } from "./ShareBar";
import { Countdown } from "./Countdown";

const FORMAT_ICONS: Record<string, ComponentType<GlyphProps>> = {
  "AI tools": Sparkles,
  "3D designing": Cube,
  "Drawings and sketches": Pencil,
  "Handmade models": Hand,
  "Digital designs": Frame,
  Animations: Play,
};

/**
 * Page layout for a challenge with missions (Christmas in 2050): hero, welcome, the three missions as
 * alternating spreads, ways to create, dates and reward, how to submit with the entry form, and a closing
 * call to action.
 */
export function MissionChallenge({ challenge: c, builtAt }: { challenge: Challenge; builtAt: string }) {
  const missions = c.missions as Mission[];
  // "Christmas" + highlighted "in 2050".
  const words = c.title.split(" ");
  const titleStart = words.length > 2 ? words.slice(0, -2).join(" ") : c.title;
  const titleEnd = words.length > 2 ? words.slice(-2).join(" ") : "";
  const short = { day: "numeric", month: "short" } as const;
  const range = c.opens && c.closes ? `${formatChallengeDate(c.opens, short)} – ${formatChallengeDate(c.closes, { day: "numeric", month: "short", year: "numeric" })}` : null;
  const opensOn = c.opens && formatChallengeDate(c.opens, { day: "numeric", month: "long" });

  return (
    <article>
      {/* 1. Hero: the Build Room */}
      <header className="bg-grid-light relative overflow-hidden bg-brand-night text-white">
        <div className="container-page relative grid items-center gap-14 pt-10 pb-20 sm:pt-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div>
            <Link href="/challenges/" className="-my-2 inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-white/75 hover:text-white">
              <ArrowLeft size={16} />
              All challenges
            </Link>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <ChallengeStatusPill challenge={c} builtAt={builtAt} />
              {c.eyebrow && <span className="tag text-sun">{c.eyebrow}</span>}
            </div>
            <h1 className="h-display mt-5 text-[3.1rem] leading-[0.95] sm:text-7xl lg:text-[5.4rem]">
              {titleStart} {titleEnd && <span className="hl whitespace-nowrap text-brand-night">{titleEnd}</span>}
            </h1>
            {c.question && <p className="mt-7 max-w-xl font-display text-2xl leading-snug font-semibold sm:text-[1.9rem]">{c.question}</p>}
            <p className="tag mt-7 flex flex-wrap gap-x-4 gap-y-2 text-white/75">
              {range && <span>{range}</span>}
              <span aria-hidden className="text-white/30">/</span>
              <span>3 creative missions</span>
              {c.reward && (
                <>
                  <span aria-hidden className="text-white/30">/</span>
                  <span className="text-sun">{c.reward.headline}</span>
                </>
              )}
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a href="#enter" className="btn-primary px-7 py-3.5 text-base">
                Submit your entry
                <ArrowRight size={18} />
              </a>
              <a href="#missions" className="btn-light px-6 py-3.5 text-base">
                See the missions
              </a>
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

      {/* 2. Welcome */}
      <section aria-labelledby="welcome" className="bg-grid section-y bg-white">
        <div className="container-page grid items-start gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
          <div>
            <Tag index="01">The brief</Tag>
            <h2 id="welcome" className="h-display mt-4 text-[2.4rem] leading-[1.02] text-brand sm:text-[3.3rem]">
              {c.welcome?.[0] ?? c.title}
            </h2>
            {c.welcome?.slice(1).map((p) => (
              <p key={p} className="mt-5 text-xl leading-relaxed text-brand-ink/90">
                {p}
              </p>
            ))}
            <p className="mt-5 text-lg leading-relaxed text-brand-ink/70">Create all three. Use any tools you like. Then send them in one entry.</p>
          </div>
          <ol aria-label="The three missions" className="border-t-2 border-brand">
            {missions.map((m, i) => (
              <li key={m.title} className="border-b-2 border-brand">
                <a href={`#mission-${i + 1}`} className="group flex items-center gap-5 py-4 pr-2">
                  <span className="relative h-16 w-20 shrink-0 overflow-hidden rounded-md ring-1 ring-brand-line">
                    <MissionArt art={m.art} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="tag block text-brand-muted">Mission {String(i + 1).padStart(2, "0")}</span>
                    <span className="h-display mt-0.5 block text-[1.4rem] leading-tight text-brand">{m.title}</span>
                  </span>
                  <ArrowRight size={20} className="shrink-0 text-brand transition-transform group-hover:translate-x-1" />
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 3. Missions: one spread each, alternating sides */}
      <section id="missions" aria-labelledby="missions-title" className="border-t-2 border-brand bg-paper">
        <div className="container-page section-y">
          <Tag index="02">Your 3 challenge missions</Tag>
          <h2 id="missions-title" className="h-display mt-4 text-[2.4rem] leading-[1.02] text-brand sm:text-[3.3rem]">
            Three things to invent
          </h2>
          <ol className="mt-14 space-y-16 sm:space-y-24">
            {missions.map((m, i) => (
              <li key={m.title} id={`mission-${i + 1}`} className="grid scroll-mt-28 items-center gap-10 lg:grid-cols-2 lg:gap-16">
                <CropMarks className={`mx-3 sm:mx-0 ${i % 2 ? "lg:order-2" : ""}`}>
                  <div className="aspect-[16/11] overflow-hidden rounded-md border-2 border-brand">
                    <MissionArt art={m.art} />
                  </div>
                </CropMarks>
                <div>
                  <p className="font-mono text-6xl leading-none font-bold text-sun [-webkit-text-stroke:2px_var(--color-brand-night)] sm:text-7xl">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <p className="tag mt-4 text-brand-muted">Mission {String(i + 1).padStart(2, "0")}</p>
                  <h3 className="h-display mt-2 text-[2.1rem] leading-[1.02] text-brand sm:text-[2.6rem]">{m.title}</h3>
                  <p className="mt-4 text-lg leading-relaxed text-brand-ink/85">{m.text}</p>
                  {m.asks && (
                    <>
                      <p className="tag mt-7 text-brand-muted">What to show us</p>
                      <ul className="mt-3 border-t border-brand-line">
                        {m.asks.map((a) => (
                          <li key={a} className="flex gap-3 border-b border-brand-line py-2.5 text-[16px] leading-snug font-semibold text-brand-ink">
                            <Check size={18} className="mt-0.5 shrink-0 text-brand" />
                            {a}
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Ways to create */}
      {c.formats && (
        <section aria-labelledby="formats" className="blueprint section-y">
          <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:items-center lg:gap-16">
            <div>
              <Tag light index="03">
                How can you create?
              </Tag>
              <h2 id="formats" className="h-display mt-4 text-[2.4rem] leading-[1.02] sm:text-[3.3rem]">
                Make it <span className="hl text-brand-night">your way.</span>
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-white/75">Use one of these, or mix a few. There&apos;s no right way to make it.</p>
            </div>
            <ul className="grid grid-cols-2 border-t-2 border-l-2 border-white/25 sm:grid-cols-3">
              {c.formats.map((f) => {
                const Icon = FORMAT_ICONS[f] ?? Bulb;
                return (
                  <li key={f} className="flex flex-col gap-4 border-r-2 border-b-2 border-white/25 p-5 sm:p-6">
                    <span className="grid size-11 place-items-center rounded-lg bg-sun text-brand-night">
                      <Icon size={22} />
                    </span>
                    <span className="h-display text-lg leading-tight sm:text-xl">{f}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {/* 5. Dates + 6. Reward */}
      <section aria-labelledby="details" className="bg-grid section-y bg-white">
        <div className="container-page grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-12">
          {c.opens && c.closes && (
            <div>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <Tag index="04">Challenge details</Tag>
                  <h2 id="details" className="h-display mt-4 text-[2.4rem] leading-[1.02] text-brand sm:text-[3rem]">
                    One week to create
                  </h2>
                </div>
                <Countdown challenge={c} builtAt={builtAt} />
              </div>
              <ol className="relative mt-10 grid gap-8 border-t-2 border-brand pt-8 sm:grid-cols-3 sm:gap-4">
                {[
                  { label: "Starts", value: formatChallengeDate(c.opens, { day: "numeric", month: "long" }) },
                  { label: "Duration", value: "7 days" },
                  { label: "Final submission", value: formatChallengeDate(c.closes, { day: "numeric", month: "long" }) },
                ].map(({ label, value }) => (
                  <li key={label} className="relative">
                    <span aria-hidden className="absolute -top-[2.45rem] left-0 size-4 rounded-full border-2 border-brand-night bg-sun" />
                    <span className="tag block text-brand-muted">{label}</span>
                    <span className="h-display mt-1 block text-[1.9rem] text-brand">{value}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-8 text-[15px] text-brand-ink/70">All dates are in {formatChallengeDate(c.opens, { year: "numeric" })}, India time (IST).</p>
            </div>
          )}
          {c.reward && (
            <div className="self-start rounded-xl border-2 border-brand-night bg-white p-7 shadow-[6px_6px_0_var(--color-sun)] sm:p-9">
              <div className="flex items-center justify-between">
                <Tag>Reward</Tag>
                <span className="grid size-12 place-items-center rounded-lg bg-sun text-brand-night">
                  <Trophy size={24} />
                </span>
              </div>
              <p className="h-display mt-5 text-[2.8rem] leading-none text-brand">{c.reward.headline}!</p>
              <p className="mt-4 text-lg leading-relaxed text-brand-ink/85">{c.reward.text}</p>
            </div>
          )}
        </div>
      </section>

      {/* 7. How to submit + 8. Entry form */}
      <section id="enter" aria-labelledby="enter-title" className="scroll-mt-20 border-t-2 border-brand bg-paper">
        <div className="container-page grid gap-12 py-20 sm:py-24 lg:grid-cols-[1fr_1.35fr] lg:gap-14">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Tag index="05">Ready to submit?</Tag>
            <h2 id="enter-title" className="h-display mt-4 text-[2.4rem] leading-[1.02] text-brand sm:text-[3.3rem]">
              Send your entry
            </h2>
            {c.submitSteps && (
              <ol className="mt-8 border-t-2 border-brand">
                {c.submitSteps.map((s, i) => (
                  <li key={s} className="flex items-center gap-4 border-b border-brand-line py-3.5 text-[17px] font-bold text-brand-ink">
                    <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-brand-night bg-sun font-mono text-sm font-bold text-brand-night">
                      {i + 1}
                    </span>
                    {s}
                  </li>
                ))}
              </ol>
            )}
            {c.submitReminder && (
              <div className="mt-8 -rotate-1 rounded-sm bg-sun p-5 text-[17px] leading-relaxed font-semibold text-brand-night shadow-[3px_4px_0_rgb(29_30_74/0.18)]">
                <span className="tag mb-1.5 block text-brand-night/70">Remember</span>
                {c.submitReminder}
              </div>
            )}
          </div>

          <div className="rounded-xl border-2 border-brand bg-white p-5 shadow-[6px_6px_0_var(--color-brand)] sm:p-8">
            <WhenStatus challenge={c} builtAt={builtAt} is={["active"]}>
              <MissionEntryForm challenge={c} />
            </WhenStatus>
            <WhenStatus challenge={c} builtAt={builtAt} is={["upcoming"]}>
              {REVIEW_PREVIEW ? (
                <>
                  <p className="mb-6 rounded-lg border-2 border-dashed border-brand/40 bg-sun-soft px-4 py-3 text-[15px] font-bold text-brand-ink">
                    Review preview: on the live site this form appears on {opensOn}, when the challenge opens.
                  </p>
                  <MissionEntryForm challenge={c} />
                </>
              ) : (
                <div className="grid place-items-center gap-4 py-10 text-center">
                  <span className="grid size-16 place-items-center rounded-lg border-2 border-brand-night bg-sun text-brand-night shadow-[3px_3px_0_var(--color-brand-night)]">
                    <Calendar size={30} />
                  </span>
                  <p className="h-display text-2xl text-brand">The entry form opens here on {opensOn}</p>
                  <p className="max-w-sm text-brand-ink/85">Start creating now, so your three missions are ready on day one.</p>
                </div>
              )}
            </WhenStatus>
            <WhenStatus challenge={c} builtAt={builtAt} is={["completed"]}>
              <div className="grid place-items-center gap-4 py-10 text-center">
                <span className="grid size-16 place-items-center rounded-lg bg-brand-soft text-brand">
                  <Check size={30} />
                </span>
                <p className="h-display text-2xl text-brand">This challenge has closed</p>
                <p className="max-w-sm text-brand-ink/85">Thank you to every young creator who took part.</p>
                <Link href="/challenges/" className="btn-indigo mt-2 px-6 py-3">
                  See open challenges
                </Link>
              </div>
            </WhenStatus>
          </div>
        </div>
      </section>

      {/* 9. Closing */}
      <section aria-labelledby="closing" className="bg-grid-light relative bg-brand-night text-white">
        <Ruler light />
        <div className="container-page grid items-center gap-10 py-20 sm:py-24 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 id="closing" className="h-display text-[2.3rem] leading-[1.05] sm:text-[3.3rem]">
              {c.closing ?? "Good luck!"} <span aria-hidden>🚀🎄</span>
            </h2>
            <a href="#enter" className="btn-primary mt-9 px-7 py-3.5 text-base">
              Submit your entry
              <ArrowRight size={18} />
            </a>
          </div>
          <div className="rounded-xl border-2 border-white/25 p-6">
            <p className="tag mb-4 text-sun">Share this challenge</p>
            <ShareBar path={challengeHref(c.slug)} title={c.title} light />
          </div>
        </div>
      </section>
    </article>
  );
}
