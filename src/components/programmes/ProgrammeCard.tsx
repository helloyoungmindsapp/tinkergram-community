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
 * One session from the Tinkering Series archive, compact: a small poster, the category, its status, title, host and date.
 * View details opens the rest: the whole poster, the description and the facts. Posters always keep their own proportions,
 * centred in a 4:5 frame. No registration links: a poster may show an old "Register Now", but it is only a picture here.
 */
export function ProgrammeCard({ p }: { p: Programme }) {
  const cat = PROGRAMME_CATEGORIES[p.category];
  const tone = PROGRAMME_TONE[p.category];
  const host = p.host && (p.host.name ?? `Hosted by a ${p.host.role}`);
  const facts = [
    p.host?.name && { label: "Presented by", value: [p.host.name, p.host.role].filter(Boolean).join(", ") },
    p.date && { label: "Date", value: formatDate(p.date) },
    p.session && { label: "Session", value: `${cat.badge} #${p.session}` },
    ...p.details,
  ].filter(Boolean) as Programme["details"];
  return (
    <article className="border-[3px] border-ink bg-white shadow-[4px_4px_0_var(--color-ink)]" data-programme={p.slug} data-session={p.category}>
      <div className="grid grid-cols-[5.25rem_minmax(0,1fr)] items-start gap-3 p-3 pb-0 sm:grid-cols-[6rem_minmax(0,1fr)] sm:gap-4">
        <div className="aspect-[4/5] overflow-hidden border-2 border-ink bg-paper">
          {p.poster ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img {...source(p.poster)} sizes="96px" alt="" loading="lazy" decoding="async" className="block h-full w-full object-contain object-center" />
          ) : (
            <div aria-hidden className={`bg-grid flex h-full flex-col justify-between p-1.5 ${tone.fill}`}>
              {p.art && <TileArt art={p.art} />}
              <span className="h-display text-[1rem] leading-none">{p.tile}</span>
            </div>
          )}
        </div>
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-1.5">
            <span className={`tag border-2 border-ink px-1.5 py-0.5 text-[10px] leading-tight sm:text-[11px] ${tone.fill}`}>{cat.badge}</span>
            {p.status === "completed" && <span className="tag border-2 border-ink bg-ink px-1.5 py-0.5 text-[10px] leading-tight sm:text-[11px] text-white">Completed</span>}
          </p>
          <h3 className="h-display mt-2 text-[1.1rem] leading-[1.12] sm:text-[1.2rem]">{p.title}</h3>
          <p className="mt-1.5 text-[14px] leading-snug font-bold text-ink/85">
            {host && <span className="block">{host}</span>}
            {p.date && <span className="block">{formatDate(p.date)}</span>}
          </p>
        </div>
      </div>
      <details className="group">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 px-3 font-display text-[15px] font-extrabold [&::-webkit-details-marker]:hidden">
          <span className="underline decoration-sun decoration-[3px] underline-offset-4">
            View details<span className="sr-only"> of {p.title}</span>
          </span>
          <span aria-hidden className="grid size-7 place-items-center border-2 border-ink bg-sun text-[18px] leading-none font-black transition-transform group-open:rotate-45">
            +
          </span>
        </summary>
        <div className="border-t-[3px] border-ink p-3 sm:p-4">
          {p.poster && (
            // The whole poster. Not downloaded until the details are opened.
            // eslint-disable-next-line @next/next/no-img-element
            <img {...source(p.poster)} sizes="(min-width: 640px) 380px, 90vw" alt={`Original poster for ${p.title}`} loading="lazy" decoding="async" className="mx-auto mb-4 h-auto w-full max-w-[24rem] border-[3px] border-ink" />
          )}
          <p className="text-[15px] leading-relaxed text-ink/85">{p.description}</p>
          <dl className="mt-3 grid gap-1 text-[15px]">
            {facts.map((d) => (
              <div key={d.label} className="flex justify-between gap-4 border-b-2 border-ink/10 py-1.5 last:border-0">
                <dt className="shrink-0 font-bold">{d.label}</dt>
                <dd className="min-w-0 text-right">{d.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </details>
    </article>
  );
}
