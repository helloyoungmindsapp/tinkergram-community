import { Marquee } from "@/components/ui/Marquee";
import { whatIfIdeas, type WhatIfIdea } from "@/content/what-if";
import { withBase } from "@/lib/base-path";

/** Card looks, in turn, so the gallery feels like a pinboard rather than a row of identical cards. */
const LOOKS = [
  { box: "bg-sun border-brand-night -rotate-[1.2deg]", ink: "text-brand-night", sub: "text-brand-night/80", tag: "text-brand-night/70", w: "w-[16rem] sm:w-[18rem]" },
  { box: "bg-white bg-grid border-brand rotate-[0.8deg]", ink: "text-brand", sub: "text-brand-ink/80", tag: "text-brand-muted", w: "w-[17rem] sm:w-[21rem]" },
  { box: "blueprint border-brand-night -rotate-[0.6deg]", ink: "text-white", sub: "text-white/80", tag: "text-sun", w: "w-[16rem] sm:w-[19rem]" },
  { box: "bg-[#F1DEBB] bg-dots border-brand-night rotate-[1deg]", ink: "text-brand-night", sub: "text-brand-night/80", tag: "text-brand-night/65", w: "w-[17rem] sm:w-[20rem]" },
];

function IdeaCard({ idea, index }: { idea: WhatIfIdea; index: number }) {
  const look = LOOKS[index % LOOKS.length];
  const d = idea.drawing;
  return (
    <article className={`flex h-full min-h-[25rem] shrink-0 flex-col overflow-hidden rounded-xl border-2 p-5 shadow-[5px_5px_0_rgba(29,30,74,0.18)] sm:min-h-[26.5rem] sm:p-6 ${look.box} ${d ? "w-[17.5rem] sm:w-[22rem]" : look.w}`}>
      <p className={`tag ${look.tag}`}>
        Idea {String(index + 1).padStart(2, "0")} <span className="opacity-60">—</span> Silly Idea workshop
      </p>
      <h3 className={`h-display mt-2 text-[1.6rem] leading-[1.02] sm:text-[1.85rem] ${look.ink}`}>{idea.title}</h3>

      {d ? (
        <figure className={`mt-3 -rotate-1 overflow-hidden rounded-[3px] border-[5px] border-white shadow-md ${d.dark ? "bg-[#111]" : "bg-white"}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
          <img
            src={withBase(`/what-if/${idea.id}-${d.width}.webp`)}
            alt={d.alt}
            width={d.width}
            height={Math.round(d.width / d.ratio)}
            loading="lazy"
            decoding="async"
            className="block max-h-36 w-full object-contain sm:max-h-40"
          />
        </figure>
      ) : (
        <p aria-hidden className={`mt-3 font-display text-[3rem] leading-none font-bold opacity-15 sm:text-[4.2rem] ${look.ink}`}>
          ?!
        </p>
      )}

      <dl className="mt-auto space-y-2.5 pt-3">
        <div>
          <dt className={`tag ${look.tag}`}>Noticed</dt>
          <dd className={`mt-0.5 text-[15px] leading-snug font-bold ${look.sub}`}>{idea.problem}</dd>
        </div>
        <div>
          <dt className={`tag ${look.tag}`}>What if…</dt>
          <dd className={`mt-0.5 text-[15px] leading-snug font-extrabold ${look.ink}`}>{idea.idea}</dd>
        </div>
      </dl>
    </article>
  );
}

/** Real student ideas from Silly Idea workshops, drifting left to right; swipeable on phones. */
export function WhatIfGallery() {
  return (
    <Marquee label="Ideas from students" speed={22} reverse>
      {whatIfIdeas.map((idea, i) => (
        <li key={idea.id} className="flex py-4">
          <IdeaCard idea={idea} index={i} />
        </li>
      ))}
    </Marquee>
  );
}
