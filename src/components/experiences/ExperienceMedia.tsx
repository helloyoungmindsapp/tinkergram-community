import { withBase } from "@/lib/base-path";
import type { ExperienceMedia as Media } from "@/content/experiences";

/**
 * Real photos and short clips from an experience. Renders nothing until media is added in
 * src/content/experiences.ts, so no placeholder or stock imagery ever appears. Videos are muted, inline and
 * start only when tapped (no autoplay, so phones on data aren't hit).
 */
export function ExperienceMedia({ media }: { media: Media[] }) {
  if (!media.length) return null;
  return (
    <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 py-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
      {media.map((m) => (
        <li key={m.src} className="w-[78%] shrink-0 snap-start sm:w-auto">
          <figure className="overflow-hidden rounded-lg border-2 border-brand bg-white">
            {m.kind === "photo" ? (
              // eslint-disable-next-line @next/next/no-img-element -- static export: images are served as-is
              <img src={withBase(m.src)} alt={m.alt} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover" />
            ) : (
              <video src={withBase(m.src)} poster={withBase(m.poster)} aria-label={m.alt} controls muted playsInline preload="none" className="aspect-[4/3] w-full bg-brand-night object-cover" />
            )}
            {m.caption && <figcaption className="px-3 py-2.5 text-sm font-bold text-brand-ink">{m.caption}</figcaption>}
          </figure>
        </li>
      ))}
    </ul>
  );
}
