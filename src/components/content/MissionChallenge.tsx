import Link from "next/link";
import type { ComponentType, ReactNode } from "react";
import { MissionEntryForm } from "@/components/forms/MissionEntryForm";
import { RegisterButton } from "@/components/membership/RegisterButton";
import { ArrowLeft, ArrowRight, Bulb, Calendar, Check, Cube, Frame, Hand, Pencil, Play, Sparkles, type GlyphProps } from "@/components/ui/glyphs";
import { CropMarks, RewardTag, Ruler, Tag } from "@/components/ui/Kit";
import { REVIEW_PREVIEW } from "@/config/flags";
import { challengeHref, formatChallengeDate, type Challenge, type Mission } from "@/content/challenges";
import { ChallengeCover } from "./Covers";
import { ChallengeStatusPill, WhenStatus } from "./LiveStatus";
import { MissionArt } from "./MissionArt";
import { WinnerShowcase } from "@/components/content/WinnerShowcase";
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
  const form = c.externalFormUrl;
  /** REGISTER NOW while the challenge is open (official form, after the membership check); otherwise `other`. */
  const register = (className: string, other: ReactNode) =>
    form ? (
      <>
        <WhenStatus challenge={c} builtAt={builtAt} is={["active"]}>
          <RegisterButton url={form} programme={c.title} className={className}>
            Register now
            <ArrowRight size={18} />
          </RegisterButton>
        </WhenStatus>
        <WhenStatus challenge={c} builtAt={builtAt} is={["upcoming"]}>
          {other}
        </WhenStatus>
        <WhenStatus challenge={c} builtAt={builtAt} is={["completed"]}>
          <p className="tag inline-flex border-[3px] border-ink bg-closed px-4 py-3 text-[15px] text-ink">Challenge completed</p>
        </WhenStatus>
      </>
    ) : (
      other
    );
  const entry = form ? (
    <div className="grid gap-5 py-2 text-center sm:py-6">
      <p className="h-display text-[1.8rem] text-brand sm:text-[2.2rem]">Register and send your creations</p>
      <p className="mx-auto max-w-md text-[17px] leading-relaxed text-brand-ink/85">
        Entries go through the official Christmas in 2050 form. Confirm your membership first (or join free in a minute), then the form opens.
      </p>
      <RegisterButton url={form} programme={c.title} className="btn-primary justify-self-center px-8 py-4 text-[19px] uppercase">
        Register now
        <ArrowRight size={19} />
      </RegisterButton>
    </div>
  ) : (
    <MissionEntryForm challenge={c} />
  );

  return (
    <article>
      {/* 1. Hero: the Build Room */}
      <header className="bg-grid-light relative overflow-hidden bg-brand-night text-white">
        <div className="container-page relative grid items-center gap-7 pt-6 pb-12 sm:gap-14 sm:pt-12 sm:pb-20 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div>
            <Link href="/challenges/" className="-my-2 inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-white/75 hover:text-white">
              <ArrowLeft size={16} />
              All challenges
            </Link>
            <div className="mt-4 flex flex-wrap items-center gap-3 sm:mt-6">
              <ChallengeStatusPill challenge={c} builtAt={builtAt} />
              {c.eyebrow && <span className="tag text-sun">{c.eyebrow}</span>}
            </div>
            <h1 className="h-display mt-4 text-[2.7rem] leading-[0.95] min-[375px]:text-[3.1rem] sm:mt-5 sm:text-7xl lg:text-[5.4rem]">
              {titleStart} {titleEnd && <span className="hl whitespace-nowrap text-brand-night">{titleEnd}</span>}
            </h1>
            {c.question && <p className="mt-4 max-w-xl font-display text-[1.35rem] leading-snug sm:mt-7 sm:text-2xl font-semibold sm:text-[1.9rem]">{c.question}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 sm:mt-7">
              <p className="tag flex flex-wrap gap-x-4 gap-y-2 text-white/75">
                {range && <span>{range}</span>}
                <span aria-hidden className="text-white/30">/</span>
                <span>3 creative missions</span>
              </p>
              {c.reward && <RewardTag light>{c.reward.headline}</RewardTag>}
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:items-center">
              {register(
                "btn-primary px-7 py-3.5 text-[18px] uppercase [--btn-shadow:#fff]",
                <a href="#enter" className="btn-primary px-7 py-3.5 text-[18px] [--btn-shadow:#fff]">
                  {form ? "How to enter" : "Submit your entry"}
                  <ArrowRight size={18} />
                </a>,
              )}
              <a href="#missions" className="btn-light px-6 py-3.5 text-[17px]">
                See the missions
              </a>
            </div>
          </div>
          <CropMarks light className="mx-3 sm:mx-0">
            <div className="aspect-[5/3] overflow-hidden rounded-md">
              <ChallengeCover challenge={c} eager />
            </div>
          </CropMarks>
        </div>
        <Ruler light className="absolute inset-x-0 bottom-0" />
      </header>

      {c.winner && (
        <WhenStatus challenge={c} builtAt={builtAt} is={["completed"]}>
          <WinnerShowcase winner={c.winner} />
        </WhenStatus>
      )}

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
            <p className="mt-4 text-lg leading-relaxed font-semibold text-brand-ink/80">Make all three. Any tools. Send them in one entry.</p>
          </div>
          <ol aria-label="The three missions" className="border-t-[3px] border-ink">
            {missions.map((m, i) => (
              <li key={m.title} className="border-b-[3px] border-ink">
                <a href={`#mission-${i + 1}`} className="group flex items-center gap-4 py-3 pr-2 sm:gap-5 sm:py-4">
                  <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md ring-1 ring-brand-line sm:h-16 sm:w-20">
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
      <section id="missions" aria-labelledby="missions-title" className="border-t-[3px] border-ink bg-paper">
        <div className="container-page section-y">
          <Tag index="02">Your 3 challenge missions</Tag>
          <h2 id="missions-title" className="h-display mt-4 text-[2.4rem] leading-[1.02] text-brand sm:text-[3.3rem]">
            Three things to invent
          </h2>
          <ol className="mt-7 space-y-9 sm:mt-14 sm:space-y-24">
            {missions.map((m, i) => (
              <li key={m.title} id={`mission-${i + 1}`} className="grid scroll-mt-28 items-center gap-6 sm:gap-10 lg:grid-cols-2 lg:gap-16">
                <CropMarks className={`mx-3 hidden sm:mx-0 sm:block ${i % 2 ? "lg:order-2" : ""}`}>
                  <div className="aspect-[16/11] overflow-hidden border-[3px] border-ink">
                    <MissionArt art={m.art} />
                  </div>
                </CropMarks>
                <div>
                  <p className="flex items-center gap-4 sm:block">
                    {/* On phones the drawing is a thumbnail beside the number, not a full-width picture. */}
                    <span aria-hidden className="relative h-16 w-24 shrink-0 overflow-hidden border-[3px] border-ink sm:hidden">
                      <MissionArt art={m.art} />
                    </span>
                    <span className="font-mono text-5xl leading-none font-bold text-sun [-webkit-text-stroke:2px_var(--color-brand-night)] sm:block sm:text-7xl">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="tag text-brand-muted sm:mt-4 sm:block">Mission {String(i + 1).padStart(2, "0")}</span>
                  </p>
                  <h3 className="h-display mt-2 text-[1.85rem] leading-[1.02] text-brand sm:text-[2.6rem]">{m.title}</h3>
                  <p className="mt-3 text-[17px] sm:mt-4 sm:text-lg leading-relaxed text-brand-ink/85">{m.text}</p>
                  {m.asks && (
                    <>
                      <p className="tag mt-5 text-brand-muted sm:mt-7">What to show us</p>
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
          <div className="container-page grid gap-8 sm:gap-12 lg:grid-cols-[1fr_1.6fr] lg:items-center lg:gap-16">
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
                  <li key={f} className="flex min-w-0 flex-col items-start gap-2 border-r-2 border-b-2 border-white/25 p-3.5 min-[400px]:flex-row min-[400px]:items-center min-[400px]:gap-3 sm:flex-col sm:items-start sm:gap-4 sm:p-6">
                    <span className="grid size-9 shrink-0 sm:size-11 place-items-center rounded-lg bg-sun text-brand-night">
                      <Icon size={22} />
                    </span>
                    <span className="h-display min-w-0 text-[16px] leading-tight sm:text-xl">{f}</span>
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
              <ol className="relative mt-10 grid gap-8 border-t-[3px] border-ink pt-8 sm:grid-cols-3 sm:gap-4">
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
            <div className="self-start border-[3px] border-ink bg-white p-7 shadow-[6px_6px_0_var(--color-sun)] sm:p-9">
              <Tag>Reward</Tag>
              <p className="h-display mt-5 text-[2.8rem] leading-none text-brand">{c.reward.headline}!</p>
              <p className="mt-4 text-lg leading-relaxed text-brand-ink/85">{c.reward.text}</p>
            </div>
          )}
        </div>
      </section>

      {/* 7. How to submit + 8. Entry form */}
      <section id="enter" aria-labelledby="enter-title" className="scroll-mt-20 border-t-[3px] border-ink bg-paper">
        <div className="container-page grid gap-8 py-10 sm:gap-12 sm:py-24 lg:grid-cols-[1fr_1.35fr] lg:gap-14">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Tag index="05">Ready to submit?</Tag>
            <h2 id="enter-title" className="h-display mt-4 text-[2.4rem] leading-[1.02] text-brand sm:text-[3.3rem]">
              Send your entry
            </h2>
            {c.submitSteps && (
              <ol className="mt-8 border-t-[3px] border-ink">
                {c.submitSteps.map((s, i) => (
                  <li key={s} className="flex items-center gap-4 border-b border-brand-line py-3.5 text-[17px] font-bold text-brand-ink">
                    <span aria-hidden className="grid size-9 shrink-0 place-items-center -rotate-3 border-[3px] border-ink bg-sun font-display text-[16px] font-black text-ink">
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

          <div className="border-[3px] border-ink bg-white p-5 shadow-[6px_6px_0_var(--color-ink)] sm:p-8 lg:shadow-[10px_10px_0_var(--color-brand)]">
            <WhenStatus challenge={c} builtAt={builtAt} is={["active"]}>
              {entry}
            </WhenStatus>
            <WhenStatus challenge={c} builtAt={builtAt} is={["upcoming"]}>
              {REVIEW_PREVIEW ? (
                <>
                  <p className="mb-6 border-[3px] border-dashed border-ink bg-sun-soft px-4 py-3 text-[15px] font-bold text-brand-ink">
                    Review preview: on the live site this form appears on {opensOn}, when the challenge opens.
                  </p>
                  {entry}
                </>
              ) : (
                <div className="grid place-items-center gap-4 py-10 text-center">
                  <span className="grid size-16 place-items-center rounded-lg border-2 border-brand-night bg-sun text-brand-night shadow-[3px_3px_0_var(--color-brand-night)]">
                    <Calendar size={30} />
                  </span>
                  <p className="h-display text-2xl text-brand">{form ? "Registration" : "The entry form"} opens here on {opensOn}</p>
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
        <div className="container-page grid items-center gap-8 py-10 sm:gap-10 sm:py-24 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 id="closing" className="h-display text-[2.3rem] leading-[1.05] sm:text-[3.3rem]">
              {c.closing ?? "Good luck!"} <span aria-hidden></span>
            </h2>
            <div className="mt-9">
              {register(
                "btn-primary px-7 py-3.5 text-[18px] uppercase [--btn-shadow:#fff]",
                <a href="#enter" className="btn-primary px-7 py-3.5 text-[18px] [--btn-shadow:#fff]">
                  {form ? "How to enter" : "Submit your entry"}
                  <ArrowRight size={18} />
                </a>,
              )}
            </div>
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
