"use client";

import Link from "next/link";
import { useNow } from "@/components/content/LiveStatus";
import { ArrowRight } from "@/components/ui/glyphs";
import { challengeHref, statusAt, statusLine, type Challenge } from "@/content/challenges";
import { CATEGORY_LABEL, HAPPENING_STATUS_LABEL, formatDate, happeningHref, type Happening, type HappeningCategory } from "@/content/happenings";

export const CATEGORY_TONE: Record<HappeningCategory | "challenge", string> = {
  workshop: "bg-tomato",
  event: "bg-sky",
  community: "bg-mint",
  announcement: "bg-sun",
  achievement: "bg-lilac",
  exhibition: "bg-white",
  challenge: "bg-mint",
};

function DateBlock({ top, big, bottom }: { top: string; big: string; bottom?: string }) {
  return (
    <div className="flex w-[4.75rem] shrink-0 flex-col items-center justify-center border-[3px] border-ink bg-white py-1.5 text-center shadow-[3px_3px_0_var(--color-ink)] sm:w-[5.5rem]">
      <span className="tag text-[11px]">{top}</span>
      <span className={`h-display leading-none ${big.length > 2 ? "text-[1.3rem] sm:text-[1.6rem]" : "text-[1.9rem] sm:text-[2.2rem]"}`}>{big}</span>
      {bottom && <span className="tag text-[11px]">{bottom}</span>}
    </div>
  );
}

function parts(iso: string) {
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  const tz = iso.length === 10 ? "UTC" : "Asia/Kolkata";
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { ...o, timeZone: tz }).format(d);
  return { month: f({ month: "short" }).toUpperCase(), day: f({ day: "numeric" }), year: f({ year: "numeric" }) };
}

function Row({ href, date, tone, label, title, line, headingLevel }: { href: string; date: { top: string; big: string; bottom?: string }; tone: string; label: string; title: string; line?: string; headingLevel: 2 | 3 }) {
  const H = `h${headingLevel}` as "h2" | "h3";
  return (
    <li className="group relative flex items-center gap-4 border-b-[3px] border-ink py-4 last:border-b-0 sm:gap-6 sm:py-5">
      <DateBlock {...date} />
      <div className="min-w-0 flex-1">
        <p className={`tag inline-block border-2 border-ink px-2 py-0.5 text-[11px] ${tone}`}>{label}</p>
        <H className="h-display mt-2 text-[1.35rem] sm:text-[1.7rem]">
          <Link href={href} className="after:absolute after:inset-0 after:content-[''] group-hover:underline group-hover:decoration-[3px] group-hover:underline-offset-4">
            {title}
          </Link>
        </H>
        {line && <p className="mt-1 text-[15px] leading-snug font-semibold text-ink/80 sm:text-[16px]">{line}</p>}
      </div>
      <span aria-hidden className="hidden size-11 shrink-0 place-items-center border-[3px] border-ink bg-white transition-transform group-hover:translate-x-1 sm:grid">
        <ArrowRight size={20} />
      </span>
    </li>
  );
}

export function HappeningRow({ item, headingLevel = 3 }: { item: Happening; headingLevel?: 2 | 3 }) {
  const p = item.date ? parts(item.date) : null;
  return (
    <Row
      href={happeningHref(item.slug)}
      date={p ? { top: p.month, big: p.day, bottom: p.year } : { top: "Date", big: "TBC" }}
      tone={CATEGORY_TONE[item.category]}
      label={`${CATEGORY_LABEL[item.category]} · ${HAPPENING_STATUS_LABEL[item.status]}${item.draft ? " · Draft" : ""}`}
      title={item.title}
      line={[item.date ? formatDate(item.date, item.endDate) : null, item.location].filter(Boolean).join(" · ") || item.summary}
      headingLevel={headingLevel}
    />
  );
}

/** Open and upcoming challenges as bulletin rows (finished ones drop off by the visitor's clock). */
export function ChallengeRows({ challenges, builtAt, headingLevel = 3 }: { challenges: Challenge[]; builtAt: string; headingLevel?: 2 | 3 }) {
  const now = useNow(builtAt);
  const list = challenges.filter((c) => statusAt(c, now) !== "completed");
  return (
    <>
      {list.map((c) => {
        const s = statusAt(c, now);
        const p = s === "upcoming" && c.opens ? parts(c.opens) : c.closes && s === "active" ? parts(c.closes) : null;
        return (
          <Row
            key={c.slug}
            href={challengeHref(c.slug)}
            date={p ? { top: s === "upcoming" ? "Opens" : "Ends", big: p.day, bottom: p.month } : { top: "Open", big: "NOW" }}
            tone={CATEGORY_TONE.challenge}
            label={`Challenge · ${statusLine(c, now)}`}
            title={c.title}
            line={c.theme}
            headingLevel={headingLevel}
          />
        );
      })}
    </>
  );
}
