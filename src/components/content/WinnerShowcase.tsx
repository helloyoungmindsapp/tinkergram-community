import type { Challenge } from "@/content/challenges";
import { withBase } from "@/lib/base-path";

type Picture = { src: string; width: number; height: number; alt: string };

function Framed({ picture: p, title }: { picture: Picture; title: string }) {
  return (
    <figure className="mx-auto w-full max-w-md border-[3px] border-ink bg-white shadow-[6px_6px_0_var(--color-sun)]">
      <figcaption className="tag border-b-[3px] border-ink bg-sun px-3 py-2 text-[13px] text-ink">{title}</figcaption>
      {/* Shown whole at its own proportions, never cropped. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={withBase(p.src)} width={p.width} height={p.height} alt={p.alt} loading="lazy" decoding="async" className="mx-auto block h-auto max-h-[34rem] w-full object-contain" />
    </figure>
  );
}

/**
 * The winner of a completed challenge: name, message, and the winning creation, idea and announcement poster.
 * Everything comes from `winner` in src/content/challenges.ts and each part is optional. Without a `name`
 * (no guardian permission yet) the winner is called "A TinkerGram young creator". See docs/ADD-A-CHALLENGE.md.
 */
export function WinnerShowcase({ winner: w }: { winner: NonNullable<Challenge["winner"]> }) {
  const pictures = [w.poster && { p: w.poster, t: "Winner announcement" }, w.creation && { p: w.creation, t: w.creation.title }].filter(Boolean) as { p: Picture; t: string }[];
  const idea = w.idea && (
    <div className="border-[3px] border-ink bg-white text-ink shadow-[6px_6px_0_var(--color-sun)]">
      <div className="border-b-[3px] border-ink bg-sun px-4 py-3 sm:px-6 sm:py-4">
        <p className="tag text-[12px]">Winning idea</p>
        <h3 className="h-display mt-1 text-[1.6rem] sm:text-[2.1rem]">{w.idea.title}</h3>
      </div>
      <dl className="grid gap-4 p-4 text-[16px] leading-relaxed sm:p-6 sm:text-[17px]">
        <div>
          <dt className="tag text-brand">Problem identified</dt>
          <dd className="mt-1 font-bold">{w.idea.problem}</dd>
        </div>
        <div>
          <dt className="tag text-brand">The idea</dt>
          {w.idea.text.map((t) => (
            <dd key={t} className="mt-1">
              {t}
            </dd>
          ))}
        </div>
      </dl>
    </div>
  );
  return (
    <section aria-labelledby="winner" className="scroll-mt-20 border-y-[3px] border-ink bg-brand text-white" data-winner>
      <div className={`container-page grid items-center gap-7 py-10 sm:gap-10 sm:py-16 lg:gap-12 ${pictures.length > 1 ? "lg:grid-cols-[1fr_1.7fr]" : "lg:grid-cols-2"}`}>
        <div className="min-w-0">
          <h2 id="winner" className="font-display text-[1.25rem] font-black uppercase [font-stretch:115%] sm:text-[1.7rem]">
            {w.heading ?? "And the winner is..."}
          </h2>
          <p className="mt-3">
            <span className="h-display inline box-decoration-clone border-[3px] border-ink bg-sun px-2.5 py-1 text-[1.6rem] min-[375px]:text-[1.9rem] leading-[1.45] text-ink uppercase sm:text-[3rem]">{w.name ?? "A TinkerGram young creator"}</span>
          </p>
          {w.message.map((m, i) => (
            <p key={m} className={`mt-4 max-w-xl leading-snug ${i ? "text-[17px] font-semibold text-white/90" : "font-display text-[1.25rem] font-extrabold sm:text-[1.5rem]"}`}>
              {m}
            </p>
          ))}
          {/* With a poster, the idea sits beside it, under the name. */}
          {idea && pictures.length > 0 && <div className="mt-7">{idea}</div>}
        </div>
        {pictures.length > 0 && (
          <div className={`grid min-w-0 items-center gap-6 ${pictures.length > 1 ? "sm:grid-cols-2" : ""}`}>
            {pictures.map(({ p, t }) => (
              <Framed key={p.src} picture={p} title={t} />
            ))}
          </div>
        )}
        {idea && pictures.length === 0 && <div className="min-w-0">{idea}</div>}
      </div>
    </section>
  );
}
