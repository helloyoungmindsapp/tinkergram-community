import type { ReactNode } from "react";

/**
 * Small parts of the "workshop blueprint" design system (docs/DESIGN-SYSTEM.md).
 * Tag: the annotation label used above headings ("01 — DISCOVER").
 * Ruler: a strip of measuring ticks that marks the edge of a blueprint section.
 * CropMarks: printer's corner marks around a poster or drawing.
 * FreeBadge: the round yellow "Free to join" badge that gently fades in and out.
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

const BADGE = { sm: "size-[5.5rem] text-[1.05rem]", md: "size-28 text-[1.35rem]", lg: "size-32 text-[1.55rem] sm:size-36 sm:text-[1.7rem]" } as const;

/** Round yellow badge with slightly tilted text. The fade loop is in globals.css (.free-badge) and stops for reduced motion. */
export function FreeBadge({ size = "md", className = "" }: { size?: keyof typeof BADGE; className?: string }) {
  return (
    <span className={`free-badge relative grid shrink-0 place-items-center rounded-full bg-sun shadow-[3px_3px_0_var(--color-brand-night)] ${BADGE[size]} ${className}`}>
      <span aria-hidden className="absolute inset-[7px] rounded-full border-2 border-dashed border-brand/35" />
      <span className="relative -rotate-[14deg] text-center font-display leading-[0.95] font-bold text-brand">
        Free
        <br />
        to join
      </span>
    </span>
  );
}
