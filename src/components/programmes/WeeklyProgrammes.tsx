"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { EventArtwork } from "@/components/content/Covers";
import { useNow } from "@/components/content/LiveStatus";
import { ExperienceArt } from "@/components/experiences/ExperienceArt";
import { ArrowRight } from "@/components/ui/glyphs";
import { activities, activityHref, activityStatus, WHAT_IF_PICTURE, type Activity } from "@/content/activities";
import type { ChallengeStatus } from "@/content/challenges";
import { WEEKLY_PROGRAMMES, type WeeklyProgrammeId } from "@/content/weekly-programmes";

const INK = "#111111";

/** Tech Tuesday: a cardboard car wired to a battery and a bulb. */
function TechTuesdayArt() {
  return (
    <svg viewBox="0 -14 360 184" className="h-full w-full" aria-hidden xmlns="http://www.w3.org/2000/svg" strokeLinecap="round" strokeLinejoin="round">
      <path d="M0 150 H360" stroke={INK} strokeWidth="3" strokeDasharray="4 10" />
      {/* cardboard car */}
      <rect x="64" y="78" width="150" height="50" fill={INK} transform="translate(6 6)" />
      <rect x="64" y="78" width="150" height="50" fill="#E8C39A" stroke={INK} strokeWidth="4" />
      <path d="M96 78 L114 52 H172 L190 78" fill="#fff" stroke={INK} strokeWidth="4" />
      <path d="M143 52 V78" stroke={INK} strokeWidth="3" />
      <circle cx="98" cy="134" r="16" fill="#FF5A36" stroke={INK} strokeWidth="4" />
      <circle cx="182" cy="134" r="16" fill="#FF5A36" stroke={INK} strokeWidth="4" />
      <circle cx="98" cy="134" r="5" fill={INK} />
      <circle cx="182" cy="134" r="5" fill={INK} />
      {/* battery */}
      <rect x="236" y="96" width="56" height="30" fill="#FED700" stroke={INK} strokeWidth="4" />
      <rect x="292" y="104" width="8" height="14" fill={INK} />
      <text x="256" y="117" fill={INK} fontSize="16" fontWeight="900" className="font-display">+ −</text>
      {/* wires and bulb */}
      <path d="M214 96 C230 70 250 60 262 40" stroke="#FF5A36" strokeWidth="4" fill="none" />
      <path d="M264 96 C276 70 282 56 280 40" stroke={INK} strokeWidth="4" fill="none" />
      <path d="M258 40 C246 40 240 26 248 16 C256 4 284 4 290 18 C296 30 288 40 284 40 Z" fill="#fff" stroke={INK} strokeWidth="4" />
      <path d="M232 14 l-10 -6 M306 14 l10 -6 M270 -2 v-6" stroke={INK} strokeWidth="3" />
      <path d="M30 60 l6 -16 l6 16 l16 6 l-16 6 l-6 16 l-6 -16 l-16 -6 Z" fill="#fff" stroke={INK} strokeWidth="3" />
    </svg>
  );
}

const LOOK: Record<WeeklyProgrammeId, { strip: string; panel: string; art: ReactNode }> = {
  "tech-tuesday": { strip: "bg-sky", panel: "bg-grid bg-sky/30", art: <TechTuesdayArt /> },
  "what-if-wednesday": { strip: "bg-sun", panel: "bg-sky", art: null },
  "founder-friday": { strip: "bg-mint", panel: "bg-ink", art: <ExperienceArt slug="startup-irl" className="h-full w-full" /> },
};

/** The What If Wednesday activity to show now: the open one, else the next one, else the latest finished one. */
function currentActivity(now: Date): Activity | undefined {
  const at = (st: ChallengeStatus) => activities.filter((a) => activityStatus(a, now) === st).sort((a, b) => Date.parse(a.opens) - Date.parse(b.opens));
  return at("active").at(-1) ?? at("upcoming")[0] ?? at("completed").at(-1);
}

/** The three weekly programmes as three equal cards: side by side on desktops, picture beside text on tablets, stacked on phones. */
export function WeeklyProgrammes({ builtAt }: { builtAt: string }) {
  const activity = currentActivity(useNow(builtAt));
  return (
    <ul className="grid gap-6 lg:grid-cols-3 lg:gap-8">
      {WEEKLY_PROGRAMMES.map((p, i) => {
        const look = LOOK[p.id];
        return (
          <li key={p.id} data-programme={p.id} className="flex min-w-0 flex-col border-[3px] border-ink bg-white shadow-[5px_5px_0_var(--color-ink)]">
            <p className={`tag flex items-center gap-3 border-b-[3px] border-ink px-4 py-2 text-[12px] ${look.strip}`}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              <span className="truncate">{p.category}</span>
            </p>
            <div className="flex flex-1 flex-col sm:flex-row lg:flex-col">
              <div data-art className={`relative h-[150px] border-b-[3px] border-ink sm:h-auto sm:w-[38%] sm:shrink-0 sm:border-r-[3px] sm:border-b-0 lg:h-[190px] lg:w-full lg:border-r-0 lg:border-b-[3px] ${look.panel}`}>
                {/* Fills the panel at any size; the drawing keeps its shape inside it. */}
                {p.id === "what-if-wednesday" ? (
                  // The activity's own cover, or the programme's picture. Shown whole.
                  <div className="absolute inset-0">
                    <EventArtwork artwork={{ ...(activity?.artwork ?? WHAT_IF_PICTURE), alt: "" }} sizes="(min-width: 640px) 380px, 100vw" />
                  </div>
                ) : (
                  <div className="absolute inset-3">{look.art}</div>
                )}
              </div>
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h3 className="h-display text-[1.6rem] sm:text-[1.8rem] lg:text-[1.65rem] xl:text-[1.8rem]">{p.name}</h3>
                <p className="mt-2 text-[16px] leading-relaxed font-semibold text-ink/85">{p.description}</p>
                <p className="tag mt-4 text-[12px] text-brand">Includes</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[15px] font-semibold marker:text-ink">
                  {p.includes.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                <div className="mt-auto pt-5">
                  <Link href={p.href ?? (activity ? activityHref(activity.slug) : "#ways-title")} className="btn-primary w-full justify-center px-3 py-3 text-[15px] min-[375px]:text-[16px]">
                    {p.cta}
                    <ArrowRight size={18} />
                  </Link>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
