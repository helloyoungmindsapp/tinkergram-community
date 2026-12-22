import { withBase } from "@/lib/base-path";
import { formatDate } from "@/content/happenings";
import { PROGRAMME_CATEGORIES, type Programme } from "@/content/programmes";

export const PROGRAMME_TONE = {
  "young-makers": { fill: "bg-sun text-ink", text: "text-ink" },
  "tinker-master": { fill: "bg-brand text-white", text: "text-white" },
} as const;

function source(p: NonNullable<Programme["poster"]>) {
  return { src: withBase(p.src), srcSet: p.small ? `${withBase(p.small)} 480w, ${withBase(p.src)} ${p.width}w` : undefined, width: p.width, height: p.height };
}

/** Line drawings for the text tile: an LED on a breadboard, and a database with a search. */
function TileArt({ art }: { art: NonNullable<Programme["art"]> }) {
  return (
    <svg viewBox="0 0 240 200" className="mx-auto my-1 w-full max-w-[17rem]" fill="none" stroke="#111111" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
      {art === "led" ? (
        <>
          <path d="M20 128h200v56H20z" fill="#fff" />
          <path d="M40 146h.1M64 146h.1M88 146h.1M112 146h.1M136 146h.1M160 146h.1M184 146h.1M40 166h.1M64 166h.1M88 166h.1M112 166h.1M136 166h.1M160 166h.1M184 166h.1" strokeWidth="8" />
          <path d="M80 104v42M104 104v42" />
          <path d="M64 100V66a28 28 0 0 1 56 0v34z" fill="#FF5A36" />
          <path d="M92 22V8M48 40 36 30M136 40l12-10" />
          <path d="M160 60h56v44h-56z" fill="#3F408C" />
          <path d="M178 76h.1M198 76h.1M176 90q12 8 24 0" stroke="#FED700" />
          <path d="M188 104v42" />
        </>
      ) : (
        <>
          <path d="M40 46v112c0 14 28 24 62 24s62-10 62-24V46" fill="#fff" />
          <path d="M40 84c0 14 28 24 62 24s62-10 62-24M40 122c0 14 28 24 62 24s62-10 62-24" />
          <ellipse cx="102" cy="46" rx="62" ry="24" fill="#6EE7B7" />
          <circle cx="172" cy="118" r="30" fill="#7CC4FF" />
          <path d="m194 140 26 28" strokeWidth="12" />
        </>
      )}
    </svg>
  );
}

/**
 * One programme from the Tinkering Series archive. Phones: a slim category bar, then a small poster
 * (framed at its own proportions, so no empty bands) beside the title, with the description, facts and a
 * full-size poster under View details. From 640px: a poster card. No registration links:
 * a poster may show an old "Register Now", but it is only a picture here.
 */
export function ProgrammeCard({ p }: { p: Programme }) {
  const cat = PROGRAMME_CATEGORIES[p.category];
  const tone = PROGRAMME_TONE[p.category];
  const label = `${cat.name}${p.session ? ` #${p.session}` : ""}`;
  const done = p.status === "completed";
  return (
    <article className="flex h-full flex-col border-[3px] border-ink bg-white shadow-[4px_4px_0_var(--color-ink)] sm:shadow-[6px_6px_0_var(--color-ink)]" data-programme={p.slug}>
      <div className={`tag flex items-center justify-between gap-2 border-b-[3px] border-ink px-3 py-1.5 text-[11px] leading-none sm:hidden ${tone.fill}`}>
        <span>{label}</span>
        {done && <span className="bg-ink px-1.5 py-1 text-[10px] text-white">Completed</span>}
      </div>
      <div className="grid grid-cols-[minmax(0,36fr)_minmax(0,64fr)] items-start gap-3 p-3 sm:grid-cols-1 sm:gap-0 sm:p-0">
        <div className="border-2 border-ink sm:border-0 sm:border-b-[3px]">
          {p.poster ? (
            // Shown whole at its own proportions, never cropped.
            <div className="bg-paper sm:relative sm:aspect-[4/5]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img {...source(p.poster)} sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 34vw" alt={`Original poster for ${p.title}`} loading="lazy" decoding="async" className="block h-auto w-full object-contain sm:absolute sm:inset-0 sm:h-full" />
            </div>
          ) : (
            <div aria-hidden className={`bg-grid flex aspect-[4/5] flex-col justify-between p-2 sm:p-4 ${tone.fill}`}>
              <span className="tag text-[10px] leading-tight sm:text-[13px]">{cat.name}</span>
              {p.art && <TileArt art={p.art} />}
              <span className="h-display text-[1.2rem] leading-none sm:text-[4.4rem]">{p.tile}</span>
            </div>
          )}
        </div>
        {/* Phones: room at the bottom for "View details", which sits beside the poster. */}
        <div className="min-w-0 pb-10 sm:p-5 sm:pb-0">
          <div className="hidden flex-wrap items-center gap-2 sm:flex">
            <span className={`tag border-2 border-ink px-1.5 py-0.5 text-[12px] ${tone.fill}`}>{label}</span>
            {done && <span className="tag border-2 border-ink bg-ink px-1.5 py-0.5 text-[12px] text-white">Completed</span>}
          </div>
          <h3 className="h-display text-[1.1rem] leading-[1.1] sm:mt-3 sm:text-[1.55rem] sm:leading-[1.08]">{p.title}</h3>
          <p className="mt-1.5 text-[13px] leading-snug font-bold text-ink/85 sm:mt-2 sm:text-[15px]">
            {[p.host && (p.host.name ?? `Hosted by a ${p.host.role}`), p.date && formatDate(p.date)].filter(Boolean).map((t, i) => (
              <span key={String(t)} className="block">
                {i === 0 && p.host?.name && p.host.role ? `${t}, ${p.host.role}` : t}
              </span>
            ))}
          </p>
          <p className="mt-3 hidden text-[15px] leading-relaxed text-ink/85 sm:block">{p.description}</p>
        </div>
      </div>
      <details className="group -mt-[3.25rem] sm:mx-5 sm:mt-auto sm:pt-4 sm:pb-3">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 max-sm:mr-3 max-sm:ml-[calc((100%-2.25rem)*0.36+1.5rem)] font-display text-[14px] sm:text-[15px] font-extrabold [&::-webkit-details-marker]:hidden">
          <span className="underline decoration-sun decoration-[3px] underline-offset-4">
            View details<span className="sr-only"> of {p.title}</span>
          </span>
          <span aria-hidden className="grid size-7 place-items-center border-2 border-ink bg-sun text-[18px] leading-none font-black transition-transform group-open:rotate-45">
            +
          </span>
        </summary>
        <div className="mt-2 border-t-[3px] border-ink p-3 sm:mt-0 sm:border-t-0 sm:p-0 sm:pb-3">
          {p.poster && (
            // Phones: the whole poster at a readable size. Not downloaded until the details are opened.
            // eslint-disable-next-line @next/next/no-img-element
            <img {...source(p.poster)} sizes="90vw" alt="" loading="lazy" decoding="async" className="mb-3 h-auto w-full border-[3px] border-ink sm:hidden" />
          )}
          <p className="text-[15px] leading-relaxed text-ink/85 sm:hidden">{p.description}</p>
          <dl className="mt-3 grid gap-1 text-[15px] sm:mt-1">
            {p.details.map((d) => (
              <div key={d.label} className="flex justify-between gap-4 border-b-2 border-ink/10 py-1 last:border-0">
                <dt className="font-bold">{d.label}</dt>
                <dd className="text-right">{d.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </details>
    </article>
  );
}
