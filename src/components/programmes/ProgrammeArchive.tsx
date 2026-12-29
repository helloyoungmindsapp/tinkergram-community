"use client";

import { useState } from "react";
import { PROGRAMME_CATEGORIES, programmesIn, type ProgrammeCategory } from "@/content/programmes";
import { BecomeYoungMaker } from "./BecomeYoungMaker";
import { ProgrammeCard } from "./ProgrammeCard";

const ORDER: ProgrammeCategory[] = ["young-makers", "tinker-master"];

/** Completed sessions in two groups, with a filter to show one. Everything is in the page without JavaScript. */
export function ProgrammeArchive() {
  const [show, setShow] = useState<ProgrammeCategory | "all">("all");
  const done = (c: ProgrammeCategory) => programmesIn(c).filter((p) => p.status === "completed");
  const options = [
    { id: "all" as const, label: "All", count: ORDER.reduce((n, c) => n + done(c).length, 0) },
    ...ORDER.map((c) => ({ id: c, label: PROGRAMME_CATEGORIES[c].name, count: done(c).length })),
  ];
  return (
    <>
      <div role="group" aria-label="Show sessions" className="flex flex-wrap gap-2 sm:gap-3">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={show === o.id}
            data-track="session_category_select"
            data-session={o.id}
            onClick={() => setShow(o.id)}
            className={`min-h-11 border-[3px] border-ink px-3 font-display text-[14px] font-extrabold sm:px-4 sm:text-[16px] ${show === o.id ? "bg-ink text-sun" : "bg-white text-ink shadow-[3px_3px_0_var(--color-ink)]"}`}
          >
            {o.label} ({o.count})
          </button>
        ))}
      </div>
      {ORDER.map((c) => (
        <section key={c} aria-labelledby={`${c}-sessions`} hidden={show !== "all" && show !== c} className="mt-9 scroll-mt-24 sm:mt-14" id={c}>
          <p className="tag text-brand">{PROGRAMME_CATEGORIES[c].who}</p>
          <h2 id={`${c}-sessions`} className="h-display mt-2 text-[1.9rem] sm:text-[2.8rem]">
            Completed {PROGRAMME_CATEGORIES[c].name} sessions
          </h2>
          <p className="mt-2 max-w-2xl text-[16px] font-semibold sm:text-[17px]">{PROGRAMME_CATEGORIES[c].description}</p>
          {/* items-start: opening one card never stretches the card beside it. */}
          <ul className="mt-5 grid items-start gap-4 sm:mt-8 sm:gap-5 md:grid-cols-2 xl:grid-cols-3">
            {done(c).map((p) => (
              <li key={p.slug} className="min-w-0">
                <ProgrammeCard p={p} />
              </li>
            ))}
          </ul>
          {c === "young-makers" && <BecomeYoungMaker />}
        </section>
      ))}
    </>
  );
}
