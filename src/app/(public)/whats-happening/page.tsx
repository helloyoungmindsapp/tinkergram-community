import type { Metadata } from "next";
import Link from "next/link";
import { HappeningCard } from "@/components/content/HappeningCard";
import { InstagramIcon } from "@/components/ui/icons";
import { ArrowRight, Calendar, Frame } from "@/components/ui/glyphs";
import { EmptyState, PageHero, SectionHeading } from "@/components/ui/Section";
import { Tag } from "@/components/ui/Kit";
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
        title={
          <>
            News from the <span className="hl text-brand-night">workbench.</span>
          </>
        }
        intro="Events, workshops, announcements, student achievements and exhibitions: everything happening across the community, in one place."
      >
        <ul aria-label="What you'll find here" className="flex flex-wrap gap-2">
          {CATEGORY_ORDER.map((c) => (
            <li key={c} className={`tag rounded-md border-2 px-2.5 py-1 font-bold ${present.has(c) ? "border-sun bg-sun text-brand-night" : "border-white/25 text-white/70"}`}>
              {CATEGORY_LABEL[c]}
            </li>
          ))}
        </ul>
      </PageHero>

      <section aria-labelledby="now" className="bg-grid bg-white"><div className="container-page section-y">
        <SectionHeading id="now" index="01" eyebrow="Now and next" title="Latest from the community" />
        <div className="mt-12 grid gap-8">
          {featured ? (
            <>
              <HappeningCard item={featured} layout="wide" />
              {rest.length > 0 && (
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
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
      </div></section>

      {/* Challenges live on their own page; this strip only points there. */}
      <section aria-label="Challenges" className="blueprint">
        <Link href="/challenges/" className="group container-page flex flex-col gap-6 py-12 sm:flex-row sm:items-center sm:justify-between">
          <span>
            <Tag light index="→">Challenges</Tag>
            <span className="h-display mt-3 block text-3xl sm:text-4xl">Looking for challenges? They have their own page.</span>
          </span>
          <span className="btn-primary shrink-0 px-6 py-3">
            Explore Challenges
            <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      </section>

      <section aria-labelledby="past" className="container-page section-y">
        <SectionHeading id="past" index="02" eyebrow="Archive" title="Previous activities" />
        <div className="mt-12">
          {past.length ? (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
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

      <section aria-label="Follow TinkerGram" className="container-page pb-20">
        <a
          href={siteConfig.social.instagram.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex flex-col items-start gap-5 rounded-xl border-2 border-brand p-6 transition-[transform,box-shadow] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--color-sun)] sm:flex-row sm:items-center sm:p-8"
        >
          <span className="grid size-14 shrink-0 place-items-center rounded-lg bg-brand text-sun">
            <InstagramIcon size={28} />
          </span>
          <span className="flex-1">
            <span className="h-display block text-2xl text-brand">Never miss an update</span>
            <span className="mt-1 block text-brand-ink/75">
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
