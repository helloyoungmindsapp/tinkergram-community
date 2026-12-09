"use client";

import { useState } from "react";
import { GraduationCapIcon, SparklesIcon, UsersIcon } from "@/components/ui/icons";

const ICONS = { sparkles: SparklesIcon, cap: GraduationCapIcon, users: UsersIcon } as const;

export type Benefit = { label: string; icon: keyof typeof ICONS };

/**
 * Hero benefit badges. Each icon has its own short animation (globals.css, `.benefit-*`), played on
 * mouse hover or on tap, once per interaction, never on a loop. The badges also pop in, staggered,
 * on first load. All motion is transform/opacity on fixed-size badges, so nothing shifts the layout.
 */
export function BenefitList({ items }: { items: Benefit[] }) {
  const [playing, setPlaying] = useState<ReadonlySet<number>>(new Set());
  const play = (i: number) => setPlaying((s) => (s.has(i) ? s : new Set(s).add(i)));
  const stop = (i: number) =>
    setPlaying((s) => {
      const next = new Set(s);
      next.delete(i);
      return next;
    });
  return (
    <ul className="mt-8 flex flex-col gap-3 text-sm font-bold text-brand sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-3">
      {items.map(({ label, icon }, i) => {
        const Icon = ICONS[icon];
        return (
          <li
            key={label}
            className={`benefit benefit-${icon} flex items-center gap-2 whitespace-nowrap`}
            data-play={playing.has(i) ? "" : undefined}
            onPointerEnter={(e) => e.pointerType === "mouse" && play(i)}
            onPointerDown={() => play(i)}
          >
            <span
              className="benefit-badge relative grid size-7 shrink-0 place-items-center rounded-full bg-sun text-brand shadow-[inset_0_-2px_0_rgb(0_0_0/0.08)]"
              style={{ animationDelay: `${450 + i * 120}ms` }}
              onAnimationEnd={(e) => {
                // The icon's own (longest) animation ends the play; parts and the entrance pop do not.
                if (e.target instanceof SVGSVGElement && e.animationName.startsWith("benefit-")) {
                  stop(i);
                }
              }}
            >
              <Icon size={15} />
            </span>
            {label}
          </li>
        );
      })}
    </ul>
  );
}
