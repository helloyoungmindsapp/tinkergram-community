import Link from "next/link";
import { CATEGORY_LABEL, HAPPENING_STATUS_LABEL, formatDate, happeningHref, type Happening } from "@/content/happenings";
import { ArrowRight, Calendar, MapPin } from "@/components/ui/glyphs";
import { HappeningCover } from "./Covers";
import { StatusBadge, happeningTone } from "./StatusBadge";

/** What's Happening card: cover, category, status, date, title, summary, and the whole card opens the item's page. */
export function HappeningCard({ item, layout = "stack", headingLevel = 3 }: { item: Happening; layout?: "stack" | "wide"; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  const wide = layout === "wide";
  return (
    <article
      className={`group relative flex overflow-hidden rounded-[1.5rem] bg-white ring-1 ring-brand-line transition duration-300 focus-within:ring-2 focus-within:ring-brand hover:-translate-y-1 hover:shadow-[0_24px_44px_-30px_rgba(36,37,90,0.55)] ${wide ? "flex-col md:flex-row" : "flex-col"}`}
    >
      <div className={`relative shrink-0 overflow-hidden ${wide ? "aspect-[16/9] md:aspect-auto md:w-[46%]" : "aspect-[16/9]"} ${item.status === "past" ? "grayscale-[30%]" : ""}`}>
        <div className="h-full w-full transition-transform duration-700 group-hover:scale-[1.04]">
          <HappeningCover category={item.category} image={item.image} />
        </div>
        <div className="absolute top-0 left-0 flex flex-wrap gap-2 p-4">
          <StatusBadge tone={happeningTone[item.status]}>{HAPPENING_STATUS_LABEL[item.status]}</StatusBadge>
          {item.draft && <span className="rounded-full border-2 border-dashed border-danger/50 bg-danger-soft px-3 py-0.5 text-[13px] font-extrabold text-danger">Draft · awaiting approval</span>}
        </div>
      </div>
      <div className={`flex flex-1 flex-col ${wide ? "p-6 sm:p-8" : "p-6"}`}>
        <p className="text-[13px] font-extrabold tracking-[0.12em] text-brand-muted uppercase">{CATEGORY_LABEL[item.category]}</p>
        <H className={`mt-2 font-display leading-tight font-extrabold text-brand ${wide ? "text-3xl sm:text-[2.1rem]" : "text-2xl"}`}>
          <Link href={happeningHref(item.slug)} className="outline-none after:absolute after:inset-0 after:z-10 after:content-['']">
            {item.title}
          </Link>
        </H>
        {(item.date || item.location) && (
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-bold text-brand-muted">
            {item.date && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={15} />
                <time dateTime={item.date}>{formatDate(item.date, item.endDate)}</time>
              </span>
            )}
            {item.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={15} />
                {item.location}
              </span>
            )}
          </p>
        )}
        <p className="mt-3 flex-1 text-[16px] leading-relaxed text-brand-ink/85">{item.summary}</p>
        <span aria-hidden className="mt-5 inline-flex items-center gap-1.5 font-extrabold text-brand">
          Explore
          <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </article>
  );
}
