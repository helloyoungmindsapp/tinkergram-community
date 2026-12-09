import { ConfigurableLink } from "@/components/ui/ConfigurableLink";
import type { Challenge } from "@/config/site";
import { Christmas2050Cover, Upgrade2027Cover } from "./ChallengeCovers";

const covers = {
  "christmas-2050": Christmas2050Cover,
  "upgrade-2027": Upgrade2027Cover,
} as const;

/** Each challenge has its own accent: indigo night scene, or a bright yellow blueprint. */
const accents = {
  indigo: { badge: "bg-sun text-brand-night", dot: "bg-brand", step: "bg-brand text-white", cta: "btn-indigo" },
  sun: { badge: "bg-brand text-white", dot: "bg-sun-dark", step: "bg-sun text-brand-night", cta: "btn-primary" },
} as const;

export function ChallengeCard({ challenge, index }: { challenge: Challenge; index: number }) {
  const Cover = covers[challenge.cover];
  const a = accents[challenge.accent];
  const number = String(index + 1).padStart(2, "0");
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[1.75rem] bg-white ring-1 ring-brand-line transition duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_28px_50px_-30px_rgba(36,37,90,0.55)] hover:ring-brand/25">
      <div className="relative aspect-[16/10] overflow-hidden">
        <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]">
          <Cover />
        </div>
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 sm:p-5">
          <span className="rounded-full bg-white/95 px-3 py-1 text-[13px] font-extrabold tracking-[0.06em] text-brand uppercase shadow-sm">
            Challenge {number}
          </span>
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-extrabold shadow-sm ${a.badge}`}>
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />
            Open this week
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <p className="flex items-center gap-2 text-[13px] font-extrabold tracking-[0.12em] text-brand-muted uppercase">
          <span aria-hidden className={`h-2 w-2 rounded-full ${a.dot}`} />
          {challenge.theme}
        </p>
        <h3 className="mt-3 font-display text-[1.9rem] leading-tight font-extrabold tracking-[-0.005em] text-brand sm:text-[2.15rem]">
          {challenge.title}
        </h3>
        <p className="mt-3 flex-1 text-[16.5px] leading-relaxed text-brand-ink/85">{challenge.intro}</p>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-x-4 gap-y-5 border-t border-dashed border-brand-line pt-6">
          <ol aria-label="How it works" className="flex items-center gap-2 text-sm font-bold text-brand-ink">
            {challenge.steps.map((s, i) => (
              <li key={s} className="flex items-center gap-2">
                <span aria-hidden className={`grid h-6 w-6 place-items-center rounded-full text-xs font-black ${a.step}`}>
                  {i + 1}
                </span>
                {s}
                {i < challenge.steps.length - 1 && (
                  <span aria-hidden className="ml-0.5 text-brand-line">
                    —
                  </span>
                )}
              </li>
            ))}
          </ol>
          <ConfigurableLink href={challenge.url} className={`${a.cta} shrink-0 whitespace-nowrap`} comingSoonText="This challenge opens soon — check back shortly!">
            Explore Challenge
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </ConfigurableLink>
        </div>
      </div>
    </article>
  );
}
