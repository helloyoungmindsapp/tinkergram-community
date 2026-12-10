"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "@/components/ui/glyphs";
import { experiences, type Experience, type ExperienceSlug } from "@/content/experiences";
import { ExperienceArt } from "./ExperienceArt";
import { SURFACE } from "./surfaces";

/** Each card has its own width and composition, so the strip never reads as four identical service cards. */
const SHAPE: Record<ExperienceSlug, { width: string; layout: "stack" | "side"; tilt: string }> = {
  "tinkering-series": { width: "w-[17.5rem] sm:w-[23rem]", layout: "stack", tilt: "sm:-rotate-1" },
  "weekly-challenges": { width: "w-[15.5rem] sm:w-[18rem]", layout: "stack", tilt: "sm:rotate-1" },
  workshops: { width: "w-[18.5rem] sm:w-[27rem]", layout: "stack", tilt: "" },
  "startup-irl": { width: "w-[19rem] sm:w-[32rem]", layout: "side", tilt: "sm:-rotate-[0.6deg]" },
};

/** Pixels per second. Slow on purpose. */
const SPEED = 26;

function Card({ e, index, note }: { e: Experience; index: number; note?: string }) {
  const s = SURFACE[e.slug];
  const shape = SHAPE[e.slug];
  const side = shape.layout === "side";
  return (
    <Link
      href={e.href}
      draggable={false}
      className={`group relative flex h-[23rem] shrink-0 overflow-hidden rounded-2xl border-2 transition-[transform,box-shadow] duration-300 hover:rotate-0 hover:shadow-[6px_6px_0_var(--color-sun)] focus-visible:rotate-0 focus-visible:shadow-[6px_6px_0_var(--color-sun)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-sun sm:h-[25rem] ${s.box} ${shape.width} ${shape.tilt} ${side ? "flex-col sm:flex-row-reverse sm:items-center" : "flex-col"}`}
    >
      <div className={`flex items-center justify-center px-4 pt-5 ${side ? "flex-1 sm:w-[55%] sm:flex-none sm:p-4" : "flex-1"}`}>
        <ExperienceArt slug={e.slug} className="h-auto max-h-full w-full max-w-[22rem] transition-transform duration-500 group-hover:scale-[1.04]" />
      </div>
      <div className={`p-5 pt-2 sm:p-6 sm:pt-3 ${side ? "sm:flex-1 sm:pr-0" : ""}`}>
        <p className={`tag ${s.tag}`}>
          0{index + 1} <span className="opacity-60">—</span> {note ?? e.short}
        </p>
        <h3 className={`h-display mt-1.5 text-[1.7rem] leading-[1.02] sm:text-[2rem] ${s.ink}`}>{e.name}</h3>
        <p className={`mt-1.5 text-[15.5px] leading-snug font-bold ${s.sub}`}>{e.line}</p>
        <span aria-hidden className="mt-4 inline-grid size-10 place-items-center rounded-full border-2 border-brand-night bg-sun text-brand-night transition-transform group-hover:translate-x-1">
          <ArrowRight size={18} />
        </span>
      </div>
    </Link>
  );
}

/**
 * The four experiences as a slowly moving strip (right to left, looping forever).
 * - Motion is a CSS animation on the track (.marquee-track in globals.css), so it is smooth and cheap.
 * - The strip is also a real horizontal scroller: swipe on touch screens, scroll with a trackpad.
 *   Scrolling wraps by one set of cards, so the strip never runs out in either direction.
 * - It pauses on hover, keyboard focus, touch, and with the Pause button. It does not move at all for
 *   prefers-reduced-motion (then it is a plain swipeable row).
 * - The extra copies only make the loop seamless: they are inert and hidden from assistive technology.
 */
export function ExperienceShowcase({ notes = {} }: { notes?: Partial<Record<ExperienceSlug, string>> }) {
  const scroller = useRef<HTMLDivElement>(null);
  const firstSet = useRef<HTMLUListElement>(null);
  const [playing, setPlaying] = useState(true);
  const [touching, setTouching] = useState(false);
  const release = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Duration from the width of one set, so the speed stays the same on every screen.
  useEffect(() => {
    const set = firstSet.current;
    const el = scroller.current;
    if (!set || !el) return;
    const measure = () => el.style.setProperty("--marquee-duration", `${Math.round(set.offsetWidth / SPEED)}s`);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(set);
    return () => ro.disconnect();
  }, []);

  function onScroll() {
    const el = scroller.current;
    const set = firstSet.current;
    if (!el || !set || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const w = set.offsetWidth; // one set, including its trailing gap
    if (el.scrollLeft <= 0) el.scrollLeft += w;
    else if (el.scrollLeft > w) el.scrollLeft -= w;
  }

  function hold(ms: number) {
    setTouching(true);
    clearTimeout(release.current);
    release.current = setTimeout(() => setTouching(false), ms);
  }

  const cards = (copy: number) =>
    experiences.map((e, i) => (
      <li key={`${copy}-${e.slug}`} className="py-3">
        <Card e={e} index={i} note={notes[e.slug]} />
      </li>
    ));

  return (
    <div className="relative">
      <div className="container-page flex justify-end motion-reduce:hidden">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-pressed={!playing}
          className="tag inline-flex min-h-10 items-center gap-2 rounded-full border-2 border-brand px-3.5 text-brand hover:bg-brand-soft focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sun"
        >
          <span aria-hidden>{playing ? "❚❚" : "▶"}</span>
          {playing ? "Pause" : "Play"}
        </button>
      </div>
      <div
        ref={scroller}
        onScroll={onScroll}
        onTouchStart={() => hold(60_000)}
        onTouchEnd={() => hold(2500)}
        onWheel={() => hold(2500)}
        data-paused={!playing || touching ? "" : undefined}
        className="marquee no-scrollbar mt-3 overflow-x-auto overscroll-x-contain pl-5 sm:pl-8"
        role="region"
        aria-label="Four ways to take part. Scroll sideways for more."
      >
        <div className="marquee-track flex w-max">
          <ul ref={firstSet} className="flex gap-5 pr-5 sm:gap-7 sm:pr-7">
            {cards(0)}
          </ul>
          {[1, 2].map((copy) => (
            <ul key={copy} className="flex gap-5 pr-5 motion-reduce:hidden sm:gap-7 sm:pr-7" aria-hidden inert>
              {cards(copy)}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
