import Link from "next/link";
import { ArrowRight } from "@/components/ui/glyphs";
import { Marquee } from "@/components/ui/Marquee";
import { experiences, type Experience, type ExperienceSlug } from "@/content/experiences";
import { ExperienceArt } from "./ExperienceArt";
import { SURFACE } from "./surfaces";

/** Each card has its own width and composition, so the strip never reads as four identical service cards. */
const SHAPE: Record<ExperienceSlug, { width: string; layout: "stack" | "side"; tilt: string }> = {
  "tinkering-series": { width: "w-[17.5rem] sm:w-[23rem]", layout: "stack", tilt: "sm:-rotate-1" },
  "weekly-challenges": { width: "w-[15.5rem] sm:w-[18rem]", layout: "stack", tilt: "sm:rotate-1" },
  workshops: { width: "w-[18.5rem] sm:w-[27rem]", layout: "stack", tilt: "" },
  "startup-irl": { width: "w-[19rem] sm:w-[32rem]", layout: "side", tilt: "sm:-rotate-[0.6deg]" },
};

/** Pixels per second. Slow on purpose. */
const SPEED = 26;

function Card({ e, index, note }: { e: Experience; index: number; note?: string }) {
  const s = SURFACE[e.slug];
  const shape = SHAPE[e.slug];
  const side = shape.layout === "side";
  return (
    <Link
      href={e.href}
      draggable={false}
      className={`group relative flex h-[23rem] shrink-0 overflow-hidden rounded-2xl border-2 transition-[transform,box-shadow] duration-300 hover:rotate-0 hover:shadow-[6px_6px_0_var(--color-sun)] focus-visible:rotate-0 focus-visible:shadow-[6px_6px_0_var(--color-sun)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-sun sm:h-[25rem] ${s.box} ${shape.width} ${shape.tilt} ${side ? "flex-col sm:flex-row-reverse sm:items-center" : "flex-col"}`}
    >
      <div className={`flex items-center justify-center px-4 pt-5 ${side ? "flex-1 sm:w-[55%] sm:flex-none sm:p-4" : "flex-1"}`}>
        <ExperienceArt slug={e.slug} className="h-auto max-h-full w-full max-w-[22rem] transition-transform duration-500 group-hover:scale-[1.04]" />
      </div>
      <div className={`p-5 pt-2 sm:p-6 sm:pt-3 ${side ? "sm:flex-1 sm:pr-0" : ""}`}>
        <p className={`tag ${s.tag}`}>
          0{index + 1} <span className="opacity-60">—</span> {note ?? e.short}
        </p>
        <h3 className={`h-display mt-1.5 text-[1.7rem] leading-[1.02] sm:text-[2rem] ${s.ink}`}>{e.name}</h3>
        <p className={`mt-1.5 text-[15.5px] leading-snug font-bold ${s.sub}`}>{e.line}</p>
        <span aria-hidden className="mt-4 inline-grid size-10 place-items-center rounded-full border-2 border-brand-night bg-sun text-brand-night transition-transform group-hover:translate-x-1">
          <ArrowRight size={18} />
        </span>
      </div>
    </Link>
  );
}

/** The four experiences as a slowly moving, swipeable strip (right to left). See Marquee for the behaviour. */
export function ExperienceShowcase({ notes = {} }: { notes?: Partial<Record<ExperienceSlug, string>> }) {
  return (
    <Marquee label="Four ways to take part" speed={SPEED}>
      {experiences.map((e, i) => (
        <li key={e.slug} className="py-3">
          <Card e={e} index={i} note={notes[e.slug]} />
        </li>
      ))}
    </Marquee>
  );
}
