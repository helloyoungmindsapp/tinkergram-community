import { withBase } from "@/lib/base-path";

/**
 * The homepage hero picture ("Collaborative Ideas in Motion"): students around one table, noticing a problem,
 * sketching, testing and planning a launch. Shown whole (no cropping) at its own 3:2 ratio, framed in the
 * zine style: black border and a solid indigo offset shadow. Width and height are set so nothing shifts
 * while it loads; it is the first picture on the page, so it is fetched early.
 */
export function HeroImage() {
  return (
    <figure className="m-0 border-[3px] border-ink bg-white shadow-[6px_6px_0_var(--color-brand)] sm:shadow-[10px_10px_0_var(--color-brand)]">
      {/* eslint-disable-next-line @next/next/no-img-element -- static export: WebP files made for these sizes */}
      <img
        src={withBase("/hero/collaborative-ideas-960.webp")}
        srcSet={["640", "960", "1536"].map((w) => `${withBase(`/hero/collaborative-ideas-${w}.webp`)} ${w}w`).join(", ")}
        sizes="(min-width: 1240px) 590px, (min-width: 1024px) 48vw, calc(100vw - 46px)"
        width={1536}
        height={1024}
        alt="Five students around a table working on an idea together: one tests a small model car, others hold notes, sketch on a laptop and point to a plan on a whiteboard, with a light bulb lit above them."
        fetchPriority="high"
        decoding="async"
        className="block aspect-[3/2] h-auto w-full object-contain"
      />
    </figure>
  );
}
