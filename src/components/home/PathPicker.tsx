"use client";

import Link from "next/link";
import { useRef, useState, type ComponentType, type KeyboardEvent } from "react";
import { ArrowRight, Check, Compass, Pencil, Rocket, type GlyphProps } from "@/components/ui/glyphs";

const PATHS: { name: string; line: string; might: string[]; Icon: ComponentType<GlyphProps> }[] = [
  {
    name: "Explorer",
    line: "You always ask “why?” and “what if?”",
    might: ["Spot something odd and dig in", "Draw a wild idea", "Try a challenge just to see what happens"],
    Icon: Compass,
  },
  {
    name: "Creator",
    line: "You love making things, by hand or on a screen.",
    might: ["Sketch, model, design or animate", "Mix art with science and tech", "Show how your idea looks and works"],
    Icon: Pencil,
  },
  {
    name: "Builder",
    line: "You like fixing real problems and making big plans.",
    might: ["Find a problem worth solving", "Build a quick prototype and test it", "Work out how it could grow"],
    Icon: Rocket,
  },
];

/**
 * "Which one sounds like you?": tap a type to see what you might do. An accessible tab list
 * (arrow keys move between tabs). Without JavaScript the first type is shown.
 */
export function PathPicker() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const p = PATHS[active];

  function onKey(e: KeyboardEvent<HTMLButtonElement>) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (active + step + PATHS.length) % PATHS.length;
    setActive(next);
    tabs.current[next]?.focus();
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div role="tablist" aria-label="Pick the one that sounds like you" className="grid grid-cols-3 gap-2.5 sm:gap-4">
        {PATHS.map(({ name, Icon }, i) => {
          const on = i === active;
          return (
            <button
              key={name}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              id={`path-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls="path-panel"
              tabIndex={on ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={onKey}
              className={`flex min-h-[5.5rem] flex-col items-center justify-center gap-2 rounded-[10px] border-2 px-2 py-3 font-display text-[1.05rem] font-semibold transition-[transform,box-shadow,background-color] duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sun sm:flex-row sm:gap-3 sm:text-xl ${
                on
                  ? "-translate-x-0.5 -translate-y-0.5 border-brand-night bg-sun text-brand-night shadow-[4px_4px_0_var(--color-brand-night)]"
                  : "border-brand bg-white text-brand hover:bg-brand-soft"
              }`}
            >
              <Icon size={24} />
              {name}
            </button>
          );
        })}
      </div>

      <div id="path-panel" role="tabpanel" aria-labelledby={`path-tab-${active}`} className="mt-5 rounded-xl border-2 border-brand bg-white p-6 sm:p-8">
        <p className="h-display text-2xl leading-tight text-brand sm:text-[1.75rem]">{p.line}</p>
        <ul className="mt-5 grid gap-2.5 sm:grid-cols-3 sm:gap-4">
          {p.might.map((m) => (
            <li key={m} className="flex gap-2.5 text-[15.5px] leading-snug font-bold text-brand-ink">
              <Check size={18} className="mt-0.5 shrink-0 text-brand" />
              {m}
            </li>
          ))}
        </ul>
        <Link href="/challenges/" className="mt-6 inline-flex min-h-11 items-center gap-2 font-extrabold text-brand underline decoration-sun decoration-[3px] underline-offset-[6px]">
          Find a challenge for {/^[AEIOU]/.test(p.name) ? "an" : "a"} {p.name.toLowerCase()}
          <ArrowRight size={18} />
        </Link>
      </div>
    </div>
  );
}
