import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HappeningCard } from "@/components/content/HappeningCard";
import { HappeningCover } from "@/components/content/Covers";
import { ShareBar } from "@/components/content/ShareBar";
import { StatusBadge, happeningTone } from "@/components/content/StatusBadge";
import { ArrowLeft, ArrowRight, Calendar, MapPin } from "@/components/ui/glyphs";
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
      <header className="bg-paper">
        <div className="container-page max-w-4xl py-10 sm:py-14">
          <Link href="/whats-happening/" className="-my-2 inline-flex items-center gap-1.5 py-2.5 text-sm font-extrabold text-brand-muted hover:text-brand">
            <ArrowLeft size={16} />
            What&apos;s Happening
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <StatusBadge tone={happeningTone[h.status]}>{HAPPENING_STATUS_LABEL[h.status]}</StatusBadge>
            <span className="chip">{CATEGORY_LABEL[h.category]}</span>
            {h.draft && <span className="rounded-full border-2 border-dashed border-danger/50 bg-danger-soft px-3 py-0.5 text-[13px] font-extrabold text-danger">Draft · awaiting approval</span>}
          </div>
          <h1 className="mt-5 font-display text-[2.5rem] leading-[1.04] font-extrabold tracking-[-0.005em] text-brand sm:text-6xl">{h.title}</h1>
          {(h.date || h.location) && (
            <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 font-bold text-brand-muted">
              {h.date && (
                <span className="inline-flex items-center gap-2">
                  <Calendar size={18} />
                  <time dateTime={h.date}>{formatDate(h.date, h.endDate)}</time>
                </span>
              )}
              {h.location && (
                <span className="inline-flex items-center gap-2">
                  <MapPin size={18} />
                  {h.location}
                </span>
              )}
            </p>
          )}
        </div>
      </header>

      <div className="container-page max-w-4xl">
        <div className="-mt-2 aspect-[16/8] overflow-hidden rounded-[2rem] ring-1 ring-brand-line">
          <HappeningCover category={h.category} image={h.image} eager />
        </div>

        <div className="mx-auto max-w-2xl py-12 sm:py-14">
          <p className="font-display text-2xl leading-snug font-semibold text-brand-ink">{h.summary}</p>
          <div className="mt-6 space-y-5 text-[17.5px] leading-[1.75] text-brand-ink/90">
            {h.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          {h.action && (
            <div className="mt-9">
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
          <div className="mt-12 border-t border-brand-line pt-8">
            <p className="text-[13px] font-extrabold tracking-[0.14em] text-brand-muted uppercase">Share this</p>
            <div className="mt-4">
              <ShareBar path={happeningHref(h.slug)} title={h.title} />
            </div>
          </div>
        </div>
      </div>

      {more.length > 0 && (
        <section aria-labelledby="more" className="bg-paper">
          <div className="container-page py-14">
            <h2 id="more" className="font-display text-3xl font-extrabold text-brand">More from the community</h2>
            <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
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
