import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "./glyphs";
import { Ruler, Tag } from "./Kit";

/**
 * Top of an inner page: a blueprint band (indigo with a white grid) with the page's label, title and intro,
 * optional actions, and optional artwork on the right. Ends in a ruler strip.
 */
export function PageHero({
  eyebrow,
  title,
  intro,
  children,
  aside,
  back,
  compact = false,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
  back?: { href: string; label: string };
  compact?: boolean;
}) {
  return (
    <section className="blueprint relative overflow-hidden">
      <div
        className={`container-page relative ${compact ? "pt-8 pb-12 sm:pt-12 sm:pb-16" : "pt-9 pb-14 sm:pt-16 sm:pb-24"} ${aside ? "grid items-center gap-9 sm:gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16" : ""}`}
      >
        <div className="max-w-3xl">
          {back && (
            <Link href={back.href} className="-mt-2 mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-white/75 hover:text-white">
              <ArrowLeft size={16} />
              {back.label}
            </Link>
          )}
          <p className="tag text-sun">{eyebrow}</p>
          <h1 className={`h-display mt-4 leading-[0.98] text-white ${compact ? "text-[2.5rem] sm:text-[3.4rem]" : "text-[2.6rem] sm:text-6xl lg:text-[4.4rem]"}`}>{title}</h1>
          {intro && <div className="mt-4 max-w-2xl text-[17px] leading-relaxed text-white/85 sm:mt-6 sm:text-xl">{intro}</div>}
          {children && <div className="mt-7 sm:mt-9">{children}</div>}
        </div>
        {aside}
      </div>
      <Ruler light className="absolute inset-x-0 bottom-0" />
    </section>
  );
}

/** Section title block: annotation label, big title, intro, and an optional link on the right. */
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
    <div className="flex flex-col gap-3 sm:gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        <Tag light={invert} index={index}>
          {eyebrow}
        </Tag>
        <h2 id={id} className={`h-display mt-3 text-[2.1rem] leading-[1.02] sm:mt-4 sm:text-5xl lg:text-[3.35rem] ${invert ? "text-white" : "text-brand"}`}>
          {title}
        </h2>
        {intro && <p className={`mt-3 max-w-2xl text-[17px] leading-relaxed sm:mt-5 sm:text-lg ${invert ? "text-white/80" : "text-brand-ink/80"}`}>{intro}</p>}
      </div>
      {link && <ArrowLink href={link.href} invert={invert}>{link.label}</ArrowLink>}
    </div>
  );
}

/** Text link with an arrow and a yellow underline. */
export function ArrowLink({ href, children, invert = false, className = "" }: { href: string; children: ReactNode; invert?: boolean; className?: string }) {
  return (
    <Link
      href={href}
      className={`group inline-flex min-h-11 shrink-0 items-center gap-2 font-extrabold underline decoration-sun decoration-[3px] underline-offset-[7px] ${invert ? "text-white" : "text-brand hover:decoration-brand"} ${className}`}
    >
      {children}
      <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

/** Placeholder for a list with nothing in it yet. Never filled with made-up items. */
export function EmptyState({ icon, title, children, invert = false }: { icon: ReactNode; title: string; children?: ReactNode; invert?: boolean }) {
  return (
    <div
      className={`flex flex-col items-start gap-5 rounded-xl border-2 border-dashed p-6 sm:flex-row sm:items-center sm:p-8 ${invert ? "border-white/30 text-white" : "border-brand/25 bg-white"}`}
    >
      <span className="grid size-14 shrink-0 place-items-center rounded-lg border-2 border-brand-night bg-sun text-brand-night shadow-[3px_3px_0_var(--color-brand-night)]">{icon}</span>
      <div>
        <p className={`h-display text-2xl ${invert ? "text-white" : "text-brand"}`}>{title}</p>
        {children && <div className={`mt-1.5 text-[16px] leading-relaxed ${invert ? "text-white/75" : "text-brand-ink/75"}`}>{children}</div>}
      </div>
    </div>
  );
}
