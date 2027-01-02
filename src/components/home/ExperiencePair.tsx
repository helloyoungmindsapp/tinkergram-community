import Link from "next/link";
import { ArrowRight } from "@/components/ui/glyphs";
import { Sticker } from "@/components/ui/Kit";
import { getExperience, type ExperienceSlug } from "@/content/experiences";
import { BuildRoomArt } from "@/components/experiences/ExperienceArt";

const INK = "#111111";

/** Startup IRL: problem → idea → next step, as notes on a dark board, with a peer's question. */
function StartupArt() {
  const notes = [
    { k: "Problem", v: "Long canteen queue", bg: "bg-tomato", tilt: "-rotate-2" },
    { k: "Idea", v: "Pre-order by class", bg: "bg-sun", tilt: "rotate-1" },
    { k: "Next", v: "Ask 10 students", bg: "bg-mint", tilt: "-rotate-1" },
  ];
  return (
    <div aria-hidden className="relative">
      <ol className="grid gap-2.5">
        {notes.map((n, i) => (
          <li key={n.k} className={`flex items-center gap-3 ${i === 1 ? "ml-6" : i === 2 ? "ml-12" : ""}`}>
            <span className={`${n.bg} ${n.tilt} border-[3px] border-white px-2.5 py-1.5 text-ink shadow-[3px_3px_0_#fff]`}>
              <span className="tag block text-[11px]">{n.k}</span>
              <span className="block font-display text-[15px] leading-tight font-extrabold">{n.v}</span>
            </span>
          </li>
        ))}
      </ol>
      {/* Beside the notes where there is room; under them on narrow phones, so nothing overlaps. */}
      <p className="mt-3 ml-auto w-fit rotate-3 border-[3px] min-[480px]:absolute min-[480px]:top-0 min-[480px]:right-0 min-[480px]:mt-0 border-ink bg-white px-3 py-1.5 font-display text-[14px] font-extrabold text-ink">Who is it for?</p>
    </div>
  );
}

function PairCard({ slug }: { slug: ExperienceSlug }) {
  const e = getExperience(slug);
  const p = e.pair!;
  const dark = slug === "startup-irl";
  return (
    <article
      className={`relative flex h-full flex-col border-[3px] border-ink ${dark ? "bg-ink text-white shadow-[6px_6px_0_var(--color-mint)] lg:shadow-[10px_10px_0_var(--color-mint)]" : "bg-sky text-ink shadow-[6px_6px_0_var(--color-ink)] lg:shadow-[10px_10px_0_var(--color-brand)]"}`}
    >
      <div className={`flex items-center justify-between gap-3 border-b-[3px] px-3 py-1.5 ${dark ? "border-white/80 bg-mint text-ink" : "border-ink bg-white"}`}>
        <span className="tag text-[12px]">{dark ? "#startup-irl" : "build-room / open-bench"}</span>
        <span aria-hidden className="flex gap-1">
          <i className="block size-3 border-2 border-ink bg-white" />
          <i className="block size-3 border-2 border-ink bg-white" />
        </span>
      </div>
      <div className={`m-4 border-[3px] p-3.5 sm:m-6 sm:p-4 ${dark ? "border-white/80 bg-[#1f1f1f]" : "bg-grid border-ink bg-white"}`}>{dark ? <StartupArt /> : <BuildRoomArt className="block h-auto w-full" />}</div>
      <div className="flex flex-1 flex-col px-4 pb-5 sm:px-6 sm:pb-6">
        <h3 className="h-display text-[2.1rem] sm:text-[2.5rem]">{e.name}</h3>
        <p className={`mt-2 max-w-md text-[16px] leading-relaxed font-semibold ${dark ? "text-white/90" : "text-ink/85"}`}>{p.description}</p>
        <ul className="mt-4 flex flex-wrap gap-2.5" aria-label="What you do there">
          {p.labels.map((l, i) => (
            <li key={l}>
              <Sticker tone={dark ? (i === 1 ? "sun" : "mint") : i === 1 ? "sun" : "white"} tilt={i % 2 ? 2 : -2} className="text-[14px]">
                {l}
              </Sticker>
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-5">
          <Link href={e.href} className={`${dark ? "btn-primary [--btn-shadow:var(--color-mint)]" : "btn-dark"} px-5 py-3 text-[15px] uppercase`}>
            {p.cta}
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </article>
  );
}

/** The two halves of TinkerGram, equal in size: making things, and building something of your own. */
export function ExperiencePair() {
  return (
    <ul className="mx-auto grid max-w-[32rem] gap-7 lg:max-w-[64rem] lg:grid-cols-2 lg:gap-10">
      <li className="min-w-0 lg:-rotate-[0.6deg]">
        <PairCard slug="build-room" />
      </li>
      <li className="min-w-0 lg:rotate-[0.6deg]">
        <PairCard slug="startup-irl" />
      </li>
    </ul>
  );
}
