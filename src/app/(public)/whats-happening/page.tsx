import type { Metadata } from "next";
import Link from "next/link";
import { ChallengeRows } from "@/components/content/Bulletin";
import { HappeningCard } from "@/components/content/HappeningCard";
import { HappeningList } from "@/components/content/HappeningList";
import { InstagramIcon } from "@/components/ui/icons";
import { ArrowRight, Calendar, Frame } from "@/components/ui/glyphs";
import { Sticker, TapeStrip } from "@/components/ui/Kit";
import { EmptyState, PageHero, SectionHeading } from "@/components/ui/Section";
import { siteConfig } from "@/config/site";
import { challenges } from "@/content/challenges";
import { CATEGORY_LABEL, sortedHappenings, type HappeningCategory } from "@/content/happenings";

export const metadata: Metadata = {
  title: "What's Happening",
  description: "Challenges, workshops, events, announcements, student achievements and exhibitions from the TinkerGram Community.",
  alternates: { canonical: "/whats-happening/" },
};

const CATEGORY_ORDER: HappeningCategory[] = ["workshop", "event", "community", "announcement", "achievement", "exhibition"];

export default function WhatsHappeningPage() {
  const builtAt = new Date().toISOString();
  const all = sortedHappenings();
  const current = all.filter((h) => h.status !== "past");
  const past = all.filter((h) => h.status === "past");
  const [featured, ...rest] = current;
  const present = CATEGORY_ORDER.filter((c) => all.some((h) => h.category === c));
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
        intro="Challenges, workshops, events and news from the community. All in one place."
        edge="text-paper"
      >
        <ul aria-label="On this page" className="flex flex-wrap gap-2.5">
          <li>
            <Sticker tone="mint" tilt={-2} className="text-[14px] uppercase">
              Challenges
            </Sticker>
          </li>
          {present.map((c, i) => (
            <li key={c}>
              <Sticker tone="white" tilt={i % 2 ? 2 : -1.5} className="text-[14px] uppercase">
                {CATEGORY_LABEL[c]}
              </Sticker>
            </li>
          ))}
        </ul>
      </PageHero>

      {/* Featured: the newest current item, as a poster */}
      {featured && (
        <section aria-labelledby="featured" className="bg-paper pt-12 sm:pt-16">
          <div className="container-page">
            <h2 id="featured" className="sr-only">
              Featured
            </h2>
            <HappeningCard item={featured} layout="wide" />
          </div>
        </section>
      )}

      {/* The board: open challenges, then dated news */}
      <section aria-labelledby="board" className="bg-paper section-y">
        <div className="container-page grid gap-12 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-5">
            <SectionHeading id="board" eyebrow="Now and next" title="On the board" />
            <ul className="mt-8 border-[3px] border-ink bg-sun px-4 shadow-[5px_5px_0_var(--color-ink)] sm:px-6">
              <ChallengeRows challenges={challenges} builtAt={builtAt} />
            </ul>
            <Link href="/challenges/" className="btn-secondary mt-6">
              All challenges
              <ArrowRight size={18} />
            </Link>
          </div>
          <div className="min-w-0 lg:col-span-7">
            <h2 className="tag text-brand lg:mt-2">Workshops, events and news</h2>
            <div className="mt-4">
              {rest.length ? (
                <HappeningList items={rest} order={CATEGORY_ORDER} />
              ) : featured ? null : (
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
        </div>
      </section>

      <TapeStrip />

      <section aria-labelledby="past" className="bg-white">
        <div className="container-page section-y">
          <SectionHeading id="past" eyebrow="Archive" title="Earlier" />
          <div className="mt-10">
            {past.length ? (
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {past.map((h) => (
                  <HappeningCard key={h.slug} item={h} />
                ))}
              </div>
            ) : (
              <EmptyState icon={<Frame size={28} />} title="The story is just beginning">
                Past events, exhibitions and student achievements will be kept here.
              </EmptyState>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
