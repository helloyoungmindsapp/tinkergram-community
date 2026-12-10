import { getChallenge } from "@/content/challenges";
import type { ShowcaseItem } from "@/content/showcase";
import { withBase } from "@/lib/base-path";
import { SketchArt } from "./SketchArt";

const TILT = ["-rotate-[1.4deg]", "rotate-[1deg]", "rotate-[-0.5deg]", "rotate-[1.6deg]"];

/** One approved idea, pinned to the board with a strip of tape. No personal details beyond a first name. */
export function ShowcaseCard({ item, index = 0, compact = false, invert = false }: { item: ShowcaseItem; index?: number; compact?: boolean; invert?: boolean }) {
  const challenge = item.challenge ? getChallenge(item.challenge) : undefined;
  return (
    <figure className={`relative bg-white p-3 pb-4 shadow-[4px_5px_0_rgb(29_30_74/0.16)] ring-1 ring-brand-line transition-transform duration-300 hover:rotate-0 ${TILT[index % TILT.length]}`}>
      <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-[-3deg] bg-sun/80" />
      <div className="relative aspect-[4/3] overflow-hidden bg-paper">
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element -- static export: images are served as-is
          <img src={withBase(item.image)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
        ) : item.sketch ? (
          <SketchArt sketch={item.sketch} />
        ) : null}
        {item.demo && (
          <span className="tag absolute right-2 bottom-2 rounded border border-dashed border-brand/60 bg-white px-1.5 py-0.5 text-[10px] text-brand">Demo example</span>
        )}
      </div>
      <figcaption className="px-1 pt-3">
        <p className="tag flex flex-wrap gap-x-2 text-[11px] text-brand-muted">
          <span>{item.medium}</span>
          {challenge && !compact && <span className="text-brand">· {challenge.title}</span>}
        </p>
        <p className={`h-display mt-1.5 leading-tight text-brand ${compact ? "text-lg" : "text-xl"}`}>{item.title}</p>
        {!compact && <p className="mt-1.5 text-[15px] leading-relaxed text-brand-ink/80">{item.summary}</p>}
        {item.creator && <p className={`mt-2 text-sm font-bold ${invert ? "text-brand-ink" : "text-brand-ink"}`}>by {item.creator}</p>}
      </figcaption>
    </figure>
  );
}

/** Shown while no idea has been approved for the showcase yet: empty pinned frames waiting to be filled. */
export function ShowcaseEmpty({ invert = false }: { invert?: boolean }) {
  const frames = ["Your drawing", "Your model", "Your big idea"];
  return (
    <div>
      <ul className="grid grid-cols-3 gap-4 sm:gap-6">
        {frames.map((label, i) => (
          <li
            key={label}
            className={`relative flex aspect-[3/4] items-end border-2 border-dashed p-3 ${TILT[i]} ${invert ? "border-white/35 text-white" : "border-brand/30 bg-white/70 text-brand"}`}
          >
            <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-16 -translate-x-1/2 rotate-[-3deg] bg-sun/70" />
            <span className="h-display text-base leading-tight sm:text-xl">{label}</span>
          </li>
        ))}
      </ul>
      <p className={`mt-7 max-w-xl text-[16px] leading-relaxed ${invert ? "text-white/80" : "text-brand-ink/80"}`}>
        First ideas get pinned soon. Yours could be one! We only show an idea once a parent or guardian says yes.
      </p>
    </div>
  );
}
