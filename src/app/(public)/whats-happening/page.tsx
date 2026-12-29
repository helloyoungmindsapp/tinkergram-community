import type { Metadata } from "next";
import Link from "next/link";
import { ActivitySection } from "@/components/activities/ActivityLists";
import { EventCards } from "@/components/content/EventCards";
import { WeeklyProgrammes } from "@/components/programmes/WeeklyProgrammes";
import { HappeningCard } from "@/components/content/HappeningCard";
import { HappeningList } from "@/components/content/HappeningList";
import { InstagramIcon } from "@/components/ui/icons";
import { Calendar, Users } from "@/components/ui/glyphs";
import { Sticker } from "@/components/ui/Kit";
import { EmptyState, PageHero, SectionHeading } from "@/components/ui/Section";
import { siteConfig } from "@/config/site";
import { challenges } from "@/content/challenges";
import { sortedHappenings, type HappeningCategory } from "@/content/happenings";

export const metadata: Metadata = {
  title: "What's Happening",
  description: "Current challenges, the weekly programmes (Tech Tuesday, What If Wednesday and Founder Friday), and upcoming workshops and activities at the TinkerGram Community.",
  alternates: { canonical: "/whats-happening/" },
};

const CATEGORY_ORDER: HappeningCategory[] = ["workshop", "event", "community", "announcement", "achievement", "exhibition"];

export default function WhatsHappeningPage() {
  const builtAt = new Date().toISOString();
  const all = sortedHappenings().filter((h) => !h.founderFriday);
  const founder = sortedHappenings().filter((h) => h.founderFriday);
  const current = all.filter((h) => h.status !== "past");
  const past = all.filter((h) => h.status === "past");
  const [featured, ...rest] = current;
  const { instagram } = siteConfig.social;

  return (
    <>
      <PageHero
        eyebrow="What's Happening"
        title={
          <>
            What&apos;s <span className="inline-block -rotate-1 bg-ink px-2 text-sun">happening.</span>
          </>
        }
        intro="Challenges, programmes, workshops and activities. Everything going on at TinkerGram, in one place."
        edge="text-paper"
      >
        <nav aria-label="On this page">
          <ul className="flex flex-wrap gap-3">
            {[
              { href: "#challenges-title", label: "Challenges", tone: "mint" as const },
              { href: "#ways-title", label: "Weekly programmes", tone: "white" as const },
              { href: "#board", label: "Workshops", tone: "sky" as const },
            ].map((l, i) => (
              <li key={l.href}>
                <a href={l.href} className="inline-flex min-h-12 items-center">
                  <Sticker as="span" tone={l.tone} tilt={i % 2 ? 2 : -1.5} className="text-[14px] uppercase">
                    {l.label} ↓
                  </Sticker>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHero>

      {/* The activity open this week, if there is one */}
      <ActivitySection
        show="current"
        builtAt={builtAt}
        className="border-b-[3px] border-ink bg-white section-y"
        heading={<SectionHeading id="this-week" eyebrow="What If Wednesday" title="This Week" intro="One wild question. Your imagination." />}
      />

      {/* Featured: the challenges, each with its own page */}
      <section aria-labelledby="challenges-title" className="bg-paper section-y">
        <div className="container-page">
          <SectionHeading id="challenges-title" eyebrow="Featured" title="Challenges" intro="Each one has its own page, steps and deadline." />
          <div className="mt-10">
            <EventCards challenges={challenges} builtAt={builtAt} />
          </div>
        </div>
      </section>

      {/* The three weekly programmes */}
      <section aria-labelledby="ways-title" className="bg-dots border-t-[3px] border-ink section-y bg-white">
        <div className="container-page">
          <SectionHeading id="ways-title" eyebrow="Every week" title="Weekly programmes" intro="Make on Tuesday. Imagine on Wednesday. Explore startups on Friday." />
          <div className="mt-7 sm:mt-12">
            <WeeklyProgrammes builtAt={builtAt} />
          </div>
          <p className="mt-8 text-[16px] font-semibold sm:text-[17px]">
            Looking for our offline workshops?{" "}
            <Link href="/workshops/" className="link">
              See Silly Idea → Startup
            </Link>
          </p>
        </div>
      </section>

      <ActivitySection
        show="next"
        builtAt={builtAt}
        className="border-t-[3px] border-ink bg-white section-y"
        heading={<SectionHeading id="next-activity" eyebrow="What If Wednesday" title="Coming Next" intro="One wild question. Your imagination." />}
      />

      {/* Founder Friday: its sessions, coming up first. Add one as a happening with founderFriday: true. */}
      <section aria-labelledby="founder-friday" className="border-t-[3px] border-ink bg-mint section-y">
        <div className="container-page">
          <SectionHeading id="founder-friday" eyebrow="Founder Friday" title="Founder-led sessions" intro="Meet people who build things. Hear how they found a real problem, shaped an idea and started." />
          <div className="mt-8 sm:mt-10">
            {founder.length > 0 ? (
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[...founder.filter((h) => h.status !== "past"), ...founder.filter((h) => h.status === "past")].map((h) => (
                  <li key={h.slug}>
                    <HappeningCard item={h} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={<Users size={28} />}
                title="Sessions will be listed here"
                action={
                  <a href={instagram.url} target="_blank" rel="noopener noreferrer" className="btn-primary max-w-full [overflow-wrap:anywhere]">
                    <InstagramIcon size={19} />
                    Follow {instagram.handle}
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                }
              >
                No founder session has been announced yet. New dates land here and on Instagram first.
              </EmptyState>
            )}
          </div>
        </div>
      </section>

      {/* Upcoming workshops and activities */}
      <section aria-labelledby="board" className="border-t-[3px] border-ink bg-paper section-y">
        <div className="container-page">
          <SectionHeading id="board" eyebrow="Coming up" title="Workshops and activities" />
          <div className="mt-8 max-w-4xl">
            {featured && <HappeningCard item={featured} layout="wide" />}
            {rest.length > 0 && (
              <div className="mt-8">
                <HappeningList items={rest} order={CATEGORY_ORDER} />
              </div>
            )}
            {!featured && (
              <EmptyState
                icon={<Calendar size={28} />}
                title="Next dates are on their way"
                action={
                  <a href={instagram.url} target="_blank" rel="noopener noreferrer" className="btn-primary max-w-full [overflow-wrap:anywhere]">
                    <InstagramIcon size={19} />
                    Follow {instagram.handle}
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                }
              >
                Next workshop dates land here and on Instagram first.
              </EmptyState>
            )}
          </div>
        </div>
      </section>

      <ActivitySection
        show="past"
        builtAt={builtAt}
        className="border-t-[3px] border-ink bg-white section-y"
        heading={<SectionHeading id="past-activities" eyebrow="Archive" title="Past Activities" />}
      />

      {past.length > 0 && (
        <section aria-labelledby="past" className="border-t-[3px] border-ink bg-white">
          <div className="container-page section-y">
            <SectionHeading id="past" eyebrow="Archive" title="Earlier" />
            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {past.map((h) => (
                <HappeningCard key={h.slug} item={h} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
