"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { EventArtwork } from "@/components/content/Covers";
import { useNow } from "@/components/content/LiveStatus";
import { StatusBadge, challengeTone } from "@/components/content/StatusBadge";
import { ArrowRight } from "@/components/ui/glyphs";
import { activities, activityDate, activityHref, activityStatus, type Activity } from "@/content/activities";
import { daysUntil } from "@/content/challenges";

/** "Open now" without a deadline, else "3 days left", "Last day", or the closing date once it has passed. */
export function activityStatusLine(a: Activity, now: Date): string {
  const s = activityStatus(a, now);
  if (s === "upcoming") return `Opens ${activityDate(a.opens)}`;
  if (s === "completed") return "Closed";
  if (!a.closes) return "Open now";
  const d = daysUntil(a.closes, now);
  return d <= 1 ? "Last day" : `${d} days left`;
}

function ActivityCard({ a, now, wide }: { a: Activity; now: Date; wide: boolean }) {
  const s = activityStatus(a, now);
  return (
    <article className={`group relative grid border-[3px] border-ink bg-white shadow-[5px_5px_0_var(--color-ink)] ${wide && a.artwork ? "lg:grid-cols-[1.25fr_1fr]" : ""}`} data-activity={a.id}>
      {/* The picture's own shape, so it is never cropped. */}
      {a.artwork && (
        <div className={`grid items-center border-ink bg-sky ${wide ? "border-b-[3px] lg:border-r-[3px] lg:border-b-0" : "border-b-[3px]"}`}>
          <div style={{ aspectRatio: `${a.artwork.width} / ${a.artwork.height}` }}>
            <EventArtwork artwork={{ ...a.artwork, alt: "" }} sizes={wide ? "(min-width: 1024px) 680px, 100vw" : "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"} />
          </div>
        </div>
      )}
      <div className="flex flex-col p-4 sm:p-6">
        <p className="flex flex-wrap items-center gap-2">
          <span className="tag border-2 border-ink bg-sun px-2 py-1 text-[12px]">
            {a.category} {a.edition}
          </span>
          <StatusBadge tone={challengeTone[s]}>{activityStatusLine(a, now)}</StatusBadge>
        </p>
        <h3 className={`h-display mt-3 ${wide ? "text-[1.7rem] sm:text-[2.3rem]" : "text-[1.5rem]"}`}>
          <Link href={activityHref(a.slug)} className="after:absolute after:inset-0 after:content-['']">
            {a.title}
          </Link>
        </h3>
        <p className="mt-2 text-[16px] leading-relaxed text-ink/85 sm:text-[17px]">{a.summary}</p>
        {s !== "completed" && a.closes && <p className="mt-3 text-[15px] font-bold">{s === "upcoming" ? `Submit until ${activityDate(a.closes)}` : `Closes ${activityDate(a.closes)}`}</p>}
        <span aria-hidden className={`mt-5 self-start ${s === "active" ? "btn-primary px-6 py-3 text-[16px]" : "btn-secondary px-5 py-2.5 text-[15px]"}`}>
          {s === "active" ? "Take part" : s === "upcoming" ? "See the activity" : "Look back"}
          <ArrowRight size={18} />
        </span>
      </div>
    </article>
  );
}

const SECTIONS = {
  current: { id: "this-week", status: "active" },
  next: { id: "next-activity", status: "upcoming" },
  past: { id: "past-activities", status: "completed" },
} as const;

/**
 * This Week, Coming Next and Past Activities on What's Happening, by the visitor's clock. Each renders nothing while it
 * is empty, so an activity moves from one to the next by itself. `heading` is the section's title block.
 */
export function ActivitySection({ show, builtAt, className, heading }: { show: keyof typeof SECTIONS; builtAt: string; className: string; heading: ReactNode }) {
  const now = useNow(builtAt);
  const { id, status } = SECTIONS[show];
  const list = activities
    .filter((a) => activityStatus(a, now) === status)
    // The soonest first when they are coming, otherwise the newest first.
    .sort((a, b) => (Date.parse(b.opens) - Date.parse(a.opens)) * (show === "next" ? -1 : 1));
  if (!list.length) return null;
  return (
    <section aria-labelledby={id} className={className}>
      <div className="container-page">
        {heading}
        <ul className={`mt-7 grid gap-6 sm:mt-10 ${show === "past" ? "sm:grid-cols-2 lg:grid-cols-3" : ""}`}>
          {list.map((a) => (
            <li key={a.id} className="min-w-0">
              <ActivityCard a={a} now={now} wide={show !== "past"} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
