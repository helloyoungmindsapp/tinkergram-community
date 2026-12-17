import Link from "next/link";
import { CATEGORY_LABEL, HAPPENING_STATUS_LABEL, formatDate, happeningHref, type Happening } from "@/content/happenings";
import { ArrowRight } from "@/components/ui/glyphs";
import { HappeningCover } from "./Covers";
import { StatusBadge, happeningTone } from "./StatusBadge";

/** What's Happening item: cover, category, status, date and title. The whole card opens the item's page. */
export function HappeningCard({ item, layout = "stack", headingLevel = 3 }: { item: Happening; layout?: "stack" | "wide"; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  const wide = layout === "wide";
  return (
    <article
      className={`group relative grid overflow-hidden rounded-xl border-2 border-brand bg-white transition-[transform,box-shadow] duration-200 focus-within:shadow-[6px_6px_0_var(--color-sun)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--color-sun)] ${wide ? "md:grid-cols-[1fr_1.1fr]" : ""}`}
    >
      <div className={`relative overflow-hidden border-brand ${wide ? "aspect-[16/10] border-b-2 md:aspect-auto md:min-h-[20rem] md:border-r-2 md:border-b-0" : "aspect-[16/9] border-b-2"} ${item.status === "past" ? "grayscale-[30%]" : ""}`}>
        <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-[1.03]">
          <HappeningCover category={item.category} image={item.image} />
        </div>
        <div className="absolute top-0 left-0 flex flex-wrap gap-2 p-4">
          <StatusBadge tone={happeningTone[item.status]}>{HAPPENING_STATUS_LABEL[item.status]}</StatusBadge>
          {item.draft && <span className="tag rounded-md border-2 border-dashed border-danger/60 bg-danger-soft px-2.5 py-1 font-bold text-danger">Draft · awaiting approval</span>}
        </div>
      </div>
      <div className={`flex flex-col ${wide ? "p-6 sm:p-9" : "p-6"}`}>
        <p className="tag flex flex-wrap gap-x-3 text-brand-muted">
          <span className="text-brand">{CATEGORY_LABEL[item.category]}</span>
          {item.date && <time dateTime={item.date}>{formatDate(item.date, item.endDate)}</time>}
          {item.location && <span>{item.location}</span>}
        </p>
        <H className={`h-display mt-3 leading-[1.05] text-brand ${wide ? "text-[clamp(1.6rem,2.6vw,2.1rem)]" : "text-2xl"}`}>
          <Link href={happeningHref(item.slug)} className="outline-none after:absolute after:inset-0 after:z-10 after:content-['']">
            {item.title}
          </Link>
        </H>
        <p className="mt-3 flex-1 text-[16px] leading-relaxed text-brand-ink/80">{item.summary}</p>
        <span aria-hidden className="mt-6 inline-flex items-center gap-2 font-extrabold text-brand">
          Read more
          <span className="grid size-9 place-items-center rounded-lg border-2 border-brand-night bg-sun text-brand-night transition-transform group-hover:translate-x-1">
            <ArrowRight size={18} />
          </span>
        </span>
      </div>
    </article>
  );
}
