import { Bulb, Compass, Pencil, Search, Share, type GlyphProps } from "@/components/ui/glyphs";
import type { ComponentType } from "react";

const STEPS: { label: string; Icon: ComponentType<GlyphProps> }[] = [
  { label: "Discover", Icon: Search },
  { label: "Explore", Icon: Compass },
  { label: "Participate", Icon: Bulb },
  { label: "Create", Icon: Pencil },
  { label: "Share", Icon: Share },
];

/** The TinkerGram journey: Discover → Explore → Participate → Create → Share. Scrolls sideways on small phones. */
export function JourneyStrip({ className = "" }: { className?: string }) {
  return (
    <ol aria-label="The TinkerGram journey" className={`flex snap-x items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] ${className}`}>
      {STEPS.map(({ label, Icon }, i) => (
        <li key={label} className="flex shrink-0 snap-start items-center gap-1.5">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-line bg-white py-1.5 pr-3.5 pl-1.5 text-sm font-extrabold text-brand">
            <span className={`grid size-7 place-items-center rounded-full ${i === 0 ? "bg-sun" : "bg-brand-soft"}`}>
              <Icon size={15} />
            </span>
            {label}
          </span>
          {i < STEPS.length - 1 && (
            <svg aria-hidden width="14" height="10" viewBox="0 0 14 10" className="shrink-0 text-brand/40">
              <path d="M1 5h11M8 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </li>
      ))}
    </ol>
  );
}
