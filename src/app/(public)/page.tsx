import Link from "next/link";
import type { CSSProperties } from "react";
import { ChallengeRows, HappeningRow } from "@/components/content/Bulletin";
import { ChallengeTickets } from "@/components/home/ChallengeTickets";
import { HeroScene } from "@/components/home/HeroScene";
import { IdeaWall } from "@/components/home/IdeaWall";
import { WaysIn } from "@/components/home/WaysIn";
import { PopupLink } from "@/components/join/Popups";
import { FreeToJoin } from "@/components/ui/FreeToJoin";
import { InstagramIcon } from "@/components/ui/icons";
import { Edge, Sticker, TapeStrip } from "@/components/ui/Kit";
import { ArrowLink, SectionHeading } from "@/components/ui/Section";
import { ArrowRight } from "@/components/ui/glyphs";
import { siteConfig } from "@/config/site";
import { challenges } from "@/content/challenges";
import { sortedHappenings } from "@/content/happenings";

const PATH = [
  { word: "Imagine", bg: "var(--color-sky)" },
  { word: "Experiment", bg: "var(--color-tomato)" },
  { word: "Innovate", bg: "var(--color-mint)" },
  { word: "Start up", bg: "var(--color-sun)" },
];

export default function HomePage() {
  const builtAt = new Date().toISOString();
  const upcoming = sortedHappenings()
    .filter((h) => h.status !== "past")
    .reverse()
    .slice(0, 3);
  const { instagram } = siteConfig.social;

  return (
    <>
      {/* 1 · Hero */}
      <section aria-labelledby="hero-title" className="relative overflow-hidden bg-paper">
        <div className="container-page grid items-center gap-10 pt-8 pb-12 sm:pt-12 sm:pb-16 lg:grid-cols-12 lg:gap-10 lg:pt-16 lg:pb-20">
          <div className="lg:col-span-6">
            <Sticker tone="indigo" tilt={-2} className="text-[13px] tracking-[0.04em] uppercase">
              TinkerGram Community
            </Sticker>
            <h1 id="hero-title" className="h-display mt-5 text-[3.1rem] sm:text-[4.6rem] lg:text-[4.3rem] xl:text-[5.1rem]">
              Got an{" "}
              <span className="relative inline-block -rotate-2 border-[3px] border-ink bg-sun px-2 shadow-[4px_4px_0_var(--color-ink)] sm:px-3">idea?</span>
              <br />
              Make something <span className="text-brand">happen.</span>
            </h1>
            <p className="mt-6 max-w-xl text-[18px] leading-relaxed font-semibold text-ink/85 sm:text-[20px]">
              An open innovation and entrepreneurship community for school students. Tinker, take on challenges, turn silly ideas into
              startups, and meet other young founders.
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
              <PopupLink kind="membership" href="/register/" className="btn-primary px-7 py-3.5 text-[18px]">
                Become a Member
                <ArrowRight size={19} />
              </PopupLink>
              <Link href="/whats-happening/" className="btn-secondary px-7 py-3.5 text-[18px]">
                What&apos;s Happening
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroScene />
            {/* the path, one step lit at a time */}
            <ol aria-label="How an idea grows" className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-4 sm:gap-2">
              {PATH.map((p, i) => (
                <li key={p.word} className="flex">
                  <span
                    className="path-step tag flex min-h-11 flex-1 items-center gap-2 border-[3px] border-ink px-2.5 py-1.5 text-[14px] lg:text-[13px] xl:text-[14px]"
                    style={{ "--i": i, "--step-bg": p.bg, backgroundColor: p.bg } as CSSProperties}
                  >
                    <span aria-hidden>{i + 1}</span>
                    {p.word}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <TapeStrip />

      {/* 2 · Four ways in */}
      <section aria-labelledby="ways-title" className="bg-dots section-y bg-paper">
        <div className="container-page">
          <SectionHeading
            id="ways-title"
            eyebrow="Four ways in"
            title={
              <>
                Make things. <span className="text-brand">Start things.</span>
              </>
            }
            intro="Four ways to take part. Try one, or try them all."
          />
          <div className="mt-10 sm:mt-14">
            <WaysIn builtAt={builtAt} />
          </div>
        </div>
      </section>

      {/* 3 · Current challenges */}
      <section aria-labelledby="challenges-title" className="relative border-t-[3px] border-ink bg-grid section-y bg-white">
        <div className="container-page">
          <SectionHeading
            id="challenges-title"
            eyebrow="Challenges"
            title={
              <>
                Pick a challenge. <span className="hl">Make your answer.</span>
              </>
            }
            intro="Draw it, build it, code it or film it. Every challenge has its own page with the steps and how to enter."
            link={{ href: "/challenges/", label: "All challenges" }}
          />
          <div className="mt-10 sm:mt-14">
            <ChallengeTickets challenges={challenges} builtAt={builtAt} />
          </div>
        </div>
      </section>

      {/* 4 · Ideas that started with what if… */}
      <section aria-labelledby="ideas-title" className="relative border-t-[3px] border-ink bg-lilac section-y">
        <div className="container-page">
          <SectionHeading
            id="ideas-title"
            eyebrow="From Silly Idea workshops"
            title={
              <>
                Ideas that started with <span className="text-brand">&ldquo;what if…&rdquo;</span>
              </>
            }
            intro="Real ideas from students at our workshops, in their own words and drawings. No idea is too silly to explore."
            link={{ href: "/ideas/", label: "More from the community" }}
          />
          <div className="mt-8 sm:mt-12">
            <IdeaWall />
          </div>
        </div>
      </section>

      {/* 5 · What's Happening */}
      <section aria-labelledby="happening-title" className="blueprint relative border-t-[3px] border-ink section-y">
        <div className="container-page grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-4 lg:pt-6">
            <SectionHeading id="happening-title" eyebrow="What's Happening" title="On the board" invert intro="Challenges, workshops, events and news from the community." />
            <div className="mt-7">
              <Link href="/whats-happening/" className="btn-light">
                See everything
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
          <div className="relative lg:col-span-8">
            <div className="relative rotate-[0.6deg] border-[3px] border-ink bg-sun p-4 text-ink shadow-[6px_6px_0_var(--color-ink)] sm:p-7 lg:shadow-[10px_10px_0_var(--color-ink)]">
              <span aria-hidden className="absolute -top-3 left-10 h-6 w-24 -rotate-6 border-2 border-ink bg-white" />
              <span aria-hidden className="absolute -top-3 right-10 h-6 w-24 rotate-6 border-2 border-ink bg-white" />
              <p className="tag flex items-center justify-between border-b-[3px] border-ink pb-3">
                <span>Community board</span>
                <span aria-hidden>✶ ✶ ✶</span>
              </p>
              <ul>
                <ChallengeRows challenges={challenges} builtAt={builtAt} />
                {upcoming.map((h) => (
                  <HappeningRow key={h.slug} item={h} />
                ))}
              </ul>
              <div className="mt-2 flex flex-col gap-4 border-t-[3px] border-dashed border-ink pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-md text-[16px] leading-snug font-bold">Next workshop dates land here and on Instagram first.</p>
                <a href={instagram.url} target="_blank" rel="noopener noreferrer" className="btn-secondary shrink-0">
                  <InstagramIcon size={19} />
                  {instagram.handle}
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6 · Become a Member */}
      <section aria-labelledby="join-title" className="relative overflow-hidden border-t-[3px] border-ink bg-sun">
        <Edge kind="zig" color="text-brand" flip className="absolute inset-x-0 top-0" />
        <div className="container-page grid items-center gap-8 pt-16 pb-14 sm:pt-20 sm:pb-20 lg:grid-cols-12">
          <div className="order-2 lg:order-1 lg:col-span-8">
            <h2 id="join-title" className="h-display text-[2.9rem] sm:text-[4.2rem] lg:text-[5rem]">
              Join the community. <span className="inline-block -rotate-1 bg-ink px-2 text-sun">It&apos;s free.</span>
            </h2>
            <ul className="mt-7 flex flex-wrap gap-3 sm:gap-4">
              <li>
                <Sticker tone="white" tilt={-3} className="text-[16px]">
                  Free
                </Sticker>
              </li>
              <li>
                <Sticker tone="mint" tilt={2} className="text-[16px]">
                  About 2 minutes
                </Sticker>
              </li>
              <li>
                <Sticker tone="sky" tilt={-1.5} className="text-[16px]">
                  A parent or guardian signs you up
                </Sticker>
              </li>
            </ul>
            <p className="mt-6 max-w-xl text-[18px] leading-relaxed font-semibold text-ink/85">
              Members hear first about new challenges, workshops and meetups.
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
              <PopupLink kind="membership" href="/register/" className="btn-indigo px-8 py-4 text-[19px] [--btn-shadow:var(--color-ink)]">
                Become a Member
                <ArrowRight size={20} />
              </PopupLink>
              <ArrowLink href="/privacy/" onSun>How we look after your details</ArrowLink>
            </div>
          </div>
          <div className="order-1 flex justify-center lg:order-2 lg:col-span-4">
            <div className="w-40 rotate-2 sm:w-52 lg:w-64">
              <FreeToJoin className="h-auto w-full" label="" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
