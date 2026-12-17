import Link from "next/link";
import { Photo } from "@/components/community/Photo";
import { ChallengeCover, HappeningCover } from "@/components/content/Covers";
import { ChallengeStatusPill } from "@/components/content/LiveStatus";
import { CommunityInAction } from "@/components/home/CommunityInAction";
import { CommunitySpaces } from "@/components/home/CommunitySpaces";
import { HeroWorld } from "@/components/home/HeroWorld";
import { PopupLink } from "@/components/join/Popups";
import { Tag } from "@/components/ui/Kit";
import { SectionHeading } from "@/components/ui/Section";
import { ArrowRight, Bulb, Calendar, Check } from "@/components/ui/glyphs";
import { siteConfig } from "@/config/site";
import { challengeHref, formatChallengeDate, spotlightChallenge } from "@/content/challenges";
import { heroPhoto, showCommunityPhotos } from "@/content/community";
import { CATEGORY_LABEL, formatDate, happeningHref, sortedHappenings } from "@/content/happenings";

const MEMBERSHIP = ["Join challenges", "Explore workshops", "Meet fellow makers", "Free membership"];

/**
 * Homepage, in the V1 order: hero → what's happening → Build Room and Startup IRL → community in action →
 * submit an idea → join. Styling follows the approved V1 design (tinkergram-v1-preview).
 */
export default function HomePage() {
  const builtAt = new Date().toISOString();
  const spotlight = spotlightChallenge(new Date(builtAt));
  const next = sortedHappenings().find((h) => h.status !== "past");
  const short = { day: "numeric", month: "short" } as const;

  return (
    <>
      {/* 1. Hero */}
      <section className="blueprint relative overflow-hidden">
        <span
          aria-hidden
          className="pointer-events-none absolute -top-[170px] -right-[100px] size-[340px] rounded-full border border-white/[0.13] shadow-[0_0_0_35px_rgba(255,255,255,0.025),0_0_0_70px_rgba(255,255,255,0.02)]"
        />
        <div className="container-page relative grid items-center gap-6 pt-11 pb-10 md:min-h-[480px] md:grid-cols-[1.02fr_0.98fr] md:gap-8 md:pt-[54px] md:pb-[56px] lg:gap-[42px]">
          <div className="min-w-0 animate-rise">
            <p className="tag text-sun">{siteConfig.name}</p>
            <h1 className="h-display text-hero mt-[18px] max-w-[680px] text-white">
              Got an idea? <span className="hl text-brand-night">Make something happen.</span>
            </h1>
            <p className="mt-[18px] mb-[26px] max-w-[560px] text-base leading-[1.55] text-white/90 sm:text-lg">
              An open innovation and entrepreneurship community for school students. Explore, take on challenges, build things and meet students like you.
            </p>
            <div className="flex flex-col items-stretch gap-3.5 min-[521px]:flex-row min-[521px]:flex-wrap min-[521px]:items-center">
              <Link href="/activities/" className="btn-primary">
                Explore Activities
                <ArrowRight size={16} />
              </Link>
              <PopupLink kind="membership" href="/register/" className="btn-light">
                Join Community
              </PopupLink>
            </div>
            <ul className="mt-[22px] flex flex-wrap gap-x-[17px] gap-y-2 text-[11px] font-bold text-white/[0.82] sm:text-[12px]">
              {["Free to join", "For school students", "By YoungMinds.app"].map((m) => (
                <li key={m} className="flex items-center gap-1.5">
                  <Check size={14} className="text-sun" />
                  {m}
                </li>
              ))}
            </ul>
          </div>

          {showCommunityPhotos ? (
            <figure className="relative min-w-0 overflow-hidden rounded-[18px] border-[1.5px] border-brand-night shadow-[0_14px_0_rgba(23,24,61,0.14)] md:h-full md:max-h-[440px] md:min-h-[340px]">
              <div className="aspect-[4/3] md:absolute md:inset-0 md:aspect-auto">
                <Photo photo={heroPhoto.photo} sizes="(min-width: 768px) 46vw, 92vw" priority />
              </div>
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-night/90 via-brand-night/55 to-transparent px-4 pt-12 pb-3.5 text-[13px] leading-snug font-bold text-white sm:px-5 sm:text-[14px]">
                {heroPhoto.caption}
              </figcaption>
            </figure>
          ) : (
            <div className="relative mx-auto w-full max-w-[540px] min-w-0 md:max-w-[610px]">
              <HeroWorld />
            </div>
          )}
        </div>
      </section>

      {/* 2. What's happening: the featured challenge and the next event or workshop */}
      <section aria-labelledby="now" className="bg-white py-14 sm:py-[76px]">
        <div className="container-page">
          <SectionHeading
            id="now"
            index="01"
            eyebrow="Start here"
            title="What's happening now?"
            intro="Find something that interests you. Take part, try it out and show us what you make."
            link={{ href: "/activities/", label: "See all activities" }}
          />
          <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
            {spotlight && (
              <article className="card-v1 group relative grid min-w-0 overflow-hidden md:grid-cols-[0.9fr_1.1fr] lg:min-h-[340px]">
                <div aria-hidden className="aspect-[16/10] max-h-[240px] w-full overflow-hidden border-b-[1.5px] border-brand md:aspect-auto md:max-h-none md:border-r-[1.5px] md:border-b-0">
                  <ChallengeCover challenge={spotlight} />
                </div>
                <div className="flex min-w-0 flex-col items-start p-[22px] lg:p-[30px]">
                  <ChallengeStatusPill challenge={spotlight} builtAt={builtAt} />
                  <h3 className="h-display mt-[15px] mb-2 text-[27px] leading-[1.12] tracking-[-0.7px] text-brand">
                    <Link href={challengeHref(spotlight.slug)} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-sun group-hover:decoration-4 group-hover:underline-offset-4">
                      {spotlight.title}
                    </Link>
                  </h3>
                  {spotlight.question && <p className="text-[14px] font-bold text-brand-ink">{spotlight.question}</p>}
                  <p className="mt-2 mb-[18px] line-clamp-3 text-[14px] leading-[1.55] text-brand-muted">{spotlight.intro}</p>
                  <div className="mt-auto flex w-full flex-col items-start gap-3 min-[521px]:flex-row min-[521px]:flex-wrap min-[521px]:items-center min-[521px]:justify-between">
                    {spotlight.opens && spotlight.closes && (
                      <span className="text-[11px] font-black tracking-[1px] text-brand uppercase">
                        {formatChallengeDate(spotlight.opens, short)} – {formatChallengeDate(spotlight.closes, short)}
                      </span>
                    )}
                    <span className="btn-primary min-h-10 px-3.5 py-[9px] text-[13px] max-[520px]:w-full">
                      View challenge
                      <ArrowRight size={15} />
                    </span>
                  </div>
                </div>
              </article>
            )}

            <article className="card-v1 group relative flex min-w-0 flex-col p-[22px] lg:p-[30px]">
              <div className="flex min-h-[54px] items-center gap-3.5">
                <span className="grid size-[46px] shrink-0 place-items-center rounded-[11px] border-2 border-brand-night bg-sun text-brand-night">
                  <Calendar size={20} />
                </span>
                <p className="tag text-brand">Events &amp; workshops</p>
              </div>
              {next ? (
                <div className="mt-5">
                  {next.image && (
                    <span aria-hidden className="mb-4 block aspect-[16/9] overflow-hidden rounded-[10px]">
                      <HappeningCover category={next.category} image={next.image} />
                    </span>
                  )}
                  <p className="tag flex flex-wrap gap-x-3 text-brand-muted">
                    <span className="text-brand">{CATEGORY_LABEL[next.category]}</span>
                    {next.date && <time dateTime={next.date}>{formatDate(next.date, next.endDate)}</time>}
                    {next.draft && <span className="text-danger">Draft · awaiting approval</span>}
                  </p>
                  <h3 className="h-display mt-2 text-[27px] leading-[1.1] text-brand">
                    <Link href={happeningHref(next.slug)} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-sun group-hover:decoration-4 group-hover:underline-offset-4">
                      {next.title}
                    </Link>
                  </h3>
                  <p className="mt-2 line-clamp-3 text-[14px] leading-[1.55] text-brand-muted">{next.summary}</p>
                </div>
              ) : (
                <div className="mt-5">
                  <h3 className="h-display mb-[9px] text-[27px] leading-[1.1] text-brand">New things are taking shape.</h3>
                  <p className="text-[14px] leading-[1.55] text-brand-muted">Workshops, meetups and community activities will appear here as soon as dates are confirmed.</p>
                </div>
              )}
              <span className="mt-5 inline-flex w-fit items-center gap-2 text-[14px] font-black text-brand underline decoration-sun decoration-[3px] underline-offset-[6px]">
                See events
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </span>
              {!next && (
                <div className="mt-auto border-t border-brand-line pt-5 max-lg:mt-6">
                  <span className="inline-flex rounded-[7px] border border-[#d8b900] bg-[#fff8d7] px-2.5 py-1.5 text-[10px] font-black tracking-[1.1px] text-brand uppercase">
                    No event announced yet
                  </span>
                  <p className="mt-2 text-[13px] text-brand-muted">Check back for the next chance to learn, make and meet.</p>
                </div>
              )}
              {!next && <Link href="/activities/#events" className="absolute inset-0" aria-label="See events" />}
            </article>
          </div>
        </div>
      </section>

      {/* 3. Build Room and Startup IRL (no separate pages in V1) */}
      <CommunitySpaces index="02" />

      {/* 4. Community in action (real photos only with guardian permission) */}
      <CommunityInAction index="03" />

      {/* 5. Submit an idea */}
      <section aria-labelledby="what-if" className="bg-white py-14 sm:py-[76px]">
        <div className="container-page">
          <div className="flex flex-col items-start gap-7 rounded-[18px] border-[1.5px] border-brand bg-white p-[23px] shadow-[4px_5px_0_rgba(63,64,140,0.09)] md:flex-row md:items-center md:justify-between md:p-7">
            <div className="min-w-0">
              <Tag index="04">Your ideas belong here</Tag>
              <h2 id="what-if" className="h-display mt-2.5 text-[clamp(1.75rem,3.5vw,2.5rem)] leading-[1.05] tracking-[-1.3px] text-brand">
                Got a <span className="hl text-brand-night">&ldquo;what if…&rdquo;</span> of your own?
              </h2>
              <p className="mt-[13px] max-w-[650px] text-base leading-[1.55] text-brand-muted">
                Tell us what you&apos;ve noticed and what you would change. It doesn&apos;t have to be perfect to get started.
              </p>
            </div>
            <PopupLink kind="idea" href="/submit-idea/" className="btn-primary shrink-0 max-md:w-full">
              <Bulb size={18} />
              Submit an Idea
            </PopupLink>
          </div>
        </div>
      </section>

      {/* 6. Join */}
      <section aria-labelledby="join" className="blueprint py-14 sm:py-[74px]">
        <div className="container-page grid items-center gap-6 md:grid-cols-[1fr_auto] md:gap-9">
          <div className="min-w-0">
            <Tag light index="05">
              Join the community
            </Tag>
            <h2 id="join" className="h-display mt-2.5 mb-[13px] max-w-[680px] text-[clamp(2rem,4vw,3rem)] leading-[1.02] tracking-[-1.5px]">
              Your curiosity deserves a <span className="hl text-brand-night">community.</span>
            </h2>
            <p className="max-w-[620px] text-white/[0.82]">
              Join TinkerGram to take part in challenges, discover workshops and connect with students who share your interests.
            </p>
            <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2.5">
              {MEMBERSHIP.map((m) => (
                <li key={m} className="flex items-center gap-2 text-[13px] font-bold">
                  <Check size={16} className="shrink-0 text-sun" />
                  {m}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col items-start gap-3 md:items-end">
            <PopupLink kind="membership" href="/register/" className="btn-primary max-md:w-full">
              Join Community
              <ArrowRight size={16} />
            </PopupLink>
            <p className="text-[12px] text-white/70">Under 18? A parent or guardian registers you.</p>
          </div>
        </div>
      </section>
    </>
  );
}
