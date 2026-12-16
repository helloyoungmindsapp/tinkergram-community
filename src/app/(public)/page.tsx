import Link from "next/link";
import { ChallengeCover, HappeningCover } from "@/components/content/Covers";
import { ChallengeStatusPill } from "@/components/content/LiveStatus";
import { OfflineBand } from "@/components/community/OfflineBand";
import { HeroWorld } from "@/components/home/HeroWorld";
import { CommunitySpaces } from "@/components/home/CommunitySpaces";
import { PopupLink } from "@/components/join/Popups";
import { FreeToJoin } from "@/components/ui/FreeToJoin";
import { Ruler, Tag } from "@/components/ui/Kit";
import { SectionHeading } from "@/components/ui/Section";
import { ArrowRight, Bulb, Calendar, Check } from "@/components/ui/glyphs";
import { siteConfig } from "@/config/site";
import { challengeHref, formatChallengeDate, spotlightChallenge } from "@/content/challenges";
import { CATEGORY_LABEL, formatDate, happeningHref, sortedHappenings } from "@/content/happenings";
import { showCommunityPhotos } from "@/content/community";

const MEMBERSHIP = ["Join challenges", "Explore workshops", "Meet fellow makers", "Free membership"];

/**
 * Homepage, in the V1 order: hero → what's happening now → the two community spaces →
 * (workshop photos, once guardian permission is confirmed) → your own "what if…" → join.
 */
export default function HomePage() {
  const builtAt = new Date().toISOString();
  const spotlight = spotlightChallenge(new Date(builtAt));
  const next = sortedHappenings().find((h) => h.status !== "past");
  const short = { day: "numeric", month: "short" } as const;

  return (
    <>
      {/* Hero: "ideas can become anything", with the mascot walking through the drawing */}
      <section className="blueprint relative overflow-hidden">
        <div className="container-page relative grid items-center gap-8 pt-9 pb-14 sm:gap-12 sm:pt-14 sm:pb-20 lg:grid-cols-[1.08fr_1fr] lg:gap-10 lg:pt-20 lg:pb-24">
          <div className="animate-rise">
            <p className="font-display text-xl font-semibold tracking-[0.01em] text-sun sm:text-[1.35rem]">{siteConfig.name}</p>
            <h1 className="h-display mt-4 text-[2.75rem] leading-[0.95] text-white sm:mt-6 sm:text-[4.4rem] lg:text-[5rem]">
              Got an idea? <span className="hl text-brand-night">Make something happen.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-snug font-bold text-white/90 sm:mt-7 sm:text-[1.35rem]">
              An open innovation and entrepreneurship community for school students. Explore, take on challenges, build things and meet students like you.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:items-center">
              <Link href="/activities/" className="btn-primary px-7 py-3.5 text-base">
                Explore Activities
                <ArrowRight size={18} />
              </Link>
              <PopupLink kind="membership" href="/register/" className="btn-light px-7 py-3.5 text-base">
                Join Community
              </PopupLink>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-1.5 text-sm font-bold text-white/80">
              {["Free to join", "For school students", "By YoungMinds.app"].map((m) => (
                <li key={m} className="flex items-center gap-1.5">
                  <Check size={16} className="text-sun" />
                  {m}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative -mx-3 sm:mx-auto sm:w-full sm:max-w-[38rem]">
            <HeroWorld />
          </div>
        </div>
        <Ruler light className="absolute inset-x-0 bottom-0" />
      </section>

      {/* 01 What's happening now: the open challenge and the next event or workshop */}
      <section aria-labelledby="now" className="bg-grid bg-white py-14 sm:py-20">
        <div className="container-page">
          <SectionHeading
            id="now"
            index="01"
            eyebrow="Start here"
            title="What's happening now?"
            intro="Find something that interests you. Take part, try it out and show us what you make."
            link={{ href: "/activities/", label: "See all activities" }}
          />
          <div className="mt-9 grid gap-6 lg:grid-cols-[1.45fr_1fr]">
            {spotlight && (
              <article className="card-v1 group relative grid overflow-hidden sm:grid-cols-[0.95fr_1.05fr]">
                <div aria-hidden className="aspect-[16/10] overflow-hidden border-b-2 border-brand sm:aspect-auto sm:border-r-2 sm:border-b-0">
                  <ChallengeCover challenge={spotlight} />
                </div>
                <div className="flex flex-col p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <ChallengeStatusPill challenge={spotlight} builtAt={builtAt} />
                    {spotlight.opens && spotlight.closes && (
                      <span className="tag text-brand-muted">
                        {formatChallengeDate(spotlight.opens, short)} – {formatChallengeDate(spotlight.closes, short)}
                      </span>
                    )}
                  </div>
                  <h3 className="h-display mt-4 text-[1.85rem] leading-[1.02] text-brand">
                    <Link href={challengeHref(spotlight.slug)} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-sun group-hover:decoration-4 group-hover:underline-offset-4">
                      {spotlight.title}
                    </Link>
                  </h3>
                  {spotlight.question && <p className="mt-2 font-bold text-brand-ink">{spotlight.question}</p>}
                  <p className="mt-2 line-clamp-3 text-[15.5px] leading-relaxed text-brand-ink/75">{spotlight.intro}</p>
                  <span className="btn-primary mt-auto self-start px-5 py-2.5 text-sm max-sm:mt-5 sm:mt-6">
                    View challenge
                    <ArrowRight size={16} />
                  </span>
                </div>
              </article>
            )}

            <article className="card-v1 group relative flex flex-col p-5 sm:p-6">
              <p className="tag flex items-center gap-2 text-brand">
                <span className="grid size-9 place-items-center rounded-lg bg-sun text-brand-night">
                  <Calendar size={18} />
                </span>
                Events &amp; workshops
              </p>
              {next ? (
                <>
                  {next.image && (
                    <span aria-hidden className="mt-4 block aspect-[16/9] overflow-hidden rounded-lg">
                      <HappeningCover category={next.category} image={next.image} />
                    </span>
                  )}
                  <p className="tag mt-4 flex flex-wrap gap-x-3 text-brand-muted">
                    <span className="text-brand">{CATEGORY_LABEL[next.category]}</span>
                    {next.date && <time dateTime={next.date}>{formatDate(next.date, next.endDate)}</time>}
                    {next.draft && <span className="text-danger">Draft · awaiting approval</span>}
                  </p>
                  <h3 className="h-display mt-2 text-2xl text-brand">
                    <Link href={happeningHref(next.slug)} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-sun group-hover:decoration-4 group-hover:underline-offset-4">
                      {next.title}
                    </Link>
                  </h3>
                  <p className="mt-2 line-clamp-3 text-[15.5px] leading-relaxed text-brand-ink/75">{next.summary}</p>
                </>
              ) : (
                <>
                  <h3 className="h-display mt-4 text-2xl text-brand">New things are taking shape.</h3>
                  <p className="mt-2 text-[15.5px] leading-relaxed text-brand-ink/75">
                    Workshops, meetups and community activities will appear here as soon as dates are confirmed.
                  </p>
                </>
              )}
              <span className="mt-auto inline-flex items-center gap-2 pt-5 font-extrabold text-brand">
                See events
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </span>
              {!next && <Link href="/activities/#events" className="absolute inset-0" aria-label="See events" />}
            </article>
          </div>
        </div>
      </section>

      {/* 02 Community spaces: Build Room and Startup IRL, introduced here (no separate pages in V1) */}
      <CommunitySpaces index="02" />

      {/* Real workshop photos: only once guardian permission for public use is confirmed */}
      {showCommunityPhotos && <OfflineBand index="→" />}

      {/* 03 Your own idea */}
      <section aria-labelledby="what-if" className="bg-paper py-14 sm:py-20">
        <div className="container-page">
          <div className="card-v1 grid items-center gap-6 p-6 sm:p-9 lg:grid-cols-[1fr_auto] lg:gap-12">
            <div>
              <Tag index="03">Your ideas belong here</Tag>
              <h2 id="what-if" className="h-display mt-4 text-[2.1rem] leading-[1.02] text-brand sm:text-[2.8rem]">
                Got a <span className="hl text-brand-night">&ldquo;what if…&rdquo;</span> of your own?
              </h2>
              <p className="mt-3 max-w-2xl text-lg leading-relaxed text-brand-ink/80">
                Tell us what you&apos;ve noticed and what you would change. It doesn&apos;t have to be perfect to get started.
              </p>
            </div>
            <PopupLink kind="idea" href="/submit-idea/" className="btn-primary self-start px-6 py-3.5 text-base lg:self-center">
              <Bulb size={20} />
              Submit an Idea
            </PopupLink>
          </div>
        </div>
      </section>

      {/* 04 Join */}
      <section aria-labelledby="join" className="blueprint relative overflow-hidden">
        <div className="container-page grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.4fr_1fr] lg:py-24">
          <div>
            <div className="flex items-end justify-between gap-3">
              <div>
                <Tag light index="04">
                  Join the community
                </Tag>
                <h2 id="join" className="h-display mt-5 text-[2.4rem] leading-[0.98] sm:text-6xl">
                  Your curiosity deserves a <span className="hl text-brand-night">community.</span>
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
                Join Community
                <ArrowRight size={18} />
              </PopupLink>
            </div>
            <p className="mt-5 text-sm text-white/75">A parent or guardian registers you. Takes about 2 minutes.</p>
          </div>
          <div className="hidden justify-center lg:flex">
            <FreeToJoin className="w-64" />
          </div>
        </div>
      </section>
    </>
  );
}
