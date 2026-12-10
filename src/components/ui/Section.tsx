import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "./glyphs";

/** Top of an inner page: eyebrow chip, big title, intro, optional actions and artwork. */
export function PageHero({
  eyebrow,
  title,
  intro,
  children,
  aside,
  back,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <section className="relative overflow-hidden border-b border-brand-line/70 bg-paper">
      <div aria-hidden className="bg-dots absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_85%)] opacity-70" />
      <div aria-hidden className="absolute -right-20 -bottom-24 h-64 w-64 rounded-full border-[28px] border-sun/80 sm:h-80 sm:w-80" />
      <div className={`container-page relative py-12 sm:py-16 ${aside ? "grid items-center gap-10 lg:grid-cols-[1.25fr_1fr]" : ""}`}>
        <div className="max-w-3xl">
          {back && (
            <Link href={back.href} className="-mt-2 mb-4 inline-flex items-center gap-1.5 py-2.5 text-sm font-extrabold text-brand-muted hover:text-brand">
              <ArrowLeft size={16} />
              {back.label}
            </Link>
          )}
          <p className="chip">
            <span aria-hidden className="h-2 w-2 rounded-full bg-sun ring-2 ring-sun/30" />
            {eyebrow}
          </p>
          <h1 className="mt-5 font-display text-[2.6rem] leading-[1.02] font-extrabold tracking-[-0.005em] text-brand sm:text-6xl">{title}</h1>
          {intro && <div className="mt-5 max-w-2xl text-lg leading-relaxed text-brand-ink/85 sm:text-xl">{intro}</div>}
          {children && <div className="mt-8">{children}</div>}
        </div>
        {aside}
      </div>
    </section>
  );
}

/** Section title block with an optional "see all" link on the right. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  intro,
  link,
  invert = false,
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  link?: { href: string; label: string };
  invert?: boolean;
}) {
  return (
    <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className={`text-[13px] font-extrabold tracking-[0.14em] uppercase ${invert ? "text-sun" : "text-brand-muted"}`}>{eyebrow}</p>
        <h2 id={id} className={`mt-3 font-display text-[2.15rem] leading-[1.08] font-extrabold tracking-[-0.005em] sm:text-5xl ${invert ? "text-white" : "text-brand"}`}>
          {title}
        </h2>
        {intro && <p className={`mt-4 text-lg leading-relaxed ${invert ? "text-white/80" : "text-brand-ink/85"}`}>{intro}</p>}
      </div>
      {link && (
        <Link
          href={link.href}
          className={`group inline-flex min-h-11 shrink-0 items-center gap-1.5 font-extrabold underline decoration-2 underline-offset-[6px] ${invert ? "text-white decoration-sun" : "text-brand decoration-sun hover:decoration-brand"}`}
        >
          {link.label}
          <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}

/** Friendly placeholder for a list with nothing in it yet. Never filled with made-up items. */
export function EmptyState({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-[1.5rem] border-2 border-dashed border-brand-line bg-white p-6 sm:flex-row sm:items-center sm:p-8">
      <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-sun-soft text-brand">{icon}</span>
      <div>
        <p className="font-display text-xl font-bold text-brand">{title}</p>
        {children && <div className="mt-1.5 text-[15.5px] leading-relaxed text-brand-muted">{children}</div>}
      </div>
    </div>
  );
}
