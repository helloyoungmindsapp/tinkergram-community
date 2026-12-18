"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "@/components/ui/glyphs";
import { whatIfIdeas, type WhatIfIdea } from "@/content/what-if";
import { withBase } from "@/lib/base-path";

/** Placement on the desktop wall, in list order: one large drawing, the rest scattered round it. */
const SPOTS = [
  "lg:col-span-5 lg:row-span-2 lg:-rotate-[1.2deg]",
  "lg:col-span-4 lg:rotate-[1deg] lg:mt-6",
  "lg:col-span-3 lg:-rotate-[2deg]",
  "lg:col-span-3 lg:rotate-[1.6deg] lg:mt-4",
  "lg:col-span-4 lg:-rotate-[0.8deg]",
  "lg:col-span-4 lg:rotate-[1.2deg]",
  "lg:col-span-4 lg:-rotate-[1.4deg] lg:mt-6",
  "lg:col-span-4 lg:rotate-[0.8deg]",
];
const MOBILE_TILT = ["-rotate-1", "rotate-1", "-rotate-[1.5deg]", "rotate-[1.5deg]"];
const CARD_TONES = ["bg-white", "bg-sun", "bg-lilac", "bg-white"];

/** Large drawing first, then alternate drawings and index cards. */
function order(ideas: WhatIfIdea[]) {
  const drawings = ideas.filter((i) => i.drawing).sort((a, b) => (a.id === "textbook-magic" ? -1 : b.id === "textbook-magic" ? 1 : 0));
  const cards = ideas.filter((i) => !i.drawing);
  const out: WhatIfIdea[] = [];
  const [first, ...rest] = drawings;
  if (first) out.push(first);
  while (rest.length || cards.length) {
    if (rest.length) out.push(rest.shift()!);
    if (cards.length) out.push(cards.shift()!);
    if (cards.length) out.push(cards.shift()!);
  }
  return out;
}

function Words({ idea, big = false }: { idea: WhatIfIdea; big?: boolean }) {
  return (
    <>
      <h3 className={`h-display ${big ? "text-[1.9rem] sm:text-[2.3rem]" : "text-[1.55rem] sm:text-[1.7rem]"}`}>{idea.title}</h3>
      <dl className="mt-3 space-y-2.5">
        <div>
          <dt className="tag text-[12px] text-brand">Noticed</dt>
          <dd className="mt-0.5 text-[16px] leading-snug font-semibold text-ink/85">{idea.problem}</dd>
        </div>
        <div>
          <dt className="tag text-[12px] text-brand">What if…</dt>
          <dd className="mt-0.5 text-[16px] leading-snug font-extrabold">{idea.idea}</dd>
        </div>
      </dl>
    </>
  );
}

function DrawingWindow({ idea, n, big }: { idea: WhatIfIdea; n: number; big: boolean }) {
  const d = idea.drawing!;
  return (
    <article className="h-full border-[3px] border-ink bg-white shadow-[5px_5px_0_var(--color-ink)]">
      <div className="flex items-center justify-between gap-3 border-b-[3px] border-ink bg-sky px-3 py-1.5">
        <span className="tag text-[12px]">idea-{String(n).padStart(2, "0")}.drawing</span>
        <span aria-hidden className="flex gap-1">
          <i className="block size-3 border-2 border-ink bg-white" />
          <i className="block size-3 border-2 border-ink bg-white" />
        </span>
      </div>
      <figure className={`border-b-[3px] border-ink ${d.dark ? "bg-[#111]" : "bg-white"}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
        <img
          src={withBase(`/what-if/${idea.id}-${d.width}.webp`)}
          alt={d.alt}
          width={d.width}
          height={Math.round(d.width / d.ratio)}
          loading="lazy"
          decoding="async"
          className={`mx-auto block w-full object-contain ${big ? "max-h-80" : "max-h-44"}`}
        />
      </figure>
      <div className="p-4 sm:p-5">
        <Words idea={idea} big={big} />
      </div>
    </article>
  );
}

function IndexCard({ idea, tone }: { idea: WhatIfIdea; tone: string }) {
  return (
    <article className={`bg-lines relative h-full border-[3px] border-ink p-5 pt-7 shadow-[5px_5px_0_var(--color-ink)] ${tone}`}>
      <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-[-4deg] border-2 border-ink bg-sun/90" />
      <span aria-hidden className="absolute inset-y-0 left-8 w-[2px] bg-tomato/60" />
      <div className="relative pl-6">
        <Words idea={idea} />
      </div>
    </article>
  );
}

/**
 * "Ideas that started with what if…": real student ideas from Silly Idea workshops, never with names.
 * Phones: a swipeable strip with Previous / Next. Desktop: a wall of taped drawings and index cards.
 */
export function IdeaWall() {
  const listRef = useRef<HTMLUListElement>(null);
  const ideas = order(whatIfIdeas);
  const scroll = (dir: 1 | -1) => {
    const list = listRef.current;
    const card = list?.querySelector<HTMLElement>("li");
    if (!list || !card) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollBy({ left: dir * (card.offsetWidth + 20), behavior: reduce ? "auto" : "smooth" });
  };
  let cardIndex = 0;
  return (
    <div>
      <ul
        ref={listRef}
        aria-label="Ideas from students"
        className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pt-5 pb-6 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:grid lg:grid-flow-dense lg:grid-cols-12 lg:gap-x-8 lg:gap-y-10 lg:overflow-visible lg:px-0 lg:pt-4"
      >
        {ideas.map((idea, i) => (
          <li key={idea.id} className={`w-[82%] max-w-[22rem] shrink-0 snap-start lg:w-auto lg:max-w-none lg:self-start ${MOBILE_TILT[i % 4]} ${SPOTS[i]}`}>
            {idea.drawing ? <DrawingWindow idea={idea} n={i + 1} big={i === 0} /> : <IndexCard idea={idea} tone={CARD_TONES[cardIndex++ % CARD_TONES.length]} />}
          </li>
        ))}
        <li className={`w-[82%] max-w-[22rem] shrink-0 snap-start lg:w-auto lg:max-w-none ${SPOTS[ideas.length] ?? "lg:col-span-4"}`}>
          <div className="flex h-full min-h-56 flex-col justify-between border-[3px] border-dashed border-ink bg-paper p-5">
            <p className="h-display text-[1.9rem]">Your idea next?</p>
            <p className="mt-2 text-[16px] leading-relaxed text-ink/85">Every one of these started as a &ldquo;what if&rdquo;. Bring yours to a challenge.</p>
            <Link href="/challenges/" className="btn-secondary mt-5 self-start">
              See the challenges <ArrowRight size={17} />
            </Link>
          </div>
        </li>
      </ul>
      <div className="mt-1 flex gap-3 lg:hidden">
        <button type="button" onClick={() => scroll(-1)} className="btn-secondary size-12 p-0" aria-label="Previous idea">
          <ArrowLeft size={20} />
        </button>
        <button type="button" onClick={() => scroll(1)} className="btn-secondary size-12 p-0" aria-label="Next idea">
          <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
}
