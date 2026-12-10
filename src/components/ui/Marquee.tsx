"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * A slowly drifting, looping strip of cards (used by "Four ways in" and "What if…").
 * - Motion is a CSS animation on the track (.marquee-track in globals.css), so it stays smooth.
 * - It is also a real horizontal scroller: swipe on touch screens, scroll with a trackpad.
 *   Scrolling wraps by one set of cards, so the strip never runs out in either direction.
 * - Pauses on hover, keyboard focus, touch and with the Pause button. Still for prefers-reduced-motion.
 * - `children` are the <li> cards of one set. The two extra copies only make the loop seamless:
 *   they are inert and hidden from assistive technology.
 */
export function Marquee({
  children,
  label,
  speed = 26,
  reverse = false,
  tone = "light",
}: {
  children: ReactNode;
  /** Accessible name of the strip. */
  label: string;
  /** Pixels per second. */
  speed?: number;
  /** Drift left to right instead. */
  reverse?: boolean;
  /** Colour of the Pause button: "light" backgrounds or "dark" ones. */
  tone?: "light" | "dark";
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const firstSet = useRef<HTMLUListElement>(null);
  const [playing, setPlaying] = useState(true);
  const [touching, setTouching] = useState(false);
  const release = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Duration from the width of one set, so the speed is the same on every screen.
  useEffect(() => {
    const set = firstSet.current;
    const el = scroller.current;
    if (!set || !el) return;
    const measure = () => el.style.setProperty("--marquee-duration", `${Math.max(20, Math.round(set.offsetWidth / speed))}s`);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(set);
    return () => ro.disconnect();
  }, [speed]);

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

  const set = "flex gap-5 pr-5 sm:gap-7 sm:pr-7";
  const btn =
    tone === "dark"
      ? "border-white/40 text-white hover:bg-white/10"
      : "border-brand text-brand hover:bg-brand-soft";

  return (
    <div className="relative">
      <div className="container-page flex justify-end motion-reduce:hidden">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-pressed={!playing}
          aria-label={`${playing ? "Pause" : "Play"}: ${label}`}
          className={`tag inline-flex min-h-10 items-center gap-2 rounded-full border-2 px-3.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sun ${btn}`}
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
        data-reverse={reverse ? "" : undefined}
        className="marquee no-scrollbar mt-3 overflow-x-auto overscroll-x-contain pl-5 sm:pl-8"
        role="region"
        aria-label={`${label}. Scroll sideways for more.`}
      >
        <div className="marquee-track flex w-max">
          <ul ref={firstSet} className={set}>
            {children}
          </ul>
          {[1, 2].map((copy) => (
            <ul key={copy} className={`${set} motion-reduce:hidden`} aria-hidden inert>
              {children}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
