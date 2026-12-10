import Link from "next/link";
import type { ComponentType } from "react";
import { ChallengeCover } from "@/components/content/Covers";
import { HappeningCard } from "@/components/content/HappeningCard";
import { ChallengeStatusPill } from "@/components/content/LiveStatus";
import { MissionArt } from "@/components/content/MissionArt";
import { ShowcaseCard, ShowcaseEmpty } from "@/components/content/Showcase";
import { SketchArt } from "@/components/content/SketchArt";
import { BenefitList, type Benefit } from "@/components/home/BenefitList";
import { PopupLink } from "@/components/join/Popups";
import { InstagramIcon } from "@/components/ui/icons";
import {
  ArrowRight,
  Bulb,
  Calendar,
  Check,
  Compass,
  Cube,
  Pencil,
  Rocket,
  Search,
  Share,
  Sparkles,
  Trophy,
  Wrench,
  type GlyphProps,
} from "@/components/ui/glyphs";
import { siteConfig } from "@/config/site";
import { challengeHref, challenges, formatChallengeDate, spotlightChallenge, statusAt } from "@/content/challenges";
import { sortedHappenings } from "@/content/happenings";
import { showcaseItems } from "@/content/showcase";

const MOTTO = "No idea is a bad idea. Every great innovation can begin with a seemingly silly idea.";

const BENEFITS: Benefit[] = [
  { label: "Free to join", icon: "sparkles" },
  { label: "For school students", icon: "cap" },
  { label: `A community by ${siteConfig.parentOrganisation.name}`, icon: "users" },
];

type Icon = ComponentType<GlyphProps>;

const JOURNEY: { verb: string; text: string; Icon: Icon }[] = [
  { verb: "Discover", Icon: Search, text: "Find a challenge or a question that makes you curious." },
  { verb: "Explore", Icon: Compass, text: "Look closely at the problem. Ask why, and what if." },
  { verb: "Experiment", Icon: Wrench, text: "Try things out. Sketch, test, break it, try again." },
  { verb: "Create", Icon: Pencil, text: "Draw it, build it, design it or animate it, your way." },
  { verb: "Share", Icon: Share, text: "Send it to TinkerGram and inspire the next idea." },
];

const THEMES: { title: string; text: string; Icon: Icon }[] = [
  { title: "Tinkering", Icon: Wrench, text: "Take things apart, put them together and find out how they work." },
  { title: "Innovation", Icon: Bulb, text: "Turn “what if?” into something nobody has made before." },
  { title: "Creative problem-solving", Icon: Sparkles, text: "Find more than one answer, then pick the most interesting." },
  { title: "Real-world challenges", Icon: Compass, text: "Work on problems from your school, your street and your city." },
  { title: "Prototyping", Icon: Cube, text: "Make a quick version, test it, improve it." },
  { title: "Entrepreneurship", Icon: Rocket, text: "Think about who your idea helps and how it could grow." },
];

const PATHS: { name: string; line: string; might: string[]; Icon: Icon; look: string; chip: string }[] = [
  {
    name: "Explorers",
    line: "You love asking “why?” and “what if?”",
    might: ["Spot something odd and wonder about it", "Draw a wild idea", "Try a challenge just to see what happens"],
    Icon: Compass,
    look: "bg-sun text-brand-night",
    chip: "bg-brand text-sun",
  },
  {
    name: "Creators",
    line: "You love making things, by hand or on a screen.",
    might: ["Sketch, model, design or animate", "Mix art with science and tech", "Show how your idea looks and works"],
    Icon: Pencil,
    look: "bg-white text-brand-ink ring-1 ring-brand-line",
    chip: "bg-sun text-brand-night",
  },
  {
    name: "Builders",
    line: "You love fixing real problems and making big plans.",
    might: ["Find a problem worth solving", "Prototype and test a fix", "Think about how it could become a venture"],
    Icon: Rocket,
    look: "bg-brand text-white",
    chip: "bg-sun text-brand-night",
  },
];

const MEMBERSHIP: string[] = [
  "Free to join",
  "Take part in every challenge",
  "Share your ideas and creations with the TinkerGram team",
  "Your parent or guardian stays in the loop",
];

export default function HomePage() {
  const builtAt = new Date().toISOString();
  const now = new Date(builtAt);
  const spotlight = spotlightChallenge(now);
  const alsoOpen = challenges.filter((c) => c.slug !== spotlight?.slug && statusAt(c, now) === "active");
  const ideas = showcaseItems().slice(0, 4);
  const latest = sortedHappenings().filter((h) => h.status !== "past").slice(0, 2);
  const short = { day: "numeric", month: "short" } as const;

  return (
    <>
      {/* 1. Hero */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="bg-dots absolute inset-y-0 left-0 w-1/2 [mask-image:linear-gradient(to_right,black,transparent)] opacity-60" />
        <div className="container-page relative grid items-center gap-14 pt-10 pb-16 sm:pt-14 sm:pb-20 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:pt-16 lg:pb-24">
          <div className="animate-rise">
            <p className="chip">
              <span aria-hidden className="h-2 w-2 rounded-full bg-sun ring-2 ring-sun/30" />
              {siteConfig.name}
            </p>
            <h1 className="mt-6 font-display text-[2.9rem] leading-[0.98] font-extrabold tracking-[-0.01em] text-brand sm:text-7xl lg:text-[5rem]">
              Every big invention starts as a{" "}
              <span className="relative inline-block whitespace-nowrap">
                <span aria-hidden className="absolute -inset-x-2 bottom-[0.06em] h-[0.42em] -rotate-1 rounded-md bg-sun" />
                <span className="relative">silly idea.</span>
              </span>
            </h1>
            <p className="mt-7 max-w-xl text-xl leading-snug font-bold text-brand-ink sm:text-[1.5rem] sm:leading-[1.35]">{siteConfig.tagline}</p>
            <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-brand-muted">
              Take on real challenges, experiment, make things your way and share what you create with other young
              tinkerers.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <PopupLink kind="membership" href="/register/" className="btn-primary px-7 py-3.5 text-base">
                Become a Member
                <ArrowRight size={18} />
              </PopupLink>
              <Link href="/challenges/" className="btn-indigo px-7 py-3.5 text-base">
                <Bulb size={20} />
                Explore Challenges
              </Link>
            </div>
            <BenefitList items={BENEFITS} />
          </div>

          {/* Collage: a challenge, an idea in a notebook, the motto */}
          <div aria-hidden className="relative mx-auto aspect-[4/5] w-full max-w-[34rem] sm:aspect-[5/6]">
            {spotlight && (
              <div className="absolute top-[2%] left-0 w-[80%] -rotate-[2deg] rounded-[1.6rem] bg-white p-2.5 shadow-[0_30px_60px_-34px_rgba(29,30,74,0.7)] ring-1 ring-brand-line">
                <div className="relative aspect-[16/11] overflow-hidden rounded-[1.2rem]">
                  <ChallengeCover challenge={spotlight} eager />
                </div>
                <div className="flex items-center justify-between gap-3 px-2 pt-3 pb-1">
                  <span className="truncate font-display text-base font-bold text-brand sm:text-xl">{spotlight.title}</span>
                  <span className="hidden rounded-full bg-sun px-2.5 py-0.5 text-xs font-black text-brand-night sm:inline">Challenge</span>
                </div>
              </div>
            )}
            <div className="absolute right-0 bottom-0 w-[50%] rotate-[4deg] rounded-[1.3rem] bg-white p-2 shadow-[0_26px_50px_-30px_rgba(29,30,74,0.75)] ring-1 ring-brand-line">
              <div className="aspect-[4/3] overflow-hidden rounded-[0.9rem]">
                <SketchArt sketch="umbrella" />
              </div>
              <p className="px-1.5 pt-2 pb-1 font-display text-[13px] leading-tight font-bold text-brand sm:text-[15px]">What if umbrellas sang?</p>
            </div>
            <div className="absolute bottom-[8%] left-[4%] w-[42%] -rotate-[3deg] rounded-2xl bg-brand p-4 text-white shadow-[0_26px_50px_-30px_rgba(29,30,74,0.9)] sm:p-5">
              <span className="text-[11px] font-black tracking-[0.14em] text-sun uppercase">Our motto</span>
              <p className="mt-1.5 font-display text-[15px] leading-snug font-semibold sm:text-lg">&ldquo;No idea is a bad idea.&rdquo;</p>
            </div>
            <span className="absolute top-0 right-[2%] grid size-16 rotate-12 place-items-center rounded-full bg-sun text-center font-display text-xs leading-tight font-black text-brand-night shadow-lg sm:size-20 sm:text-sm">
              Free
              <br />
              to join
            </span>
          </div>
        </div>
        <p className="sr-only">{MOTTO}</p>
      </section>

      {/* 2. Explore & get inspired */}
      <section aria-labelledby="inspired" className="bg-paper">
        <div className="container-page py-16 sm:py-24">
          <div className="max-w-2xl">
            <p className="text-[13px] font-extrabold tracking-[0.14em] text-brand-muted uppercase">Explore &amp; get inspired</p>
            <h2 id="inspired" className="mt-3 font-display text-[2.3rem] leading-[1.04] font-extrabold text-brand sm:text-[3.4rem]">
              Pick a challenge. See what others imagined.
            </h2>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-[1.12fr_1fr] lg:gap-8">
            {/* Featured challenge */}
            {spotlight && (
              <article className="group relative flex min-w-0 flex-col overflow-hidden rounded-[1.75rem] bg-white ring-1 ring-brand-line transition hover:-translate-y-1 hover:shadow-[0_28px_50px_-30px_rgba(36,37,90,0.55)]">
                <div className="relative aspect-[16/9] overflow-hidden">
                  <div className="h-full w-full transition-transform duration-700 group-hover:scale-[1.03]">
                    <ChallengeCover challenge={spotlight} />
                  </div>
                  <div className="absolute inset-x-0 top-0 flex flex-wrap items-center justify-between gap-2 p-4 sm:p-5">
                    <span className="rounded-full bg-white/95 px-3 py-1 text-[13px] font-extrabold tracking-[0.06em] text-brand uppercase shadow-sm">Featured challenge</span>
                    <ChallengeStatusPill challenge={spotlight} builtAt={builtAt} />
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-8">
                  <h3 className="font-display text-[2rem] leading-tight font-extrabold text-brand sm:text-[2.4rem]">
                    <Link href={challengeHref(spotlight.slug)} className="outline-none after:absolute after:inset-0 after:content-['']">
                      {spotlight.title}
                    </Link>
                  </h3>
                  {spotlight.question && <p className="mt-2 font-display text-xl font-semibold text-brand-ink">{spotlight.question}</p>}
                  <p className="mt-3 text-[16.5px] leading-relaxed text-brand-ink/85">{spotlight.intro}</p>
                  {spotlight.missions && (
                    <ol aria-label="Missions" className="mt-6 grid grid-cols-3 gap-3">
                      {spotlight.missions.map((m, i) => (
                        <li key={m.title} className="min-w-0 overflow-hidden rounded-2xl bg-paper ring-1 ring-brand-line">
                          <span className="block aspect-[4/3]">
                            <MissionArt art={m.art} />
                          </span>
                          <span className="block px-2.5 pt-2 pb-3 sm:px-3">
                            <span className="hidden text-[11px] font-black tracking-[0.12em] text-brand-muted sm:block">MISSION 0{i + 1}</span>
                            <span className="block text-[13px] leading-tight font-extrabold break-words text-brand sm:text-sm">{m.short}</span>
                          </span>
                        </li>
                      ))}
                    </ol>
                  )}
                  <span className="flex-1" />
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {spotlight.opens && spotlight.closes && (
                      <li className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-sm font-bold text-brand">
                        <Calendar size={15} />
                        {formatChallengeDate(spotlight.opens, short)} – {formatChallengeDate(spotlight.closes, short)}
                      </li>
                    )}
                    {spotlight.missions && (
                      <li className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-sm font-bold text-brand">
                        <Sparkles size={15} />
                        {spotlight.missions.length} missions
                      </li>
                    )}
                    {spotlight.reward && (
                      <li className="inline-flex items-center gap-1.5 rounded-full bg-sun px-3 py-1 text-sm font-extrabold text-brand-night">
                        <Trophy size={15} />
                        {spotlight.reward.headline}
                      </li>
                    )}
                  </ul>
                  <span aria-hidden className="btn-indigo pointer-events-none mt-6 self-start">
                    Explore Challenge
                    <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </article>
            )}

            {/* Ideas from the community */}
            <div className="flex min-w-0 flex-col gap-6">
              <div className="bg-dots-light relative flex-1 overflow-hidden rounded-[1.75rem] bg-brand p-6 text-white sm:p-8">
                <p className="text-[13px] font-extrabold tracking-[0.14em] text-sun uppercase">Ideas from the community</p>
                <h3 className="mt-2 font-display text-[1.9rem] leading-tight font-extrabold">Made by young tinkerers</h3>
                <div className="mt-6">
                  {ideas.length ? (
                    <ul className="grid grid-cols-2 gap-4">
                      {ideas.map((item, i) => (
                        <li key={item.id}>
                          <ShowcaseCard item={item} index={i} compact />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <ShowcaseEmpty invert />
                  )}
                </div>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Link href="/ideas/" className="btn-primary px-6 py-3 text-base">
                    See more ideas
                    <ArrowRight size={18} />
                  </Link>
                  <PopupLink kind="idea" href="/submit-idea/" className="btn inline-flex px-6 py-3 text-base text-white ring-2 ring-white/35 hover:bg-white/10">
                    <Bulb size={18} />
                    Share your idea
                  </PopupLink>
                </div>
              </div>

              {alsoOpen.map((c) => (
                <Link
                  key={c.slug}
                  href={challengeHref(c.slug)}
                  className="group flex items-center gap-4 rounded-[1.4rem] bg-white p-3 pr-5 ring-1 ring-brand-line transition hover:-translate-y-0.5 hover:ring-brand/30"
                >
                  <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl">
                    <ChallengeCover challenge={c} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-black tracking-[0.12em] text-brand-muted uppercase">Also open now</span>
                    <span className="block truncate font-display text-xl font-bold text-brand">{c.title}</span>
                  </span>
                  <ArrowRight size={20} className="shrink-0 text-brand transition-transform group-hover:translate-x-1" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. The journey */}
      <section aria-labelledby="journey" className="container-page py-16 sm:py-24">
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
          <div>
            <p className="text-[13px] font-extrabold tracking-[0.14em] text-brand-muted uppercase">How TinkerGram works</p>
            <h2 id="journey" className="mt-3 font-display text-[2.3rem] leading-[1.04] font-extrabold text-brand sm:text-[3.4rem]">
              From &ldquo;what if?&rdquo; to &ldquo;look what I made&rdquo;
            </h2>
          </div>
          <p className="text-lg leading-relaxed text-brand-ink/85 lg:pb-2">
            Every challenge follows the same path. Go through it once, then again with the next challenge. Each idea
            makes the next one better.
          </p>
        </div>
        <ol className="relative mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:gap-3">
          <span aria-hidden className="absolute top-8 right-[10%] left-[10%] hidden h-1 rounded-full bg-[repeating-linear-gradient(90deg,var(--color-sun)_0_14px,transparent_14px_24px)] lg:block" />
          {JOURNEY.map(({ verb, text, Icon }, i) => (
            <li key={verb} className="relative flex gap-4 rounded-[1.4rem] bg-white p-5 ring-1 ring-brand-line lg:flex-col lg:bg-transparent lg:p-2 lg:text-center lg:ring-0">
              <span className={`grid size-16 shrink-0 place-items-center rounded-2xl ring-8 ring-white lg:mx-auto ${i % 2 ? "bg-brand text-sun" : "bg-sun text-brand-night"}`}>
                <Icon size={28} />
              </span>
              <span>
                <span className="block text-xs font-black tracking-[0.14em] text-brand-muted">0{i + 1}</span>
                <span className="block font-display text-2xl font-extrabold tracking-wide text-brand uppercase">{verb}</span>
                <span className="mt-1 block leading-relaxed text-brand-ink/85">{text}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* 4. What students get into */}
      <section aria-labelledby="skills" className="relative overflow-hidden bg-brand-night text-white">
        <div aria-hidden className="bg-dots-light absolute inset-0 opacity-50" />
        <div className="container-page relative py-16 sm:py-24">
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
            <div>
              <p className="text-[13px] font-extrabold tracking-[0.14em] text-sun uppercase">What you&apos;ll get into</p>
              <h2 id="skills" className="mt-3 font-display text-[2.3rem] leading-[1.04] font-extrabold sm:text-[3.4rem]">
                Not a one-off contest. A place to keep making.
              </h2>
            </div>
            <p className="text-lg leading-relaxed text-white/80 lg:pb-2">
              TinkerGram keeps going: new challenges, new ideas and new things to build. Along the way you practise the
              skills real inventors use.
            </p>
          </div>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {THEMES.map(({ title, text, Icon }, i) => (
              <li key={title} className="rounded-[1.4rem] bg-white/[0.06] p-6 ring-1 ring-white/10 transition hover:bg-white/[0.1]">
                <span className={`grid size-12 place-items-center rounded-xl ${i === 1 || i === 4 ? "bg-sun text-brand-night" : "bg-brand text-sun"}`}>
                  <Icon size={24} />
                </span>
                <p className="mt-5 font-display text-2xl font-bold">{title}</p>
                <p className="mt-1.5 leading-relaxed text-white/75">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. Explorers, Creators, Builders */}
      <section aria-labelledby="paths" className="container-page py-16 sm:py-24">
        <div className="max-w-2xl">
          <p className="text-[13px] font-extrabold tracking-[0.14em] text-brand-muted uppercase">Find your way in</p>
          <h2 id="paths" className="mt-3 font-display text-[2.3rem] leading-[1.04] font-extrabold text-brand sm:text-[3.4rem]">Which one sounds like you?</h2>
          <p className="mt-4 text-lg leading-relaxed text-brand-ink/85">There&apos;s no test and no level to reach. Start where you like, and switch any time.</p>
        </div>
        <ul className="mt-10 grid gap-5 lg:grid-cols-3">
          {PATHS.map(({ name, line, might, Icon, look, chip }) => (
            <li key={name} className={`flex flex-col rounded-[1.75rem] p-7 sm:p-8 ${look}`}>
              <span className={`grid size-14 place-items-center rounded-2xl ${chip}`}>
                <Icon size={28} />
              </span>
              <p className="mt-6 font-display text-[2.2rem] leading-none font-extrabold">{name}</p>
              <p className="mt-3 text-lg leading-snug font-bold">{line}</p>
              <p className="mt-6 text-xs font-black tracking-[0.14em] uppercase opacity-70">You might</p>
              <ul className="mt-2.5 space-y-2">
                {might.map((m) => (
                  <li key={m} className="flex gap-2.5 leading-snug">
                    <Check size={18} className="mt-0.5 shrink-0" />
                    {m}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      {/* 6. What's Happening */}
      <section aria-labelledby="happening" className="bg-paper">
        <div className="container-page py-16 sm:py-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[13px] font-extrabold tracking-[0.14em] text-brand-muted uppercase">What&apos;s Happening</p>
              <h2 id="happening" className="mt-3 font-display text-[2.3rem] leading-[1.04] font-extrabold text-brand sm:text-[3.4rem]">Around the community</h2>
            </div>
            <Link href="/whats-happening/" className="group inline-flex min-h-11 items-center gap-1.5 font-extrabold text-brand underline decoration-sun decoration-2 underline-offset-[6px] hover:decoration-brand">
              Everything happening
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="mt-10 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
            {latest.length ? (
              <div className="grid gap-6">
                {latest.map((h) => (
                  <HappeningCard key={h.slug} item={h} layout="wide" />
                ))}
              </div>
            ) : (
              <div className="flex flex-col justify-center rounded-[1.5rem] border-2 border-dashed border-brand-line bg-white p-7 sm:p-9">
                <p className="font-display text-2xl font-bold text-brand">Events, workshops and showcases will appear here</p>
                <p className="mt-2 max-w-lg leading-relaxed text-brand-ink/80">
                  Challenges have their own page. Here you&apos;ll find everything else going on at TinkerGram.
                </p>
                <Link href="/challenges/" className="link mt-4 self-start font-bold">See the challenges</Link>
              </div>
            )}
            <a
              href={siteConfig.social.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-dots-light relative flex min-h-56 flex-col justify-between overflow-hidden rounded-[1.5rem] bg-brand p-7 text-white transition hover:-translate-y-1"
            >
              <span aria-hidden className="absolute -right-16 -bottom-16 h-48 w-48 rounded-full border-[24px] border-sun" />
              <span className="grid size-14 place-items-center rounded-2xl bg-sun text-brand">
                <InstagramIcon size={28} />
              </span>
              <span className="relative mt-8">
                <span className="block font-display text-3xl font-bold">Follow the action</span>
                <span className="mt-2 block text-white/80">News and updates as they happen.</span>
                <span className="mt-5 inline-flex items-center gap-2 font-extrabold text-sun">
                  {siteConfig.social.instagram.handle}
                  <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                </span>
              </span>
              <span className="sr-only">(opens Instagram in a new tab)</span>
            </a>
          </div>
        </div>
      </section>

      {/* 7. Membership */}
      <section aria-labelledby="join" className="container-page pt-16 sm:pt-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-sun px-6 py-12 sm:px-12 sm:py-14">
          <div aria-hidden className="bg-dots absolute inset-0 opacity-40" />
          <div aria-hidden className="absolute -top-20 -right-20 h-56 w-56 rounded-full border-[26px] border-brand/90" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.25fr_1fr]">
            <div>
              <p className="text-[13px] font-extrabold tracking-[0.14em] text-brand uppercase">Become a member</p>
              <h2 id="join" className="mt-3 font-display text-[2.3rem] leading-[1.04] font-extrabold text-brand-night sm:text-5xl">
                Your ideas deserve a community
              </h2>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {MEMBERSHIP.map((w) => (
                  <li key={w} className="flex gap-2.5 font-bold text-brand-ink">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand text-sun">
                      <Check size={14} strokeWidth={3} />
                    </span>
                    {w}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end">
              <PopupLink kind="membership" href="/register/" className="btn-indigo px-8 py-4 text-lg">
                Become a Member
                <ArrowRight size={20} />
              </PopupLink>
              <p className="text-sm font-bold text-brand-ink/80 lg:text-right">Free. A parent or guardian registers.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
