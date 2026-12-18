import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "./glyphs";
import { Edge, Sticker, type StickerTone } from "./Kit";

const HERO_TONES = {
  sun: { band: "bg-sun text-ink", sticker: "ink" as StickerTone, intro: "text-ink/85", back: "text-ink" },
  indigo: { band: "blueprint", sticker: "sun" as StickerTone, intro: "text-white/90", back: "text-white" },
  paper: { band: "bg-grid bg-paper text-ink", sticker: "sun" as StickerTone, intro: "text-ink/85", back: "text-ink" },
  ink: { band: "bg-ink text-white", sticker: "sun" as StickerTone, intro: "text-white/85", back: "text-white" },
} as const;

/**
 * Top of an inner page: a flat colour band with a sticker label, a huge title and a short intro,
 * optional actions and optional artwork on the right. Ends in a torn edge into the page.
 */
export function PageHero({
  eyebrow,
  title,
  intro,
  children,
  aside,
  back,
  compact = false,
  tone = "sun",
  edge = "text-paper",
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
  back?: { href: string; label: string };
  compact?: boolean;
  tone?: keyof typeof HERO_TONES;
  /** Colour of the section below, for the torn edge (a text-* class); "" for none. */
  edge?: string;
}) {
  const t = HERO_TONES[tone];
  return (
    <section className={`relative overflow-hidden border-b-[3px] border-ink ${t.band}`}>
      <div
        className={`container-page relative ${compact ? "pt-8 pb-12 sm:pt-12 sm:pb-16" : "pt-9 pb-14 sm:pt-14 sm:pb-20"} ${aside ? "grid items-center gap-10 sm:gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16" : ""}`}
      >
        <div className="max-w-3xl">
          {back && (
            <Link href={back.href} className={`-mt-2 mb-4 inline-flex min-h-11 items-center gap-2 font-display text-[15px] font-extrabold underline decoration-[3px] underline-offset-4 ${t.back}`}>
              <ArrowLeft size={16} />
              {back.label}
            </Link>
          )}
          <div>
            <Sticker tone={t.sticker} tilt={-2.5} className="text-[14px] tracking-[0.03em] uppercase">
              {eyebrow}
            </Sticker>
          </div>
          <h1 className={`h-display mt-5 ${compact ? "text-[2.6rem] sm:text-[3.6rem]" : "text-[2.9rem] sm:text-[4.2rem] lg:text-[5rem]"}`}>{title}</h1>
          {intro && <div className={`mt-4 max-w-2xl text-[18px] leading-relaxed font-semibold sm:mt-6 sm:text-xl ${t.intro}`}>{intro}</div>}
          {children && <div className="mt-7 sm:mt-9">{children}</div>}
        </div>
        {aside}
      </div>
      {edge && <Edge color={edge} className="absolute inset-x-0 bottom-0" />}
    </section>
  );
}

/** Section title block: label, big title, short intro, and an optional link on the right. */
export function SectionHeading({
  id,
  eyebrow,
  index,
  title,
  intro,
  link,
  invert = false,
}: {
  id: string;
  eyebrow: string;
  index?: string;
  title: ReactNode;
  intro?: ReactNode;
  link?: { href: string; label: string };
  invert?: boolean;
}) {
  return (
    <div className="flex flex-col gap-4 sm:gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        <p className={`tag ${invert ? "text-sun" : "text-brand"}`}>
          {index && <span className="mr-2">{index}</span>}
          {eyebrow}
        </p>
        <h2 id={id} className={`h-display mt-3 text-[2.35rem] sm:text-[3.2rem] lg:text-[3.75rem] ${invert ? "text-white" : "text-ink"}`}>
          {title}
        </h2>
        {intro && <p className={`mt-3 max-w-2xl text-[17px] leading-relaxed font-semibold sm:mt-4 sm:text-lg ${invert ? "text-white/85" : "text-ink/80"}`}>{intro}</p>}
      </div>
      {link && <ArrowLink href={link.href} invert={invert}>{link.label}</ArrowLink>}
    </div>
  );
}

/** Text link with an arrow and a thick yellow underline. */
export function ArrowLink({ href, children, invert = false, onSun = false, className = "" }: { href: string; children: ReactNode; invert?: boolean; onSun?: boolean; className?: string }) {
  return (
    <Link
      href={href}
      className={`group inline-flex min-h-11 shrink-0 items-center gap-2 font-display text-[17px] font-extrabold underline decoration-[4px] underline-offset-[6px] [font-stretch:108%] ${onSun ? "text-ink decoration-ink" : invert ? "text-white decoration-sun" : "text-ink decoration-sun hover:decoration-ink"} ${className}`}
    >
      {children}
      <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

/** Placeholder for a list with nothing in it yet: a designed card, never made-up items. */
export function EmptyState({ icon, title, children, invert = false, action }: { icon: ReactNode; title: string; children?: ReactNode; invert?: boolean; action?: ReactNode }) {
  return (
    <div className={`relative flex flex-col items-start gap-5 border-[3px] border-dashed p-6 sm:flex-row sm:items-center sm:p-8 ${invert ? "border-white text-white" : "border-ink bg-white"}`}>
      <span className="grid size-16 shrink-0 rotate-[-4deg] place-items-center border-[3px] border-ink bg-sun text-ink shadow-[3px_3px_0_var(--color-ink)]">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className={`h-display text-[1.7rem] ${invert ? "text-white" : "text-ink"}`}>{title}</p>
        {children && <div className={`mt-2 text-[17px] leading-relaxed ${invert ? "text-white/85" : "text-ink/80"}`}>{children}</div>}
        {action && <div className="mt-5">{action}</div>}
      </div>
    </div>
  );
}
