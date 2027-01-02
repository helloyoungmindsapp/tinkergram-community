import Link from "next/link";
import { EventCards } from "@/components/content/EventCards";
import { ExperiencePair } from "@/components/home/ExperiencePair";
import { HeroScene } from "@/components/home/HeroScene";
import { PopupLink } from "@/components/join/Popups";
import { BecomeYoungMaker } from "@/components/programmes/BecomeYoungMaker";
import { FreeToJoin } from "@/components/ui/FreeToJoin";
import { Edge, Sticker, TapeStrip } from "@/components/ui/Kit";
import { ArrowLink, SectionHeading } from "@/components/ui/Section";
import { ArrowRight } from "@/components/ui/glyphs";
import { challenges } from "@/content/challenges";

export default function HomePage() {
  const builtAt = new Date().toISOString();

  return (
    <>
      {/* 1 · Hero */}
      <section aria-labelledby="hero-title" className="relative overflow-hidden bg-paper">
        <div className="container-page grid items-center gap-8 pt-6 pb-10 sm:gap-10 sm:pt-12 sm:pb-16 lg:grid-cols-12 lg:gap-10 lg:pt-16 lg:pb-20">
          <div className="min-w-0 lg:col-span-6">
            <Sticker tone="indigo" tilt={-2} className="text-[13px] tracking-[0.04em] uppercase">
              TinkerGram Community
            </Sticker>
            <h1 id="hero-title" className="h-display mt-4 text-[2.3rem] min-[375px]:text-[2.5rem] min-[420px]:text-[2.8rem] sm:mt-5 sm:text-[4.6rem] lg:text-[3.2rem] xl:text-[3.4rem]">
              Got an{" "}
              <span className="relative inline-block -rotate-2 border-[3px] border-ink bg-sun px-2 shadow-[4px_4px_0_var(--color-ink)] sm:px-3">idea?</span>
              <br />
              Make something <span className="text-brand">happen.</span>
            </h1>
            <p className="mt-4 max-w-xl text-[17px] leading-relaxed font-semibold text-ink/85 sm:mt-6 sm:text-[20px]">
              An open innovation and entrepreneurship community for school students. Think, experiment, take on challenges, turn ideas
              into startups, and meet other young founders.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:gap-4">
              <PopupLink kind="membership" href="/register/" className="btn-primary px-7 py-3.5 text-[18px]">
                Become a Member
                <ArrowRight size={19} />
              </PopupLink>
              <Link href="/whats-happening/" className="btn-secondary px-7 py-3.5 text-[18px]">
                What&apos;s Happening
              </Link>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-6">
            <HeroScene />
          </div>
        </div>
      </section>

      <TapeStrip />

      {/* 2 · What's Happening: the current events */}
      <section aria-labelledby="happening-title" className="bg-grid section-y bg-white">
        <div className="container-page">
          <SectionHeading
            id="happening-title"
            eyebrow="What's Happening"
            title={
              <>
                Happening now <span className="hl">at TinkerGram.</span>
              </>
            }
            intro="Pick a challenge and take it on your way."
            link={{ href: "/whats-happening/", label: "See everything" }}
          />
          <div className="mt-7 sm:mt-14">
            <EventCards challenges={challenges} builtAt={builtAt} />
          </div>
        </div>
      </section>

      {/* 3 · The two halves of the community */}
      <section aria-labelledby="pair-title" className="bg-dots relative border-t-[3px] border-ink section-y bg-paper">
        <div className="container-page">
          <SectionHeading
            id="pair-title"
            eyebrow="Find your room"
            title={
              <>
                Love making things? <span className="text-brand">Got a business idea?</span>
              </>
            }
            intro="There's a place for you either way. No idea yet? Try both."
          />
          <div className="mt-7 sm:mt-14">
            <ExperiencePair />
          </div>
          {/* As wide as the two cards above it. */}
          <div className="mx-auto max-w-[32rem] pt-2 lg:max-w-[64rem] lg:pt-4">
            <BecomeYoungMaker home />
          </div>
        </div>
      </section>

      {/* 4 · Become a Member */}
      <section aria-labelledby="join-title" className="relative overflow-hidden border-t-[3px] border-ink bg-sun">
        <Edge kind="zig" color="text-paper" flip className="absolute inset-x-0 top-0" />
        <div className="container-page grid items-center gap-8 pt-12 pb-10 sm:pt-20 sm:pb-20 lg:grid-cols-12">
          <div className="order-2 lg:order-1 lg:col-span-8">
            <h2 id="join-title" className="h-display text-[2.4rem] min-[375px]:text-[2.7rem] sm:text-[4.2rem] lg:text-[5rem]">
              Join the community. <span className="inline-block -rotate-1 bg-ink px-2 text-sun">It&apos;s free.</span>
            </h2>
            <ul className="mt-5 flex flex-wrap gap-3 sm:mt-7 sm:gap-4">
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
            <p className="mt-5 max-w-xl text-[17px] leading-relaxed font-semibold text-ink/85 sm:mt-6 sm:text-[18px]">
              Members hear first about new challenges, workshops and meetups.
            </p>
            <div className="mt-6 flex flex-col gap-4 sm:mt-8 sm:flex-row sm:items-center">
              <PopupLink kind="membership" href="/register/" className="btn-indigo px-8 py-4 text-[19px] [--btn-shadow:var(--color-ink)]">
                Become a Member
                <ArrowRight size={20} />
              </PopupLink>
              <ArrowLink href="/privacy/" onSun>How we look after your details</ArrowLink>
            </div>
          </div>
          {/* The badge is decoration: left out on phones to keep the band short. */}
          <div className="order-1 hidden justify-center sm:flex lg:order-2 lg:col-span-4">
            <div className="w-40 rotate-2 sm:w-52 lg:w-64">
              <FreeToJoin className="h-auto w-full" label="" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
