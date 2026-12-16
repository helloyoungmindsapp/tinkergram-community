import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HappeningCard } from "@/components/content/HappeningCard";
import { HappeningCover } from "@/components/content/Covers";
import { ShareBar } from "@/components/content/ShareBar";
import { StatusBadge, happeningTone } from "@/components/content/StatusBadge";
import { ArrowLeft, ArrowRight, Calendar, MapPin } from "@/components/ui/glyphs";
import { CropMarks, Ruler, Tag } from "@/components/ui/Kit";
import {
  CATEGORY_LABEL,
  HAPPENING_STATUS_LABEL,
  formatDate,
  getHappening,
  happeningHref,
  publishedHappenings,
  sortedHappenings,
} from "@/content/happenings";

export const dynamicParams = false;

export function generateStaticParams() {
  const list = publishedHappenings();
  // Static export needs at least one page. With nothing published yet, this placeholder renders the 404 page.
  return list.length ? list.map((h) => ({ slug: h.slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const h = getHappening((await params).slug);
  if (!h) return {};
  return {
    title: h.title,
    description: h.summary,
    alternates: { canonical: happeningHref(h.slug) },
    openGraph: { title: h.title, description: h.summary, url: happeningHref(h.slug), type: "article" },
  };
}

export default async function HappeningPage({ params }: { params: Promise<{ slug: string }> }) {
  const h = getHappening((await params).slug);
  if (!h) notFound();
  const more = sortedHappenings().filter((o) => o.slug !== h.slug).slice(0, 3);
  const internal = h.action?.href.startsWith("/");

  return (
    <article>
      <header className="blueprint relative overflow-hidden">
        <div className="container-page max-w-5xl pt-10 pb-20 sm:pt-12">
          <Link href="/activities/#events" className="-my-2 inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-white/75 hover:text-white">
            <ArrowLeft size={16} />
            What&apos;s Happening
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <StatusBadge tone={happeningTone[h.status]}>{HAPPENING_STATUS_LABEL[h.status]}</StatusBadge>
            <span className="tag text-sun">{CATEGORY_LABEL[h.category]}</span>
            {h.draft && <span className="tag rounded-md border-2 border-dashed border-danger/60 bg-danger-soft px-2.5 py-1 font-bold text-danger">Draft · awaiting approval</span>}
          </div>
          <h1 className="h-display mt-5 text-[2.6rem] leading-[1] sm:text-6xl lg:text-[4.2rem]">{h.title}</h1>
          {(h.date || h.location) && (
            <p className="tag mt-6 flex flex-wrap gap-x-6 gap-y-2 text-white/75">
              {h.date && (
                <span className="inline-flex items-center gap-2">
                  <Calendar size={16} />
                  <time dateTime={h.date}>{formatDate(h.date, h.endDate)}</time>
                </span>
              )}
              {h.location && (
                <span className="inline-flex items-center gap-2">
                  <MapPin size={16} />
                  {h.location}
                </span>
              )}
            </p>
          )}
        </div>
        <Ruler light className="absolute inset-x-0 bottom-0" />
      </header>

      <div className="bg-grid bg-white">
        <div className="container-page max-w-5xl pt-14 sm:pt-16">
          <CropMarks className="mx-3 sm:mx-0">
            <div className="aspect-[16/8] overflow-hidden rounded-md border-2 border-brand">
              <HappeningCover category={h.category} image={h.image} eager />
            </div>
          </CropMarks>

          <div className="mx-auto max-w-2xl py-14 sm:py-16">
            <p className="h-display text-[1.6rem] leading-snug font-semibold text-brand-ink">{h.summary}</p>
            <div className="mt-7 space-y-5 text-[17.5px] leading-[1.75] text-brand-ink/90">
              {h.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            {h.action && (
              <div className="mt-10">
                {internal ? (
                  <Link href={h.action.href} className="btn-primary px-6 py-3 text-base">
                    {h.action.label}
                    <ArrowRight size={18} />
                  </Link>
                ) : (
                  <a href={h.action.href} target="_blank" rel="noopener noreferrer" className="btn-primary px-6 py-3 text-base">
                    {h.action.label}
                    <ArrowRight size={18} />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
              </div>
            )}
            <div className="mt-14 border-t-2 border-brand pt-8">
              <p className="tag text-brand-muted">Share this</p>
              <div className="mt-4">
                <ShareBar path={happeningHref(h.slug)} title={h.title} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {more.length > 0 && (
        <section aria-labelledby="more" className="border-t-2 border-brand bg-paper">
          <div className="container-page section-y">
            <Tag index="→">Keep reading</Tag>
            <h2 id="more" className="h-display mt-3 text-4xl text-brand">More from the community</h2>
            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((o) => (
                <HappeningCard key={o.slug} item={o} />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
