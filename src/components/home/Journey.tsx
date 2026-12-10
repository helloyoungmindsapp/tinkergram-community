import type { ReactNode } from "react";
import { SketchArt } from "@/components/content/SketchArt";
import { Check, Search } from "@/components/ui/glyphs";

/**
 * Discover → Explore → Experiment → Create → Share, told through one example question: each stage shows
 * the thing you would actually have in your hands at that point (a question, notes, a test log, a sketch,
 * a sent idea). Clearly labelled as an example, not a real student's project.
 */
const STAGES: { verb: string; text: string; artifact: ReactNode }[] = [
  {
    verb: "Discover",
    text: "Notice something odd, or pick a challenge that makes you curious.",
    artifact: (
      <div className="h-full -rotate-2 rounded-sm bg-sun p-4 shadow-[3px_4px_0_rgb(29_30_74/0.18)]">
        <p className="tag text-brand-night/70">Q.</p>
        <p className="mt-1 font-display text-[1.2rem] leading-snug font-semibold text-brand-night">Why is the bus stop so hot at 3 pm?</p>
      </div>
    ),
  },
  {
    verb: "Explore",
    text: "Look closely. Ask who it affects, why it happens, and what if.",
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
    text: "Try a few things. Test them, break them, try again.",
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
    text: "Draw it, build it, design it or animate it, your way.",
    artifact: (
      <div className="h-full overflow-hidden rounded-sm border border-brand-line bg-white">
        <SketchArt sketch="bus-stop" />
      </div>
    ),
  },
  {
    verb: "Share",
    text: "Send it to TinkerGram. Your idea sparks the next one.",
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
      <p className="tag inline-flex items-center gap-2 rounded-md border border-dashed border-brand/40 px-2.5 py-1 text-brand-muted">Example: one question&apos;s journey</p>
      <ol className="relative mt-10 grid gap-12 lg:grid-cols-5 lg:gap-6">
        <span aria-hidden className="absolute top-0 bottom-0 left-5 w-0 border-l-2 border-dashed border-brand/30 lg:top-5 lg:right-0 lg:bottom-auto lg:left-0 lg:h-0 lg:w-auto lg:border-t-2 lg:border-l-0" />
        {STAGES.map((s, i) => (
          <li key={s.verb} className="relative pl-16 lg:pl-0">
            <span
              aria-hidden
              className="absolute top-0 left-0 grid size-10 place-items-center rounded-full border-2 border-brand-night bg-sun font-mono text-sm font-bold text-brand-night lg:static"
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="h-display text-[1.85rem] leading-none text-brand lg:mt-6">{s.verb}</h3>
            <p className="mt-3 min-h-[3.25rem] text-[15.5px] leading-relaxed text-brand-ink/80">{s.text}</p>
            <div aria-hidden className="mt-5 h-40 max-w-[17rem]">
              {s.artifact}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
