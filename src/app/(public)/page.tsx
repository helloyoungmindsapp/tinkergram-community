import Link from "next/link";
import type { ComponentType } from "react";
import { Countdown } from "@/components/content/Countdown";
import { ChallengeCover, HappeningCover } from "@/components/content/Covers";
import { ChallengeStatusPill } from "@/components/content/LiveStatus";
import { MissionArt } from "@/components/content/MissionArt";
import { ShowcaseCard, ShowcaseEmpty } from "@/components/content/Showcase";
import { HeroDrawing } from "@/components/home/HeroDrawing";
import { Journey } from "@/components/home/Journey";
import { PathPicker } from "@/components/home/PathPicker";
import { PopupLink } from "@/components/join/Popups";
import { InstagramIcon } from "@/components/ui/icons";
import { FreeToJoin } from "@/components/ui/FreeToJoin";
import { CropMarks, RewardTag, Ruler, SWIPE_ROW, Tag } from "@/components/ui/Kit";
import { ArrowLink, SectionHeading } from "@/components/ui/Section";
import { ArrowRight, Bulb, Check, Compass, Cube, Rocket, Sparkles, Wrench, type GlyphProps } from "@/components/ui/glyphs";
import { siteConfig } from "@/config/site";
import { challengeHref, challenges, formatChallengeDate, spotlightChallenge, statusAt } from "@/content/challenges";
import { CATEGORY_LABEL, formatDate, happeningHref, sortedHappenings } from "@/content/happenings";
import { showcaseItems } from "@/content/showcase";

type Icon = ComponentType<GlyphProps>;

const SKILLS: { title: string; Icon: Icon }[] = [
  { title: "Tinkering", Icon: Wrench },
  { title: "Inventing", Icon: Bulb },
  { title: "Problem-solving", Icon: Sparkles },
  { title: "Real-world thinking", Icon: Compass },
  { title: "Prototyping", Icon: Cube },
  { title: "Big-plan thinking", Icon: Rocket },
];

const MEMBERSHIP = ["Join every challenge", "Share what you make", "A parent or guardian stays in the loop", "No fees. No ads."];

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
        <div className="container-page relative grid items-center gap-8 pt-9 pb-14 sm:gap-12 sm:pt-14 sm:pb-20 lg:grid-cols-[1.08fr_1fr] lg:gap-10 lg:pt-20 lg:pb-24">
          <div className="animate-rise">
            <p className="font-display text-xl font-semibold tracking-[0.01em] text-sun sm:text-[1.35rem]">{siteConfig.name}</p>
            <h1 className="h-display mt-4 text-[2.75rem] leading-[0.95] text-white sm:mt-6 sm:text-[4.6rem] lg:text-[5.4rem]">
              Every big invention starts as a <span className="hl text-brand-night">silly idea.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-snug font-bold text-white sm:mt-7 sm:text-[1.45rem]">{siteConfig.tagline}</p>
            <p className="mt-2 text-[17px] font-semibold text-sun sm:text-lg">Got an idea? Let&apos;s build it!</p>
            <div className="mt-7 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:items-center">
              <PopupLink kind="membership" href="/register/" className="btn-primary px-7 py-3.5 text-base">
                Become a Member
                <ArrowRight size={18} />
              </PopupLink>
              <Link href="/challenges/" className="btn-light px-7 py-3.5 text-base">
                <Bulb size={20} />
                Explore Challenges
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[22rem] sm:max-w-[32rem]">
            <HeroDrawing className="w-full" />
            <FreeToJoin className="absolute -bottom-[3%] -left-[4%] w-[40%]" />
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
                From <span className="hl text-brand-night">“what if?”</span> to “look what I made!”
              </>
            }
            intro="Five steps. Follow one idea all the way."
          />
          <div className="mt-8 sm:mt-12">
            <Journey />
          </div>
        </div>
      </section>

      {/* 3. The open challenge */}
      {spotlight && (
        <section aria-labelledby="spotlight" className="bg-grid-light section-y relative bg-brand-night text-white">
          <div className="container-page">
            <div className="grid items-center gap-9 sm:gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
              <CropMarks light>
                <Link href={challengeHref(spotlight.slug)} tabIndex={-1} aria-hidden className="block aspect-[16/10] overflow-hidden rounded-md sm:aspect-[4/3]">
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
                {!spotlight.missions && <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-white/75">{spotlight.intro}</p>}

                {spotlight.missions && (
                  <ol className="mt-6 divide-y divide-white/15 border-y border-white/15">
                    {spotlight.missions.map((m, i) => (
                      <li key={m.title} className="flex items-center gap-4 py-3">
                        <span aria-hidden className="size-12 shrink-0 overflow-hidden rounded-md ring-1 ring-white/20 sm:size-14">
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

                <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-9 sm:gap-4">
                  <Link href={challengeHref(spotlight.slug)} className="btn-primary w-full px-7 py-3.5 text-base sm:w-auto">
                    Explore Challenge
                    <ArrowRight size={18} />
                  </Link>
                  {spotlight.reward && <RewardTag light>{spotlight.reward.headline}</RewardTag>}
                  <Countdown challenge={spotlight} builtAt={builtAt} className="sm:ml-auto" />
                </div>
              </div>
            </div>

            {alsoOpen.length > 0 && (
              <ul className="mt-10 grid gap-4 sm:mt-16 md:grid-cols-2">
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
            title={
              <>
                See what others are <span className="hl text-brand-night">making.</span>
              </>
            }
            intro="Real ideas from TinkerGram members."
            link={{ href: "/ideas/", label: "See all ideas" }}
          />
          <div className="mt-8 sm:mt-12">
            {ideas.length ? (
              <ul className={`${SWIPE_ROW} pt-5 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-7 sm:gap-y-12 sm:overflow-visible sm:px-0 lg:grid-cols-4`}>
                {ideas.map((item, i) => (
                  <li key={item.id} className="w-[72%] shrink-0 snap-start sm:w-auto">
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
          <div className="mt-8 flex flex-col gap-3 sm:mt-12 sm:flex-row">
            <PopupLink kind="idea" href="/submit-idea/" className="btn-primary px-6 py-3 text-base">
              <Bulb size={20} />
              Pin your idea
            </PopupLink>
          </div>
        </div>
      </section>

      {/* 5. Find your way in: tap the type that sounds like you */}
      <section aria-labelledby="paths" className="section-y bg-white">
        <div className="container-page">
          <SectionHeading id="paths" index="04" eyebrow="Find your way in" title="Which one sounds like you?" intro="Tap one. No tests, no levels. Switch any time." />
          <div className="mt-8 sm:mt-12">
            <PathPicker />
          </div>
        </div>
      </section>

      {/* 6. Skills: what every challenge levels up */}
      <section aria-labelledby="skills" className="blueprint relative py-12 sm:py-16">
        <div className="container-page grid gap-8 lg:grid-cols-[1fr_2fr] lg:items-center lg:gap-14">
          <div>
            <Tag light index="05">
              Skills you&apos;ll pick up
            </Tag>
            <h2 id="skills" className="h-display mt-4 text-[2rem] leading-[1.02] sm:text-[2.6rem]">
              Every challenge <span className="hl text-brand-night">levels you up.</span>
            </h2>
          </div>
          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
            {SKILLS.map(({ title, Icon }) => (
              <li key={title} className="flex min-h-14 items-center gap-3 rounded-[10px] border-2 border-white/25 px-3 py-2.5 font-display text-[1.05rem] leading-tight font-semibold sm:text-lg">
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-md bg-sun text-brand-night">
                  <Icon size={19} />
                </span>
                {title}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 7. What's Happening */}
      <section aria-labelledby="happening" className="bg-grid section-y border-t-2 border-brand bg-paper">
        <div className="container-page grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
          <div>
            <SectionHeading id="happening" index="06" eyebrow="What's Happening" title="What's new" link={{ href: "/whats-happening/", label: "Everything happening" }} />
            {latest.length ? (
              <ul className="mt-8 border-t-2 border-brand">
                {latest.map((h) => (
                  <li key={h.slug} className="border-b border-brand-line">
                    <Link href={happeningHref(h.slug)} className="group grid gap-5 py-5 sm:grid-cols-[8.5rem_1fr_auto] sm:items-center sm:py-6">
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
              <p className="mt-8 border-y-2 border-brand py-6 text-lg leading-relaxed font-semibold text-brand-ink/85">
                Events and news land here first. Follow us on Instagram so you don&apos;t miss a thing.
              </p>
            )}
          </div>

          <a
            href={siteConfig.social.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group blueprint relative flex items-center gap-5 overflow-hidden rounded-xl p-5 sm:p-7 lg:mt-[6.5rem] lg:min-h-72 lg:flex-col lg:items-start lg:justify-between lg:p-8"
          >
            <span className="grid size-14 shrink-0 place-items-center rounded-lg bg-sun text-brand-night">
              <InstagramIcon size={28} />
            </span>
            <span>
              <span className="tag block text-sun">Follow the action</span>
              <span className="h-display mt-1.5 block text-2xl lg:text-3xl">See it first on Instagram</span>
              <span className="mt-2 inline-flex items-center gap-2 font-extrabold lg:mt-4 text-white underline decoration-sun decoration-[3px] underline-offset-[6px]">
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
        <div className="container-page grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.4fr_1fr] lg:py-28">
          <div>
            <div className="flex items-end justify-between gap-3">
              <div>
                <Tag light index="07">
                  Become a member
                </Tag>
                <h2 id="join" className="h-display mt-5 text-[2.4rem] leading-[0.98] sm:text-6xl">
                  Your ideas deserve a <span className="hl text-brand-night">community.</span>
                </h2>
              </div>
              <FreeToJoin className="w-24 shrink-0 sm:w-32 lg:hidden" />
            </div>
            <ul className="mt-7 grid gap-x-8 gap-y-3 sm:mt-9 sm:grid-cols-2">
              {MEMBERSHIP.map((m) => (
                <li key={m} className="flex gap-3 text-[16.5px] leading-snug font-bold">
                  <Check size={20} className="mt-0.5 shrink-0 text-sun" />
                  {m}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:items-center">
              <PopupLink kind="membership" href="/register/" className="btn-primary px-7 py-3.5 text-base">
                Become a Member
                <ArrowRight size={18} />
              </PopupLink>
              <ArrowLink href="/register/" invert className="sm:ml-4">
                How it works
              </ArrowLink>
            </div>
            <p className="mt-5 text-sm text-white/70">A parent or guardian signs you up. Takes about 2 minutes.</p>
          </div>
          <div className="hidden justify-center lg:flex">
            <FreeToJoin className="w-64" />
          </div>
        </div>
      </section>
    </>
  );
}
