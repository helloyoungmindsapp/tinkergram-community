import type { Metadata } from "next";
import Link from "next/link";
import { HappeningCard } from "@/components/content/HappeningCard";
import { InstagramIcon } from "@/components/ui/icons";
import { ArrowRight, Bulb, Calendar, Frame } from "@/components/ui/glyphs";
import { EmptyState, PageHero, SectionHeading } from "@/components/ui/Section";
import { siteConfig } from "@/config/site";
import { CATEGORY_LABEL, sortedHappenings, type HappeningCategory } from "@/content/happenings";

export const metadata: Metadata = {
  title: "What's Happening",
  description: "Events, workshops, announcements, student achievements and exhibitions from the TinkerGram Community.",
  alternates: { canonical: "/whats-happening/" },
};

const CATEGORY_ORDER: HappeningCategory[] = ["event", "workshop", "community", "announcement", "achievement", "exhibition"];

export default function WhatsHappeningPage() {
  const all = sortedHappenings();
  const current = all.filter((h) => h.status !== "past");
  const past = all.filter((h) => h.status === "past");
  const [featured, ...rest] = current;
  const present = new Set(all.map((h) => h.category));

  return (
    <>
      <PageHero
        eyebrow="What's Happening"
        title="News from the TinkerGram workbench"
        intro="Events, workshops, announcements, student achievements and exhibitions: everything happening across the community, in one place."
      >
        <ul aria-label="What you'll find here" className="flex flex-wrap gap-2">
          {CATEGORY_ORDER.map((c) => (
            <li key={c} className={`rounded-full px-3.5 py-1.5 text-sm font-extrabold ${present.has(c) ? "bg-brand text-white" : "border border-brand-line bg-white text-brand-muted"}`}>
              {CATEGORY_LABEL[c]}
            </li>
          ))}
        </ul>
      </PageHero>

      <section aria-labelledby="now" className="container-page py-14 sm:py-20">
        <SectionHeading id="now" eyebrow="Now and next" title="Latest from the community" />
        <div className="mt-10 grid gap-7">
          {featured ? (
            <>
              <HappeningCard item={featured} layout="wide" />
              {rest.length > 0 && (
                <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((h) => (
                    <HappeningCard key={h.slug} item={h} />
                  ))}
                </div>
              )}
            </>
          ) : (
            <EmptyState icon={<Calendar size={26} />} title="Nothing announced just yet">
              New events and workshops will appear here as soon as they are confirmed.
            </EmptyState>
          )}
        </div>
      </section>

      {/* Challenges live on their own page; this band only points there. */}
      <section aria-label="Challenges" className="container-page">
        <Link
          href="/challenges/"
          className="group flex flex-col gap-5 rounded-[1.75rem] bg-sun p-6 transition hover:-translate-y-1 hover:shadow-[0_24px_40px_-28px_rgba(36,37,90,0.6)] sm:flex-row sm:items-center sm:justify-between sm:p-9"
        >
          <span className="flex items-center gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white text-brand">
              <Bulb size={28} />
            </span>
            <span>
              <span className="block font-display text-2xl font-extrabold text-brand-night sm:text-3xl">Looking for challenges?</span>
              <span className="mt-1 block font-semibold text-brand-ink/80">They have their own page: see what&apos;s open now.</span>
            </span>
          </span>
          <span className="btn-indigo shrink-0 px-6 py-3">
            Explore Challenges
            <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      </section>

      <section aria-labelledby="past" className="container-page py-14 sm:py-20">
        <SectionHeading id="past" eyebrow="Archive" title="Previous activities" />
        <div className="mt-10">
          {past.length ? (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {past.map((h) => (
                <HappeningCard key={h.slug} item={h} />
              ))}
            </div>
          ) : (
            <EmptyState icon={<Frame size={26} />} title="The story is just beginning">
              Past events, exhibitions and student achievements will be kept here.
            </EmptyState>
          )}
        </div>
      </section>

      <section aria-label="Follow TinkerGram" className="container-page pb-6">
        <a
          href={siteConfig.social.instagram.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex flex-col items-start gap-4 rounded-[1.75rem] border-2 border-brand-line p-6 transition hover:border-brand sm:flex-row sm:items-center sm:p-8"
        >
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand text-sun">
            <InstagramIcon size={28} />
          </span>
          <span className="flex-1">
            <span className="block font-display text-2xl font-bold text-brand">Never miss an update</span>
            <span className="mt-1 block text-brand-muted">
              Follow <strong className="text-brand">{siteConfig.social.instagram.handle}</strong> on Instagram.
            </span>
          </span>
          <ArrowRight size={22} className="text-brand transition-transform group-hover:translate-x-1" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </section>
    </>
  );
}
