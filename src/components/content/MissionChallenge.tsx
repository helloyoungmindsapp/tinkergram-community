import Link from "next/link";
import type { ComponentType } from "react";
import { MissionEntryForm } from "@/components/forms/MissionEntryForm";
import { ArrowLeft, ArrowRight, Bulb, Calendar, Check, Clock, Cube, Frame, Hand, Pencil, Play, Sparkles, Trophy, type GlyphProps } from "@/components/ui/glyphs";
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

const MISSION_LOOK = [
  { card: "bg-brand-night text-white", tag: "bg-sun text-brand-night", ask: "text-white/85", tick: "text-sun" },
  { card: "bg-sun text-brand-night", tag: "bg-brand text-white", ask: "text-brand-night/85", tick: "text-brand" },
  { card: "bg-white text-brand-ink ring-1 ring-brand-line", tag: "bg-brand text-sun", ask: "text-brand-ink/85", tick: "text-brand" },
];

/**
 * Page layout for a challenge with missions (Christmas in 2050): hero, welcome, mission cards, ways to
 * create, timeline, reward, how to submit, the entry form and a closing call to action.
 */
export function MissionChallenge({ challenge: c, builtAt }: { challenge: Challenge; builtAt: string }) {
  const missions = c.missions as Mission[];
  // Second line of the title in yellow: "Christmas" / "in 2050".
  const words = c.title.split(" ");
  const titleStart = words.length > 2 ? words.slice(0, -2).join(" ") : c.title;
  const titleEnd = words.length > 2 ? words.slice(-2).join(" ") : "";
  const short = { day: "numeric", month: "short" } as const;
  const range = c.opens && c.closes ? `${formatChallengeDate(c.opens, short)} – ${formatChallengeDate(c.closes, { day: "numeric", month: "short", year: "numeric" })}` : null;

  return (
    <article>
      {/* 1. Hero */}
      <header className="relative overflow-hidden bg-brand-night text-white">
        <div aria-hidden className="bg-dots-light absolute inset-0 opacity-60" />
        <div className="container-page relative grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-20">
          <div>
            <Link href="/challenges/" className="-mt-2 mb-4 inline-flex items-center gap-1.5 py-2.5 text-sm font-extrabold text-white/70 hover:text-white">
              <ArrowLeft size={16} />
              All challenges
            </Link>
            <div className="flex flex-wrap items-center gap-2">
              <ChallengeStatusPill challenge={c} builtAt={builtAt} />
              {c.eyebrow && <span className="rounded-full border border-white/25 px-3 py-1 text-[13px] font-extrabold tracking-[0.06em] text-white/90 uppercase">{c.eyebrow}</span>}
            </div>
            <h1 className="mt-5 font-display text-[3rem] leading-[0.98] font-extrabold tracking-[-0.01em] sm:text-7xl lg:text-[5.2rem]">
              {titleStart}
              {titleEnd && <span className="block text-sun">{titleEnd}</span>}
            </h1>
            {c.question && <p className="mt-6 max-w-xl font-display text-2xl leading-snug font-semibold text-white sm:text-[1.9rem]">{c.question}</p>}
            <ul className="mt-6 flex flex-wrap gap-2.5 text-[15px] font-bold">
              {range && (
                <li className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5">
                  <Calendar size={16} className="text-sun" />
                  {range}
                </li>
              )}
              <li className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5">
                <Sparkles size={16} className="text-sun" />3 creative missions
              </li>
              {c.reward && (
                <li className="inline-flex items-center gap-2 rounded-full bg-sun px-3.5 py-1.5 text-brand-night">
                  <Trophy size={16} />
                  {c.reward.headline}
                </li>
              )}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a href="#enter" className="btn-primary px-7 py-3.5 text-base">
                Submit your entry
                <ArrowRight size={18} />
              </a>
              <a href="#missions" className="btn inline-flex px-6 py-3.5 text-base text-white ring-2 ring-white/30 hover:bg-white/10">
                See the missions
              </a>
            </div>
          </div>
          <div className="relative">
            <div aria-hidden className="absolute -right-3 -bottom-3 h-full w-full rounded-[2rem] bg-sun" />
            <div className="relative aspect-[16/11] overflow-hidden rounded-[2rem] ring-1 ring-white/20">
              <ChallengeCover challenge={c} eager />
            </div>
          </div>
        </div>
      </header>

      {/* 2. Welcome */}
      <section aria-labelledby="welcome" className="container-page py-14 sm:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <h2 id="welcome" className="font-display text-[2.3rem] leading-[1.05] font-extrabold text-brand sm:text-5xl">
              {c.welcome?.[0] ?? c.title}
            </h2>
            {c.welcome?.slice(1).map((p) => (
              <p key={p} className="mt-4 text-xl leading-relaxed text-brand-ink/90">{p}</p>
            ))}
            <p className="mt-4 text-lg leading-relaxed text-brand-muted">Create all three. Use any tools you like. Then send them in one entry.</p>
          </div>
          <ol aria-label="The three missions" className="grid gap-3">
            {missions.map((m, i) => (
              <li key={m.title}>
                <a href={`#mission-${i + 1}`} className="group flex items-center gap-4 rounded-2xl border border-brand-line bg-white p-3 pr-5 transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-[0_18px_30px_-24px_rgba(36,37,90,0.6)]">
                  <span className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl">
                    <MissionArt art={m.art} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-black tracking-[0.12em] text-brand-muted">MISSION {String(i + 1).padStart(2, "0")}</span>
                    <span className="block font-display text-xl font-bold text-brand">{m.title}</span>
                  </span>
                  <ArrowRight size={18} className="shrink-0 text-brand transition-transform group-hover:translate-x-1" />
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 3. Missions */}
      <section id="missions" aria-labelledby="missions-title" className="bg-paper">
        <div className="container-page py-14 sm:py-20">
          <p className="text-[13px] font-extrabold tracking-[0.14em] text-brand-muted uppercase">Your 3 challenge missions</p>
          <h2 id="missions-title" className="mt-3 font-display text-[2.3rem] leading-[1.05] font-extrabold text-brand sm:text-5xl">Three things to invent</h2>
          <ol className="mt-10 grid gap-6 lg:grid-cols-3">
            {missions.map((m, i) => {
              const look = MISSION_LOOK[i % MISSION_LOOK.length];
              return (
                <li key={m.title} id={`mission-${i + 1}`} className={`scroll-mt-28 flex flex-col overflow-hidden rounded-[1.75rem] ${look.card}`}>
                  <div className="relative aspect-[16/10]">
                    <MissionArt art={m.art} />
                    <span className={`absolute top-4 left-4 rounded-full px-3 py-1 text-xs font-black tracking-[0.12em] ${look.tag}`}>
                      MISSION {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <h3 className="font-display text-[1.7rem] leading-tight font-extrabold">{m.title}</h3>
                    <p className={`mt-3 text-[16.5px] leading-relaxed ${look.ask}`}>{m.text}</p>
                    {m.asks && (
                      <>
                        <p className="mt-5 text-xs font-black tracking-[0.12em] uppercase opacity-70">What to show us</p>
                        <ul className="mt-2.5 space-y-2">
                          {m.asks.map((a) => (
                            <li key={a} className={`flex gap-2.5 leading-snug font-semibold ${look.ask}`}>
                              <Check size={18} className={`mt-0.5 shrink-0 ${look.tick}`} />
                              {a}
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* 4. Ways to create */}
      {c.formats && (
        <section aria-labelledby="formats" className="container-page py-14 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:items-center lg:gap-16">
            <div>
              <p className="text-[13px] font-extrabold tracking-[0.14em] text-brand-muted uppercase">How can you create?</p>
              <h2 id="formats" className="mt-3 font-display text-[2.3rem] leading-[1.05] font-extrabold text-brand sm:text-5xl">Make it your way</h2>
              <p className="mt-4 text-lg leading-relaxed text-brand-ink/85">Use one of these, or mix a few. There&apos;s no right way to make it.</p>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
              {c.formats.map((f, i) => {
                const Icon = FORMAT_ICONS[f] ?? Bulb;
                return (
                  <li key={f} className={`flex flex-col gap-3 rounded-2xl p-4 sm:p-5 ${i % 3 === 1 ? "bg-sun text-brand-night" : "bg-brand-soft text-brand"}`}>
                    <span className={`grid size-11 place-items-center rounded-xl ${i % 3 === 1 ? "bg-brand text-sun" : "bg-white text-brand"}`}>
                      <Icon size={22} />
                    </span>
                    <span className="font-display text-lg leading-tight font-bold">{f}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {/* 5. Timeline + 6. Reward */}
      <section aria-labelledby="details" className="container-page pb-14 sm:pb-20">
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          {c.opens && c.closes && (
            <div className="rounded-[1.75rem] bg-brand p-6 text-white sm:p-9">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="details" className="font-display text-3xl font-extrabold">Challenge details</h2>
                <Countdown challenge={c} builtAt={builtAt} />
              </div>
              <ol className="relative mt-8 grid gap-6 sm:grid-cols-3 sm:gap-4">
                <span aria-hidden className="absolute top-5 right-[16%] left-[16%] hidden h-0.5 bg-[repeating-linear-gradient(90deg,var(--color-sun)_0_8px,transparent_8px_16px)] sm:block" />
                {[
                  { icon: Calendar, label: "Starts", value: formatChallengeDate(c.opens, { day: "numeric", month: "long" }) },
                  { icon: Clock, label: "Duration", value: "7 days" },
                  { icon: Trophy, label: "Final submission", value: formatChallengeDate(c.closes, { day: "numeric", month: "long" }) },
                ].map(({ icon: Icon, label, value }) => (
                  <li key={label} className="relative flex items-center gap-4 sm:flex-col sm:text-center">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sun text-brand-night ring-4 ring-brand">
                      <Icon size={20} />
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-white/70">{label}</span>
                      <span className="block font-display text-2xl font-bold">{value}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <p className="mt-8 text-[15px] text-white/75">All dates are in {formatChallengeDate(c.opens, { year: "numeric" })}, India time (IST).</p>
            </div>
          )}
          {c.reward && (
            <div className="relative overflow-hidden rounded-[1.75rem] bg-sun p-6 text-brand-night sm:p-9">
              <div aria-hidden className="absolute -right-10 -bottom-10 size-40 rounded-full border-[18px] border-brand/15" />
              <span className="grid size-14 place-items-center rounded-2xl bg-brand text-sun">
                <Trophy size={28} />
              </span>
              <p className="mt-5 font-display text-[2.6rem] leading-none font-extrabold">{c.reward.headline}!</p>
              <p className="mt-3 text-lg leading-relaxed font-semibold">{c.reward.text}</p>
            </div>
          )}
        </div>
      </section>

      {/* 7. How to submit + 8. Entry form */}
      <section id="enter" aria-labelledby="enter-title" className="scroll-mt-20 bg-paper">
        <div className="container-page grid gap-10 py-14 sm:py-20 lg:grid-cols-[1fr_1.35fr] lg:gap-14">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="text-[13px] font-extrabold tracking-[0.14em] text-brand-muted uppercase">Ready to submit?</p>
            <h2 id="enter-title" className="mt-3 font-display text-[2.3rem] leading-[1.05] font-extrabold text-brand sm:text-5xl">Send your entry</h2>
            {c.submitSteps && (
              <ol className="mt-7 space-y-4">
                {c.submitSteps.map((s, i) => (
                  <li key={s} className="flex items-center gap-4 text-lg font-bold text-brand-ink">
                    <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-brand font-display font-black text-sun">{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
            )}
            {c.submitReminder && (
              <div className="relative mt-8 rounded-2xl bg-white p-5 text-[17px] leading-relaxed font-semibold text-brand-ink ring-1 ring-brand-line">
                <span className="mb-1 block text-xs font-black tracking-[0.12em] text-brand-muted uppercase">Remember</span>
                {c.submitReminder}
              </div>
            )}
          </div>

          <div className="rounded-[1.75rem] bg-white p-5 ring-1 ring-brand-line sm:p-8">
            <WhenStatus challenge={c} builtAt={builtAt} is={["active"]}>
              <MissionEntryForm challenge={c} />
            </WhenStatus>
            <WhenStatus challenge={c} builtAt={builtAt} is={["upcoming"]}>
              {REVIEW_PREVIEW ? (
                <>
                  <p className="mb-6 rounded-xl border-2 border-dashed border-brand/40 bg-sun-soft px-4 py-3 text-[15px] font-bold text-brand-ink">
                    Review preview: on the live site this form appears on {c.opens && formatChallengeDate(c.opens, { day: "numeric", month: "long" })}, when the challenge opens.
                  </p>
                  <MissionEntryForm challenge={c} />
                </>
              ) : (
                <div className="grid place-items-center gap-4 py-10 text-center">
                  <span className="grid size-16 place-items-center rounded-2xl bg-sun text-brand-night">
                    <Calendar size={30} />
                  </span>
                  <p className="font-display text-2xl font-bold text-brand">
                    The entry form opens here on {c.opens && formatChallengeDate(c.opens, { day: "numeric", month: "long" })}
                  </p>
                  <p className="max-w-sm text-brand-ink/85">Start creating now, so your three missions are ready on day one.</p>
                </div>
              )}
            </WhenStatus>
            <WhenStatus challenge={c} builtAt={builtAt} is={["completed"]}>
              <div className="grid place-items-center gap-4 py-10 text-center">
                <span className="grid size-16 place-items-center rounded-2xl bg-brand-soft text-brand">
                  <Check size={30} />
                </span>
                <p className="font-display text-2xl font-bold text-brand">This challenge has closed</p>
                <p className="max-w-sm text-brand-ink/85">Thank you to every young creator who took part.</p>
                <Link href="/challenges/" className="btn-indigo mt-2 px-6 py-3">See open challenges</Link>
              </div>
            </WhenStatus>
          </div>
        </div>
      </section>

      {/* 9. Final call to action */}
      <section aria-labelledby="closing" className="container-page py-14 sm:py-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-brand-night px-6 py-12 text-center text-white sm:px-12 sm:py-16">
          <div aria-hidden className="bg-dots-light absolute inset-0 opacity-50" />
          <div className="relative mx-auto max-w-2xl">
            <h2 id="closing" className="font-display text-3xl leading-tight font-extrabold sm:text-[2.6rem]">
              {c.closing ?? "Good luck!"} <span aria-hidden>🚀🎄</span>
            </h2>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a href="#enter" className="btn-primary px-7 py-3.5 text-base">
                Submit your entry
                <ArrowRight size={18} />
              </a>
            </div>
            <div className="mx-auto mt-10 max-w-md rounded-2xl bg-white p-5 text-left text-brand-ink">
              <p className="mb-3 text-[13px] font-extrabold tracking-[0.14em] text-brand-muted uppercase">Share this challenge</p>
              <ShareBar path={challengeHref(c.slug)} title={c.title} />
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
