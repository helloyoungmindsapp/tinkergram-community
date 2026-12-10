import { getChallenge } from "@/content/challenges";
import type { ShowcaseItem } from "@/content/showcase";
import { withBase } from "@/lib/base-path";
import { Bulb, Pencil, Rocket } from "@/components/ui/glyphs";
import { SketchArt } from "./SketchArt";

const TILT = ["-rotate-[1.5deg]", "rotate-[1.2deg]", "rotate-[-0.6deg]", "rotate-[1.8deg]"];

/** One approved idea: picture, how it was made, title and the student's own summary. No personal details. */
export function ShowcaseCard({ item, index = 0, compact = false }: { item: ShowcaseItem; index?: number; compact?: boolean }) {
  const challenge = item.challenge ? getChallenge(item.challenge) : undefined;
  return (
    <figure className={`relative rounded-[1.25rem] bg-white p-2.5 pb-4 shadow-[0_22px_40px_-28px_rgba(29,30,74,0.75)] ring-1 ring-brand-line transition-transform duration-300 hover:rotate-0 ${TILT[index % TILT.length]}`}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-[0.9rem] bg-paper">
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element -- static export: images are served as-is
          <img src={withBase(item.image)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
        ) : item.sketch ? (
          <SketchArt sketch={item.sketch} />
        ) : null}
        {item.demo && (
          <span className="absolute top-2 right-2 rounded-full border-2 border-dashed border-brand/50 bg-white/95 px-2 py-0.5 text-[10px] font-black tracking-[0.08em] whitespace-nowrap text-brand uppercase">
            Demo example
          </span>
        )}
      </div>
      <figcaption className="px-2 pt-3.5">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-extrabold tracking-[0.08em] text-brand-muted uppercase">
          <span>{item.medium}</span>
          {challenge && !compact && (
            <>
              <span aria-hidden>·</span>
              <span className="text-brand">{challenge.title}</span>
            </>
          )}
        </p>
        <p className={`mt-1.5 font-display leading-tight font-bold text-brand ${compact ? "text-lg" : "text-xl"}`}>{item.title}</p>
        {!compact && <p className="mt-1.5 text-[15px] leading-relaxed text-brand-ink/80">{item.summary}</p>}
        {item.creator && <p className="mt-2 text-sm font-bold text-brand-ink">by {item.creator}</p>}
      </figcaption>
    </figure>
  );
}

/** Shown while no idea has been approved for the showcase yet. */
export function ShowcaseEmpty({ invert = false }: { invert?: boolean }) {
  const frames = [
    { Icon: Pencil, label: "A drawing" },
    { Icon: Rocket, label: "A model" },
    { Icon: Bulb, label: "A big idea" },
  ];
  return (
    <div>
      <ul className="grid grid-cols-3 gap-3 sm:gap-4">
        {frames.map(({ Icon, label }, i) => (
          <li
            key={label}
            className={`flex aspect-[3/4] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-2 text-center ${TILT[i]} ${invert ? "border-white/35 bg-white/5 text-white" : "border-brand/25 bg-white text-brand"}`}
          >
            <span className="grid size-11 place-items-center rounded-full bg-sun text-brand-night">
              <Icon size={22} />
            </span>
            <span className="font-display text-base font-bold sm:text-lg">{label}</span>
          </li>
        ))}
      </ul>
      <p className={`mt-6 text-[15px] leading-relaxed ${invert ? "text-white/80" : "text-brand-ink/80"}`}>
        The first ideas will be pinned here soon. We only show an idea after a parent or guardian says yes.
      </p>
    </div>
  );
}
