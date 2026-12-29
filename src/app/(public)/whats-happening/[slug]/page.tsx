import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActivityPage } from "@/components/activities/ActivityPage";
import { HappeningCard } from "@/components/content/HappeningCard";
import { HappeningCover } from "@/components/content/Covers";
import { ShareBar } from "@/components/content/ShareBar";
import { StatusBadge, happeningTone } from "@/components/content/StatusBadge";
import { ArrowLeft, ArrowRight } from "@/components/ui/glyphs";
import { Edge, Sticker, Tag, Window } from "@/components/ui/Kit";
import { activities, activityHref, getActivity } from "@/content/activities";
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
  return [...activities, ...publishedHappenings()].map((x) => ({ slug: x.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = getActivity(slug);
  if (a) {
    return {
      title: `${a.title} · ${a.category} ${a.edition}`,
      description: a.summary,
      alternates: { canonical: activityHref(slug) },
      openGraph: { title: a.title, description: a.summary, url: activityHref(slug), type: "article", ...(a.artwork && { images: [{ url: a.artwork.src, alt: a.artwork.alt }] }) },
    };
  }
  const h = getHappening(slug);
  if (!h) return {};
  return {
    title: h.title,
    description: h.summary,
    alternates: { canonical: happeningHref(h.slug) },
    openGraph: { title: h.title, description: h.summary, url: happeningHref(h.slug), type: "article" },
  };
}

export default async function HappeningPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const activity = getActivity(slug);
  if (activity) return <ActivityPage activity={activity} builtAt={new Date().toISOString()} />;
  const h = getHappening(slug);
  if (!h) notFound();
  const more = sortedHappenings().filter((o) => o.slug !== h.slug).slice(0, 3);
  const internal = h.action?.href.startsWith("/");

  const facts = [
    { label: "What", value: CATEGORY_LABEL[h.category] },
    { label: "Status", value: HAPPENING_STATUS_LABEL[h.status] },
    h.date && { label: "When", value: formatDate(h.date, h.endDate) },
    h.location && { label: "Where", value: h.location },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <article>
      <header className="relative overflow-hidden border-b-[3px] border-ink bg-sun">
        <div className="container-page max-w-5xl pt-8 pb-16 sm:pt-12 sm:pb-20">
          <Link href="/whats-happening/" className="-my-2 inline-flex min-h-11 items-center gap-2 font-display text-[15px] font-extrabold underline decoration-[3px] underline-offset-4">
            <ArrowLeft size={16} />
            What&apos;s Happening
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <StatusBadge tone={happeningTone[h.status]}>{HAPPENING_STATUS_LABEL[h.status]}</StatusBadge>
            <Sticker tone="white" tilt={-2} className="text-[13px] uppercase">
              {CATEGORY_LABEL[h.category]}
            </Sticker>
            {h.draft && <span className="tag border-2 border-dashed border-ink bg-danger-soft px-2.5 py-1 text-danger">Draft · awaiting approval</span>}
          </div>
          <h1 className="h-display mt-5 text-[2.7rem] sm:text-[4rem] lg:text-[4.6rem]">{h.title}</h1>
        </div>
        <Edge kind="torn" color="text-white" className="absolute inset-x-0 bottom-0" />
      </header>

      <div className="bg-grid bg-white">
        <div className="container-page max-w-5xl pt-12 sm:pt-16">
          <Window title={`${h.slug}.jpg`} bar="bg-sky" className="lg:shadow-[10px_10px_0_var(--color-brand)]">
            <div className="aspect-[16/8] overflow-hidden">
              <HappeningCover category={h.category} image={h.image} eager />
            </div>
          </Window>

          <div className="grid gap-10 py-12 sm:py-16 lg:grid-cols-[1fr_16rem] lg:gap-14">
            <div className="max-w-2xl">
              <p className="h-display text-[1.7rem] leading-tight sm:text-[2rem]">{h.summary}</p>
              <div className="mt-7 space-y-5 text-[18px] leading-[1.75] text-ink/90">
                {h.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              {h.action && (
                <div className="mt-10">
                  {internal ? (
                    <Link href={h.action.href} className="btn-primary px-7 py-3.5 text-[18px]">
                      {h.action.label}
                      <ArrowRight size={18} />
                    </Link>
                  ) : (
                    <a href={h.action.href} target="_blank" rel="noopener noreferrer" className="btn-primary px-7 py-3.5 text-[18px]">
                      {h.action.label}
                      <ArrowRight size={18} />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  )}
                </div>
              )}
            </div>
            <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
              <dl className="border-[3px] border-ink bg-paper shadow-[5px_5px_0_var(--color-ink)]">
                {facts.map((f) => (
                  <div key={f.label} className="border-b-[3px] border-ink px-4 py-3 last:border-b-0">
                    <dt className="tag text-brand">{f.label}</dt>
                    <dd className="mt-1 font-display text-[17px] font-extrabold">{f.value}</dd>
                  </div>
                ))}
              </dl>
              <div>
                <p className="tag">Share this</p>
                <div className="mt-3">
                  <ShareBar path={happeningHref(h.slug)} title={h.title} />
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>

      {more.length > 0 && (
        <section aria-labelledby="more" className="border-t-[3px] border-ink bg-paper">
          <div className="container-page section-y">
            <Tag index="→">Keep reading</Tag>
            <h2 id="more" className="h-display mt-4 text-[2.4rem] sm:text-[3rem]">More from the community</h2>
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
