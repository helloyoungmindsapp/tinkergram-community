import type { ReactNode } from "react";
import { SketchArt } from "@/components/content/SketchArt";
import { Check, Search } from "@/components/ui/glyphs";
import { SWIPE_ROW } from "@/components/ui/Kit";

/**
 * Discover → Explore → Experiment → Create → Share, told through one example question: each stage shows
 * the thing you would actually have in your hands at that point (a question, notes, a test log, a sketch,
 * a sent idea). Clearly labelled as an example, not a real student's project.
 */
const STAGES: { verb: string; text: string; artifact: ReactNode }[] = [
  {
    verb: "Discover",
    text: "Spot something odd.",
    artifact: (
      <div className="h-full -rotate-2 rounded-sm bg-sun p-4 shadow-[3px_4px_0_rgb(29_30_74/0.18)]">
        <p className="tag text-brand-night/70">Q.</p>
        <p className="mt-1 font-display text-[1.2rem] leading-snug font-semibold text-brand-night">Why is the bus stop so hot at 3 pm?</p>
      </div>
    ),
  },
  {
    verb: "Explore",
    text: "Ask why. Ask what if.",
    artifact: (
      <div
        className="h-full rounded-sm border border-brand-line bg-white p-4"
        style={{ backgroundImage: "linear-gradient(transparent 27px, rgb(63 64 140 / 0.12) 28px)", backgroundSize: "100% 28px" }}
      >
        <p className="tag flex items-center gap-1.5 text-brand">
          <Search size={14} /> Notes
        </p>
        <ul className="mt-1.5 space-y-[6px] text-[14.5px] leading-[22px] font-semibold text-brand-ink">
          <li>Metal roof, no trees</li>
          <li>Kids wait 20 min</li>
          <li className="text-brand">What if the roof moved?</li>
        </ul>
      </div>
    ),
  },
  {
    verb: "Experiment",
    text: "Test it. Break it. Try again.",
    artifact: (
      <div className="h-full rounded-sm border border-brand-line bg-white p-4">
        <p className="tag text-brand">Test log</p>
        <table className="mt-2 w-full text-[14px] font-semibold text-brand-ink">
          <tbody>
            {[
              ["Card shade", "38°"],
              ["White paint", "34°"],
              ["Leaf roof", "31°"],
            ].map(([what, t], i) => (
              <tr key={what} className="border-t border-dashed border-brand-line">
                <td className="py-1.5">{what}</td>
                <td className="py-1.5 text-right font-mono">{t}</td>
                <td className="w-6 py-1.5 text-right">{i === 2 && <Check size={16} className="ml-auto text-brand" />}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ),
  },
  {
    verb: "Create",
    text: "Draw it, build it, make it real.",
    artifact: (
      <div className="h-full overflow-hidden rounded-sm border border-brand-line bg-white">
        <SketchArt sketch="bus-stop" />
      </div>
    ),
  },
  {
    verb: "Share",
    text: "Send it in. Spark the next idea.",
    artifact: (
      <div className="flex h-full flex-col justify-between rounded-sm bg-brand p-4 text-white">
        <p className="tag text-sun">Idea sent</p>
        <p className="font-display text-[1.15rem] leading-snug font-semibold">Leaf-roof bus stop</p>
        <p className="flex items-center gap-2 text-sm font-bold text-white/80">
          <span className="grid size-6 place-items-center rounded-full bg-sun text-brand-night">
            <Check size={14} />
          </span>
          With the TinkerGram team
        </p>
      </div>
    ),
  },
];

export function Journey() {
  return (
    <div>
      <p className="flex items-center justify-between gap-4">
        <span className="tag inline-flex items-center gap-2 rounded-md border border-dashed border-brand/40 px-2.5 py-1 text-brand-muted">Example: one idea&apos;s journey</span>
        <span aria-hidden className="tag text-brand lg:hidden">Swipe →</span>
      </p>
      <ol className={`${SWIPE_ROW} relative mt-5 lg:mx-0 lg:mt-10 lg:grid lg:grid-cols-5 lg:gap-6 lg:overflow-visible lg:px-0`}>
        <span aria-hidden className="absolute top-8 right-0 left-0 hidden h-0 border-t-2 border-dashed border-brand/30 lg:block" />
        {STAGES.map((s, i) => (
          <li key={s.verb} className="relative w-[74%] shrink-0 snap-start rounded-lg border-2 border-brand bg-white p-4 sm:w-[44%] lg:w-auto lg:border-0 lg:bg-transparent lg:p-0">
            <div className="flex items-center gap-3">
              <span aria-hidden className="relative grid size-10 shrink-0 place-items-center rounded-full border-2 border-brand-night bg-sun font-mono text-sm font-bold text-brand-night">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="h-display text-[1.6rem] leading-none text-brand lg:text-[1.75rem]">{s.verb}</h3>
            </div>
            <div aria-hidden className="mt-4 h-36 lg:h-40">
              {s.artifact}
            </div>
            <p className="mt-4 text-[15.5px] leading-snug font-bold text-brand-ink">{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
