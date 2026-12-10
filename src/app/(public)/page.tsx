import Link from "next/link";
import type { ComponentType } from "react";
import { Countdown } from "@/components/content/Countdown";
import { ChallengeCover, HappeningCover } from "@/components/content/Covers";
import { ChallengeStatusPill } from "@/components/content/LiveStatus";
import { MissionArt } from "@/components/content/MissionArt";
import { ShowcaseCard, ShowcaseEmpty } from "@/components/content/Showcase";
import { HeroDrawing } from "@/components/home/HeroDrawing";
import { Journey } from "@/components/home/Journey";
import { PopupLink } from "@/components/join/Popups";
import { InstagramIcon } from "@/components/ui/icons";
import { CropMarks, FreeBadge, Ruler, Tag } from "@/components/ui/Kit";
import { ArrowLink, SectionHeading } from "@/components/ui/Section";
import { ArrowRight, Bulb, Check, Compass, Cube, Pencil, Rocket, Sparkles, Wrench, type GlyphProps } from "@/components/ui/glyphs";
import { siteConfig } from "@/config/site";
import { challengeHref, challenges, formatChallengeDate, spotlightChallenge, statusAt } from "@/content/challenges";
import { CATEGORY_LABEL, formatDate, happeningHref, sortedHappenings } from "@/content/happenings";
import { showcaseItems } from "@/content/showcase";

type Icon = ComponentType<GlyphProps>;

const THEMES: { title: string; text: string; Icon: Icon }[] = [
  { title: "Tinkering", Icon: Wrench, text: "Take things apart, put them together and find out how they work." },
  { title: "Innovation", Icon: Bulb, text: "Turn “what if?” into something nobody has made before." },
  { title: "Creative problem-solving", Icon: Sparkles, text: "Find more than one answer, then pick the most interesting." },
  { title: "Real-world challenges", Icon: Compass, text: "Work on problems from your school, your street and your city." },
  { title: "Prototyping", Icon: Cube, text: "Make a quick version, test it, improve it." },
  { title: "Entrepreneurship", Icon: Rocket, text: "Think about who your idea helps and how it could grow." },
];

const PATHS: { name: string; line: string; might: string[]; Icon: Icon; bar: string }[] = [
  {
    name: "Explorers",
    line: "You love asking “why?” and “what if?”",
    might: ["Spot something odd and wonder about it", "Draw a wild idea", "Try a challenge just to see what happens"],
    Icon: Compass,
    bar: "bg-sun",
  },
  {
    name: "Creators",
    line: "You love making things, by hand or on a screen.",
    might: ["Sketch, model, design or animate", "Mix art with science and tech", "Show how your idea looks and works"],
    Icon: Pencil,
    bar: "bg-brand",
  },
  {
    name: "Builders",
    line: "You love fixing real problems and making big plans.",
    might: ["Find a problem worth solving", "Prototype and test a fix", "Think about how it could become a venture"],
    Icon: Rocket,
    bar: "bg-brand-night",
  },
];

const MEMBERSHIP = ["Take part in every challenge", "Share your ideas and creations", "Your parent or guardian stays in the loop", "No fees, no adverts"];

export default function HomePage() {
  const builtAt = new Date().toISOString();
  const now = new Date(builtAt);
  const spotlight = spotlightChallenge(now);
  const live = challenges.filter((c) => statusAt(c, now) !== "completed");
  const alsoOpen = challenges.filter((c) => c.slug !== spotlight?.slug && statusAt(c, now) === "active");
  const ideas = showcaseItems().slice(0, 4);
  const latest = sortedHappenings().filter((h) => h.status !== "past").slice(0, 3);
  const short = { day: "numeric", month: "short" } as const;

  return (
    <>
      {/* 1. Hero: the promise, and a blueprint of a silly idea */}
      <section className="blueprint relative overflow-hidden">
        <div className="container-page relative grid items-center gap-12 pt-12 pb-20 sm:pt-16 lg:grid-cols-[1.08fr_1fr] lg:gap-10 lg:pt-20 lg:pb-24">
          <div className="animate-rise">
            <Tag light index="TG">
              {siteConfig.name}
            </Tag>
            <h1 className="h-display mt-6 text-[3rem] leading-[0.95] text-white sm:text-[4.6rem] lg:text-[5.4rem]">
              Every big invention starts as a <span className="hl text-brand-night">silly idea.</span>
            </h1>
            <p className="mt-7 max-w-xl text-xl leading-snug font-bold text-white sm:text-[1.45rem]">{siteConfig.tagline}</p>
            <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-white/75">
              Take on real challenges, experiment, make things your way, and share what you create with other young tinkerers.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
              <PopupLink kind="membership" href="/register/" className="btn-primary px-7 py-3.5 text-base">
                Become a Member
                <ArrowRight size={18} />
              </PopupLink>
              <Link href="/challenges/" className="btn-light px-7 py-3.5 text-base">
                <Bulb size={20} />
                Explore Challenges
              </Link>
            </div>
            <p className="tag mt-8 text-white/60">For school students · A community by {siteConfig.parentOrganisation.name}</p>
          </div>

          <div className="relative mx-auto w-full max-w-[32rem]">
            <HeroDrawing className="w-full" />
            <div className="absolute bottom-0 left-0 sm:hidden">
              <FreeBadge size="sm" />
            </div>
            <div className="absolute bottom-2 left-0 hidden sm:block">
              <FreeBadge size="lg" />
            </div>
          </div>
        </div>
        <Ruler light className="absolute inset-x-0 bottom-0" />
      </section>

      {/* Live strip: what is open right now */}
      {live.length > 0 && (
        <div className="border-b-2 border-brand bg-white">
          <div className="container-page flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:gap-6">
            <p className="tag shrink-0 text-brand-muted">On the workbench</p>
            <ul className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-8">
              {live.map((c) => (
                <li key={c.slug}>
                  <Link href={challengeHref(c.slug)} className="group inline-flex min-h-11 items-center gap-3 font-extrabold text-brand">
                    <ChallengeStatusPill challenge={c} builtAt={builtAt} />
                    <span className="underline decoration-transparent decoration-[3px] underline-offset-4 transition-colors group-hover:decoration-sun">{c.title}</span>
                    <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* 2. Inside TinkerGram: the journey, told through one question */}
      <section aria-labelledby="inside" className="bg-grid section-y bg-white">
        <div className="container-page">
          <SectionHeading
            id="inside"
            index="01"
            eyebrow="Inside TinkerGram"
            title={
              <>
                From <span className="hl text-brand-night">“what if?”</span> to “look what I made”.
              </>
            }
            intro="Every challenge follows the same five steps. Go round once, then again with the next challenge. Each idea makes the next one better."
          />
          <div className="mt-14">
            <Journey />
          </div>
        </div>
      </section>

      {/* 3. The open challenge */}
      {spotlight && (
        <section aria-labelledby="spotlight" className="bg-grid-light section-y relative bg-brand-night text-white">
          <div className="container-page">
            <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
              <CropMarks light>
                <Link href={challengeHref(spotlight.slug)} tabIndex={-1} aria-hidden className="block aspect-[4/3] overflow-hidden rounded-md">
                  <ChallengeCover challenge={spotlight} />
                </Link>
              </CropMarks>

              <div>
                <Tag light index="02">
                  Featured challenge
                </Tag>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <ChallengeStatusPill challenge={spotlight} builtAt={builtAt} />
                  {spotlight.opens && spotlight.closes && (
                    <span className="tag text-white/70">
                      {formatChallengeDate(spotlight.opens, short)} – {formatChallengeDate(spotlight.closes, short)}
                    </span>
                  )}
                </div>
                <h2 id="spotlight" className="h-display mt-5 text-[2.6rem] leading-[0.98] sm:text-6xl">
                  {spotlight.title}
                </h2>
                {spotlight.question && <p className="mt-4 font-display text-xl font-semibold text-sun sm:text-2xl">{spotlight.question}</p>}
                <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-white/75">{spotlight.intro}</p>

                {spotlight.missions && (
                  <ol className="mt-8 divide-y divide-white/15 border-y border-white/15">
                    {spotlight.missions.map((m, i) => (
                      <li key={m.title} className="flex items-center gap-4 py-3.5">
                        <span aria-hidden className="size-14 shrink-0 overflow-hidden rounded-md ring-1 ring-white/20">
                          <MissionArt art={m.art} className="h-full w-full" />
                        </span>
                        <span>
                          <span className="tag block text-sun">Mission 0{i + 1}</span>
                          <span className="mt-0.5 block font-display text-lg font-semibold">{m.title}</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                )}

                <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
                  <Link href={challengeHref(spotlight.slug)} className="btn-primary px-7 py-3.5 text-base">
                    Explore Challenge
                    <ArrowRight size={18} />
                  </Link>
                  {spotlight.reward && <span className="tag text-white/80">🏆 {spotlight.reward.headline}</span>}
                  <Countdown challenge={spotlight} builtAt={builtAt} className="sm:ml-auto" />
                </div>
              </div>
            </div>

            {alsoOpen.length > 0 && (
              <ul className="mt-16 grid gap-4 md:grid-cols-2">
                {alsoOpen.map((c) => (
                  <li key={c.slug}>
                    <Link href={challengeHref(c.slug)} className="group flex items-center gap-5 rounded-lg border-2 border-white/20 p-3 pr-5 transition-colors hover:border-sun">
                      <span aria-hidden className="h-16 w-24 shrink-0 overflow-hidden rounded">
                        <ChallengeCover challenge={c} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="tag block text-white/60">Also open now</span>
                        <span className="h-display mt-1 block text-xl">{c.title}</span>
                      </span>
                      <ArrowRight size={20} className="shrink-0 text-sun transition-transform group-hover:translate-x-1" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* 4. Ideas from the community */}
      <section aria-labelledby="ideas" className="bg-grid section-y bg-paper">
        <div className="container-page">
          <SectionHeading
            id="ideas"
            index="03"
            eyebrow="Ideas from the community"
            title="Pinned to the board."
            intro="Drawings, models, designs and big plans from TinkerGram members, shown with a parent or guardian's permission."
            link={{ href: "/ideas/", label: "See all ideas" }}
          />
          <div className="mt-14">
            {ideas.length ? (
              <ul className="grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
                {ideas.map((item, i) => (
                  <li key={item.id}>
                    <ShowcaseCard item={item} index={i} compact />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="max-w-3xl">
                <ShowcaseEmpty />
              </div>
            )}
          </div>
          <div className="mt-12 flex flex-col gap-3 sm:flex-row">
            <PopupLink kind="idea" href="/submit-idea/" className="btn-primary px-6 py-3 text-base">
              <Bulb size={20} />
              Pin your idea
            </PopupLink>
          </div>
        </div>
      </section>

      {/* 5. What you'll practise */}
      <section aria-labelledby="practise" className="blueprint section-y relative">
        <div className="container-page grid gap-14 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionHeading
              id="practise"
              index="04"
              eyebrow="What you'll practise"
              invert
              title={
                <>
                  Not a one-off contest. A place to <span className="hl text-brand-night">keep making.</span>
                </>
              }
              intro="New challenges, new ideas and new things to build. Along the way you practise the skills real inventors use."
            />
          </div>
          <ol className="border-t border-white/20">
            {THEMES.map(({ title, text, Icon }, i) => (
              <li key={title} className="grid grid-cols-[2.5rem_1fr] gap-x-4 border-b border-white/20 py-6 sm:grid-cols-[3rem_1fr_auto] sm:items-center">
                <span className="tag pt-1.5 text-sun sm:pt-0">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="h-display block text-2xl sm:text-[1.75rem]">{title}</span>
                  <span className="mt-1 block text-[16px] leading-relaxed text-white/70">{text}</span>
                </span>
                <span aria-hidden className="hidden size-12 place-items-center rounded-lg border-2 border-white/25 text-sun sm:grid">
                  <Icon size={22} />
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 6. Find your way in */}
      <section aria-labelledby="paths" className="section-y bg-white">
        <div className="container-page">
          <SectionHeading
            id="paths"
            index="05"
            eyebrow="Find your way in"
            title="Which one sounds like you?"
            intro="There's no test and no level to reach. Start where you like, and switch any time."
          />
          <ul className="mt-14 grid overflow-hidden rounded-xl border-2 border-brand lg:grid-cols-3">
            {PATHS.map(({ name, line, might, Icon, bar }, i) => (
              <li key={name} className={`relative flex flex-col p-7 sm:p-9 ${i > 0 ? "border-t-2 border-brand lg:border-t-0 lg:border-l-2" : ""}`}>
                <span aria-hidden className={`absolute inset-x-0 top-0 h-2 ${bar}`} />
                <div className="flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-lg border-2 border-brand-night bg-sun text-brand-night shadow-[3px_3px_0_var(--color-brand-night)]">
                    <Icon size={24} />
                  </span>
                  <span className="tag text-brand-muted">Path {String.fromCharCode(65 + i)}</span>
                </div>
                <h3 className="h-display mt-7 text-[2.2rem] leading-none text-brand">{name}</h3>
                <p className="mt-3 text-lg leading-snug font-bold text-brand-ink">{line}</p>
                <p className="tag mt-7 text-brand-muted">You might</p>
                <ul className="mt-3 space-y-2.5">
                  {might.map((m) => (
                    <li key={m} className="flex gap-2.5 text-[15.5px] leading-snug text-brand-ink/85">
                      <Check size={18} className="mt-0.5 shrink-0 text-brand" />
                      {m}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 7. What's Happening */}
      <section aria-labelledby="happening" className="bg-grid section-y border-t-2 border-brand bg-paper">
        <div className="container-page grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
          <div>
            <SectionHeading id="happening" index="06" eyebrow="What's Happening" title="Around the community" link={{ href: "/whats-happening/", label: "Everything happening" }} />
            {latest.length ? (
              <ul className="mt-10 border-t-2 border-brand">
                {latest.map((h) => (
                  <li key={h.slug} className="border-b border-brand-line">
                    <Link href={happeningHref(h.slug)} className="group grid gap-5 py-6 sm:grid-cols-[8.5rem_1fr_auto] sm:items-center">
                      <span aria-hidden className="hidden aspect-[4/3] overflow-hidden rounded-md sm:block">
                        <HappeningCover category={h.category} image={h.image} />
                      </span>
                      <span>
                        <span className="tag flex flex-wrap gap-x-3 text-brand-muted">
                          <span className="text-brand">{CATEGORY_LABEL[h.category]}</span>
                          {h.date && <time dateTime={h.date}>{formatDate(h.date, h.endDate)}</time>}
                          {h.draft && <span className="text-danger">Draft · awaiting approval</span>}
                        </span>
                        <span className="h-display mt-1.5 block text-2xl text-brand group-hover:underline group-hover:decoration-sun group-hover:decoration-[3px] group-hover:underline-offset-4">
                          {h.title}
                        </span>
                        <span className="mt-1.5 line-clamp-2 block text-[15.5px] leading-relaxed text-brand-ink/75">{h.summary}</span>
                      </span>
                      <ArrowRight size={22} className="hidden text-brand transition-transform group-hover:translate-x-1 sm:block" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-10 border-y-2 border-brand py-8 text-lg leading-relaxed text-brand-ink/80">
                Events, workshops and news will appear here as soon as they are confirmed. Follow us on Instagram to hear first.
              </p>
            )}
          </div>

          <a
            href={siteConfig.social.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group blueprint relative flex min-h-72 flex-col justify-between overflow-hidden rounded-xl p-8 lg:mt-[6.5rem]"
          >
            <span className="grid size-14 place-items-center rounded-lg bg-sun text-brand-night">
              <InstagramIcon size={28} />
            </span>
            <span>
              <span className="tag block text-sun">Follow the action</span>
              <span className="h-display mt-2 block text-3xl">News and ideas as they happen</span>
              <span className="mt-4 inline-flex items-center gap-2 font-extrabold text-white underline decoration-sun decoration-[3px] underline-offset-[6px]">
                {siteConfig.social.instagram.handle}
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </span>
            </span>
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
      </section>

      {/* 8. Join */}
      <section aria-labelledby="join" className="blueprint relative overflow-hidden">
        <div className="container-page grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <Tag light index="07">
              Become a member
            </Tag>
            <h2 id="join" className="h-display mt-5 text-[2.6rem] leading-[0.98] sm:text-6xl">
              Your ideas deserve a <span className="hl text-brand-night">community.</span>
            </h2>
            <ul className="mt-9 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {MEMBERSHIP.map((m) => (
                <li key={m} className="flex gap-3 text-[16.5px] leading-snug font-bold">
                  <Check size={20} className="mt-0.5 shrink-0 text-sun" />
                  {m}
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
              <PopupLink kind="membership" href="/register/" className="btn-primary px-7 py-3.5 text-base">
                Become a Member
                <ArrowRight size={18} />
              </PopupLink>
              <ArrowLink href="/register/" invert className="sm:ml-4">
                How registration works
              </ArrowLink>
            </div>
            <p className="mt-6 text-sm text-white/65">A parent or guardian registers the student. It takes about two minutes.</p>
          </div>
          <div className="hidden justify-center lg:flex">
            <FreeBadge size="lg" className="scale-125" />
          </div>
        </div>
      </section>
    </>
  );
}
