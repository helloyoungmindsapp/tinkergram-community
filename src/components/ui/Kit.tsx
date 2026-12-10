import type { ReactNode } from "react";

/**
 * Small parts of the "workshop blueprint" design system (docs/DESIGN-SYSTEM.md).
 * Tag: the annotation label used above headings ("01 — DISCOVER").
 * Ruler: a strip of measuring ticks that marks the edge of a blueprint section.
 * CropMarks: printer's corner marks around a poster or drawing.
 */

export function Tag({ index, children, light = false, className = "" }: { index?: string; children: ReactNode; light?: boolean; className?: string }) {
  return (
    <p className={`tag flex items-center gap-2.5 ${light ? "text-white/75" : "text-brand-muted"} ${className}`}>
      {index && <span className={light ? "text-sun" : "text-brand"}>{index}</span>}
      {index && <span aria-hidden className="h-px w-6 bg-current opacity-50" />}
      <span>{children}</span>
    </p>
  );
}

export function Ruler({ light = false, className = "" }: { light?: boolean; className?: string }) {
  const c = light ? "rgb(255 255 255 / 0.35)" : "rgb(63 64 140 / 0.3)";
  return (
    <div
      aria-hidden
      className={`pointer-events-none h-3 w-full ${className}`}
      style={{
        backgroundImage: `linear-gradient(90deg, ${c} 1px, transparent 1px), linear-gradient(90deg, ${c} 1px, transparent 1px)`,
        backgroundSize: "80px 12px, 16px 6px",
        backgroundRepeat: "repeat-x",
        backgroundPosition: "0 100%, 0 100%",
      }}
    />
  );
}

export function CropMarks({ children, light = false, className = "" }: { children: ReactNode; light?: boolean; className?: string }) {
  const m = `absolute size-4 ${light ? "border-white/60" : "border-brand/50"}`;
  return (
    <div className={`relative ${className}`}>
      <span aria-hidden className={`${m} -top-3 -left-3 border-t-2 border-l-2`} />
      <span aria-hidden className={`${m} -top-3 -right-3 border-t-2 border-r-2`} />
      <span aria-hidden className={`${m} -bottom-3 -left-3 border-b-2 border-l-2`} />
      <span aria-hidden className={`${m} -right-3 -bottom-3 border-r-2 border-b-2`} />
      {children}
    </div>
  );
}

/**
 * The prize line, e.g. "WIN ₹500": monospace capitals on a yellow-tinted label. On dark backgrounds a
 * yellow outline and tint; on light backgrounds solid yellow. No icon.
 */
export function RewardTag({ children, light = false, className = "" }: { children: ReactNode; light?: boolean; className?: string }) {
  return (
    <span
      className={`tag inline-flex items-center rounded-md px-2.5 py-1 text-[12.5px] font-bold tracking-[0.14em] whitespace-nowrap ${light ? "border-2 border-sun/70 bg-sun/15 text-sun" : "border-2 border-brand-night bg-sun text-brand-night"} ${className}`}
    >
      {children}
    </span>
  );
}

/**
 * Class list for a row of cards that swipes sideways on phones and becomes a normal layout from `from` up.
 * The row bleeds to the screen edge so the next card peeks in; it never widens the page.
 */
export const SWIPE_ROW = "no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 py-3 sm:-mx-8 sm:scroll-px-8 sm:px-8";
