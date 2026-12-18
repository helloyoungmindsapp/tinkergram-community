import type { CSSProperties, ReactNode } from "react";

/**
 * Small parts of the "idea zine" design system (docs/DESIGN-SYSTEM.md).
 * Tag: the bold label above a heading. Sticker: a tilted label with a black outline.
 * Edge: a torn or zigzag section edge. TapeStrip: the black strip with a moving motto.
 * Window: a framed picture with a title bar. Tape: a strip of yellow tape that pins a card.
 */

export function Tag({ index, children, light = false, className = "" }: { index?: string; children: ReactNode; light?: boolean; className?: string }) {
  return (
    <p className={`tag flex flex-wrap items-center gap-2 ${light ? "text-white" : "text-ink"} ${className}`}>
      {index && (
        <span aria-hidden className={`inline-grid min-w-7 place-items-center border-2 px-1 py-0.5 ${light ? "border-white bg-sun text-ink" : "border-ink bg-ink text-sun"}`}>
          {index}
        </span>
      )}
      <span>{children}</span>
    </p>
  );
}

const STICKER_TONES = {
  sun: "bg-sun text-ink",
  tomato: "bg-tomato text-ink",
  mint: "bg-mint text-ink",
  sky: "bg-sky text-ink",
  white: "bg-white text-ink",
  ink: "bg-ink text-sun",
  indigo: "bg-brand text-white",
} as const;
export type StickerTone = keyof typeof STICKER_TONES;

/** A tilted label with a black outline and a small hard shadow. `round` makes a circle. */
export function Sticker({
  children,
  tone = "sun",
  tilt = -4,
  round = false,
  className = "",
  as: As = "span",
}: {
  children: ReactNode;
  tone?: StickerTone;
  tilt?: number;
  round?: boolean;
  className?: string;
  as?: "span" | "p" | "div";
}) {
  return (
    <As
      className={`wobble inline-grid place-items-center border-[3px] border-ink text-center font-display leading-[1.02] font-black shadow-[3px_3px_0_var(--color-ink)] [font-stretch:112%] ${round ? "aspect-square rounded-full p-3" : "px-3 py-1.5"} ${STICKER_TONES[tone]} ${className}`}
      style={{ rotate: `${tilt}deg` }}
    >
      {children}
    </As>
  );
}

/** Torn or zigzag edge between two sections. `color` is the colour of the section below (a text-* class). */
export function Edge({ kind = "torn", color = "text-paper", flip = false, className = "" }: { kind?: "torn" | "zig"; color?: string; flip?: boolean; className?: string }) {
  return <div aria-hidden className={`${kind === "torn" ? "edge-torn" : "edge-zig"} -mb-px w-full ${color} ${flip ? "rotate-180" : ""} ${className}`} />;
}

/** The black strip with the motto drifting across. Decorative: the words are also said elsewhere. */
export function TapeStrip({ words = ["No idea is a bad idea", "Think", "Experiment", "Create", "Build", "Connect"], tone = "ink", className = "" }: { words?: string[]; tone?: "ink" | "sun"; className?: string }) {
  const run = words.map((w) => `${w.toUpperCase()} ✶ `).join("");
  const cls = tone === "ink" ? "bg-ink text-sun" : "bg-sun text-ink";
  return (
    <div aria-hidden className={`tape overflow-hidden border-y-[3px] border-ink whitespace-nowrap ${cls} ${className}`}>
      <div className="tape-track inline-block py-2.5 font-display text-[17px] font-black [font-stretch:120%] sm:py-3 sm:text-[20px]">
        {run.repeat(4)}
        {run.repeat(4)}
      </div>
    </div>
  );
}

/** A picture in a window frame: a coloured title bar with a name and two little squares. */
export function Window({
  title,
  children,
  bar = "bg-sky",
  className = "",
  style,
}: {
  title: string;
  children: ReactNode;
  bar?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div className={`overflow-hidden border-[3px] border-ink bg-white shadow-[5px_5px_0_var(--color-ink)] ${className}`} style={style}>
      <div className={`flex items-center justify-between gap-3 border-b-[3px] border-ink px-2.5 py-1.5 ${bar}`}>
        <span className="tag truncate text-[12px] text-ink normal-case">{title}</span>
        <span aria-hidden className="flex shrink-0 gap-1">
          <i className="block size-3 border-2 border-ink bg-white" />
          <i className="block size-3 border-2 border-ink bg-white" />
        </span>
      </div>
      {children}
    </div>
  );
}

/** A strip of yellow tape across the top of a card. Put it inside a `relative` box. */
export function Tape({ className = "", tilt = -4 }: { className?: string; tilt?: number }) {
  return <span aria-hidden className={`absolute -top-3 left-1/2 z-10 h-6 w-24 -translate-x-1/2 border-2 border-ink bg-sun/95 ${className}`} style={{ rotate: `${tilt}deg` }} />;
}

/** Kept for older pages: now a plain thick rule. */
export function Ruler({ light = false, className = "" }: { light?: boolean; className?: string }) {
  return <div aria-hidden className={`pointer-events-none h-[3px] w-full ${light ? "bg-ink" : "bg-ink"} ${className}`} />;
}

/** A framed picture: black outline and hard shadow (replaces the old crop marks). */
export function CropMarks({ children, light = false, className = "" }: { children: ReactNode; light?: boolean; className?: string }) {
  return (
    <div className={`relative border-[3px] border-ink bg-white ${light ? "shadow-[8px_8px_0_var(--color-sun)]" : "shadow-[6px_6px_0_var(--color-ink)]"} ${className}`}>
      {children}
    </div>
  );
}

/** The prize line, e.g. "WIN ₹500": a tilted yellow sticker. */
export function RewardTag({ children, light = false, className = "" }: { children: ReactNode; light?: boolean; className?: string }) {
  return (
    <Sticker tone={light ? "sun" : "sun"} tilt={-3} className={`text-[15px] whitespace-nowrap ${className}`}>
      {children}
    </Sticker>
  );
}

/**
 * Class list for a row of cards that swipes sideways on phones and becomes a normal layout from `from` up.
 * The row bleeds to the screen edge so the next card peeks in; it never widens the page.
 */
export const SWIPE_ROW = "no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pt-3 pb-5 sm:-mx-8 sm:scroll-px-8 sm:px-8";
