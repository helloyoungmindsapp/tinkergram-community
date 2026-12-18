"use client";

import { useState } from "react";
import { CATEGORY_LABEL, type Happening, type HappeningCategory } from "@/content/happenings";
import { CATEGORY_TONE, HappeningRow } from "./Bulletin";

/**
 * Bulletin rows with category chips. Only categories that have items get a chip. Without JavaScript every
 * row shows and the chips do nothing harmful (they are buttons inside a list that JavaScript enhances).
 */
export function HappeningList({ items, order }: { items: Happening[]; order: HappeningCategory[] }) {
  const [only, setOnly] = useState<HappeningCategory | null>(null);
  const present = order.filter((c) => items.some((h) => h.category === c));
  const shown = only ? items.filter((h) => h.category === only) : items;
  return (
    <div>
      {present.length > 1 && (
        <div role="group" aria-label="Show only" className="flex flex-wrap gap-2.5">
          <button type="button" aria-pressed={only === null} onClick={() => setOnly(null)} className={`tag min-h-11 border-[3px] border-ink px-3 ${only === null ? "bg-ink text-sun" : "bg-white"}`}>
            Everything
          </button>
          {present.map((c) => (
            <button key={c} type="button" aria-pressed={only === c} onClick={() => setOnly(c)} className={`tag min-h-11 border-[3px] border-ink px-3 ${only === c ? "bg-ink text-sun" : CATEGORY_TONE[c]}`}>
              {CATEGORY_LABEL[c]}
            </button>
          ))}
        </div>
      )}
      <ul className="mt-6 border-[3px] border-ink bg-white px-4 shadow-[5px_5px_0_var(--color-ink)] sm:px-6" aria-live="polite">
        {shown.map((h) => (
          <HappeningRow key={h.slug} item={h} />
        ))}
      </ul>
    </div>
  );
}
