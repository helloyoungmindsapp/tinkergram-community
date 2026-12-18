import Link from "next/link";
import { CATEGORY_LABEL, HAPPENING_STATUS_LABEL, formatDate, happeningHref, type Happening } from "@/content/happenings";
import { ArrowRight } from "@/components/ui/glyphs";
import { HappeningCover } from "./Covers";
import { StatusBadge, happeningTone } from "./StatusBadge";

/** What's Happening item as a poster: cover in a frame, category, status, date and title. The whole card opens it. */
export function HappeningCard({ item, layout = "stack", headingLevel = 3 }: { item: Happening; layout?: "stack" | "wide"; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  const wide = layout === "wide";
  return (
    <article className={`group lift relative grid border-[3px] border-ink bg-white shadow-[5px_5px_0_var(--color-ink)] sm:shadow-[6px_6px_0_var(--color-ink)] ${wide ? "md:grid-cols-[1fr_1.1fr]" : ""}`}>
      <div className={`relative overflow-hidden border-ink ${wide ? "aspect-[16/10] border-b-[3px] md:aspect-auto md:min-h-[20rem] md:border-r-[3px] md:border-b-0" : "aspect-[16/9] border-b-[3px]"} ${item.status === "past" ? "grayscale-[40%]" : ""}`}>
        <HappeningCover category={item.category} image={item.image} />
        <div className="absolute top-0 left-0 flex flex-wrap gap-2 p-4">
          <StatusBadge tone={happeningTone[item.status]}>{HAPPENING_STATUS_LABEL[item.status]}</StatusBadge>
          {item.draft && <span className="tag border-2 border-dashed border-ink bg-danger-soft px-2.5 py-1 text-danger">Draft · awaiting approval</span>}
        </div>
      </div>
      <div className={`flex flex-col ${wide ? "p-6 sm:p-9" : "p-5 sm:p-6"}`}>
        <p className="tag flex flex-wrap gap-x-3 gap-y-1">
          <span className="text-brand">{CATEGORY_LABEL[item.category]}</span>
          {item.date && <time dateTime={item.date}>{formatDate(item.date, item.endDate)}</time>}
          {item.location && <span>{item.location}</span>}
        </p>
        <H className={`h-display mt-3 ${wide ? "text-[2.1rem] sm:text-[2.8rem]" : "text-[1.6rem]"}`}>
          <Link href={happeningHref(item.slug)} className="after:absolute after:inset-0 after:z-10 after:content-['']">
            {item.title}
          </Link>
        </H>
        <p className="mt-3 flex-1 text-[16px] leading-relaxed text-ink/85">{item.summary}</p>
        <span aria-hidden className="mt-6 inline-flex items-center gap-2 font-display font-extrabold">
          Read more
          <span className="grid size-10 place-items-center border-[3px] border-ink bg-sun transition-transform group-hover:translate-x-1">
            <ArrowRight size={18} />
          </span>
        </span>
      </div>
    </article>
  );
}
