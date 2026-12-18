import Link from "next/link";
import { ArrowRight } from "@/components/ui/glyphs";
import { Sticker } from "@/components/ui/Kit";
import { getExperience, type ExperienceSlug } from "@/content/experiences";

const INK = "#111111";

/** Build Room: a workbench in progress — a sketch pinned up, a cardboard model on version 2, tape and a star for sharing. */
function BuildArt() {
  return (
    <svg viewBox="0 0 360 200" className="block h-auto w-full" aria-hidden xmlns="http://www.w3.org/2000/svg" strokeLinecap="round" strokeLinejoin="round">
      {/* pinned sketch */}
      <g transform="rotate(-5 80 70)">
        <rect x="26" y="18" width="104" height="96" fill={INK} transform="translate(5 5)" />
        <rect x="26" y="18" width="104" height="96" fill="#fff" stroke={INK} strokeWidth="3.5" />
        <path d="M40 42 h76 M40 56 h56" stroke={INK} strokeWidth="2.5" strokeDasharray="2 6" />
        <path d="M48 98 L62 70 L78 88 L92 66 L112 98 Z" fill="none" stroke="#3F408C" strokeWidth="3.5" />
        <circle cx="78" cy="10" r="7" fill="#FF5A36" stroke={INK} strokeWidth="3" />
      </g>
      {/* bench */}
      <rect x="10" y="168" width="340" height="12" fill="#C99A66" stroke={INK} strokeWidth="3.5" />
      {/* cardboard model, version 2 */}
      <rect x="160" y="96" width="120" height="72" fill={INK} transform="translate(6 6)" />
      <rect x="160" y="96" width="120" height="72" fill="#E8C39A" stroke={INK} strokeWidth="3.5" />
      <path d="M160 96 L188 70 H252 L280 96" fill="#fff" stroke={INK} strokeWidth="3.5" />
      <rect x="184" y="116" width="28" height="28" fill="#7CC4FF" stroke={INK} strokeWidth="3" />
      <rect x="230" y="116" width="30" height="52" fill="#FED700" stroke={INK} strokeWidth="3" />
      <g transform="rotate(8 300 74)">
        <rect x="282" y="62" width="44" height="24" fill="#6EE7B7" stroke={INK} strokeWidth="3" />
        <text x="304" y="80" textAnchor="middle" fill={INK} className="font-display" fontSize="14" fontWeight="900">v2</text>
      </g>
      {/* tape and a share star */}
      <circle cx="120" cy="152" r="14" fill="#FED700" stroke={INK} strokeWidth="3.5" />
      <circle cx="120" cy="152" r="5" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <path d="M326 118 l5 -14 l5 14 l14 5 l-14 5 l-5 14 l-5 -14 l-14 -5 Z" fill="#fff" stroke={INK} strokeWidth="3" />
    </svg>
  );
}

/** Startup IRL: problem → idea → next step, as notes on a dark board, with a peer's question. */
function StartupArt() {
  const notes = [
    { k: "Problem", v: "Long canteen queue", bg: "bg-tomato", tilt: "-rotate-2" },
    { k: "Idea", v: "Pre-order by class", bg: "bg-sun", tilt: "rotate-1" },
    { k: "Next", v: "Ask 10 students", bg: "bg-mint", tilt: "-rotate-1" },
  ];
  return (
    <div aria-hidden className="relative">
      <ol className="grid gap-3">
        {notes.map((n, i) => (
          <li key={n.k} className={`flex items-center gap-3 ${i === 1 ? "ml-6" : i === 2 ? "ml-12" : ""}`}>
            <span className={`${n.bg} ${n.tilt} border-[3px] border-white px-3 py-2 text-ink shadow-[3px_3px_0_#fff]`}>
              <span className="tag block text-[11px]">{n.k}</span>
              <span className="block font-display text-[16px] leading-tight font-extrabold">{n.v}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="absolute top-0 right-0 rotate-3 border-[3px] border-ink bg-white px-3 py-1.5 font-display text-[14px] font-extrabold text-ink">Who is it for?</p>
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
      <div className={`m-5 border-[3px] p-4 sm:m-7 sm:p-5 ${dark ? "border-white/80 bg-[#1f1f1f]" : "bg-grid border-ink bg-white"}`}>{dark ? <StartupArt /> : <BuildArt />}</div>
      <div className="flex flex-1 flex-col px-5 pb-6 sm:px-7 sm:pb-8">
        <h3 className="h-display text-[2.4rem] sm:text-[3rem]">{e.name}</h3>
        <p className={`mt-3 max-w-md text-[17px] leading-relaxed font-semibold ${dark ? "text-white/90" : "text-ink/85"}`}>{p.description}</p>
        <ul className="mt-5 flex flex-wrap gap-2.5" aria-label="What you do there">
          {p.labels.map((l, i) => (
            <li key={l}>
              <Sticker tone={dark ? (i === 1 ? "sun" : "mint") : i === 1 ? "sun" : "white"} tilt={i % 2 ? 2 : -2} className="text-[15px]">
                {l}
              </Sticker>
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-7">
          <Link href={e.href} className={`${dark ? "btn-primary [--btn-shadow:var(--color-mint)]" : "btn-dark"} px-6 py-3.5 text-[16px] uppercase`}>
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
    <ul className="grid gap-8 lg:grid-cols-2 lg:gap-10">
      <li className="min-w-0 lg:-rotate-[0.6deg]">
        <PairCard slug="build-room" />
      </li>
      <li className="min-w-0 lg:rotate-[0.6deg]">
        <PairCard slug="startup-irl" />
      </li>
    </ul>
  );
}
