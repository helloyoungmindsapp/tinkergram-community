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
        className={`container-page relative ${compact ? "pt-9 pb-12 sm:pt-12 sm:pb-14" : "pt-11 pb-12 sm:pt-[54px] sm:pb-[56px]"} ${aside ? "grid items-center gap-8 md:grid-cols-[1.02fr_0.98fr] md:gap-[42px]" : ""}`}
      >
        <div className="max-w-3xl">
          {back && (
            <Link href={back.href} className="-mt-2 mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-white/75 hover:text-white">
              <ArrowLeft size={16} />
              {back.label}
            </Link>
          )}
          <p className="tag text-sun">{eyebrow}</p>
          <h1 className="h-display text-page mt-[18px] max-w-[800px] text-white">{title}</h1>
          {intro && <div className="mt-[18px] max-w-[560px] text-base leading-[1.55] text-white/90 sm:text-lg">{intro}</div>}
          {children && <div className="mt-6">{children}</div>}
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
    <div className="mb-[30px] flex flex-col items-start gap-3.5 md:flex-row md:items-end md:justify-between md:gap-6">
      <div className="max-w-3xl">
        <Tag light={invert} index={index}>
          {eyebrow}
        </Tag>
        <h2 id={id} className={`h-display text-h2 mt-2.5 ${invert ? "text-white" : "text-brand"}`}>
          {title}
        </h2>
        {intro && <p className={`mt-[13px] max-w-[580px] text-base leading-[1.55] ${invert ? "text-white/[0.78]" : "text-brand-muted"}`}>{intro}</p>}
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
      className={`group inline-flex min-h-11 shrink-0 items-center gap-2 text-[14px] font-black underline decoration-sun decoration-[3px] underline-offset-[7px] ${invert ? "text-white" : "text-brand hover:decoration-brand"} ${className}`}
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
