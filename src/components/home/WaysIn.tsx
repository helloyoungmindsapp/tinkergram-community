import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "@/components/ui/glyphs";
import { Sticker } from "@/components/ui/Kit";
import { challenges } from "@/content/challenges";
import { getExperience, type ExperienceSlug } from "@/content/experiences";
import { OpenCount } from "@/components/content/EventCards";

const INK = "#111111";

function Go({ slug, label, light = false }: { slug: ExperienceSlug; label: string; light?: boolean }) {
  const e = getExperience(slug);
  return (
    <Link
      href={e.href}
      className={`group mt-2 inline-flex min-h-12 sm:mt-5 items-center gap-2 font-display text-[17px] font-extrabold underline decoration-[4px] underline-offset-[6px] [font-stretch:108%] ${light ? "text-white decoration-mint" : "text-ink decoration-ink"}`}
    >
      {label}
      <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

function Title({ slug, n, light = false, children }: { slug: ExperienceSlug; n: string; light?: boolean; children?: ReactNode }) {
  const e = getExperience(slug);
  return (
    <>
      <p className={`tag ${light ? "text-mint" : "text-brand"}`}>{n}</p>
      <h3 className={`h-display mt-1 text-[1.75rem] sm:text-[2.4rem] ${light ? "text-white" : "text-ink"}`}>{e.name}</h3>
      <p className={`mt-1.5 text-[16px] leading-relaxed font-semibold sm:mt-2 sm:text-[17px] ${light ? "text-white/90" : "text-ink/85"}`}>{e.waysLine ?? e.line}</p>
      {children}
    </>
  );
}

/** Tinkering: a sky-blue window with a cardboard car wired to a battery and a bulb. */
function TinkeringArt() {
  return (
    <svg viewBox="0 -14 360 184" className="block h-auto w-full" aria-hidden xmlns="http://www.w3.org/2000/svg" strokeLinecap="round" strokeLinejoin="round">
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

/**
 * The four experiences as four different objects on a collage, not four matching cards. On phones the
 * drawings are left out, so each way in is a short card: number, name, one line and its link.
 */
export function WaysIn({ builtAt }: { builtAt: string }) {
  return (
    <ul className="grid gap-5 sm:gap-10 lg:grid-cols-12 lg:items-start lg:gap-x-10 lg:gap-y-14">
      {/* 1 · Tinkering Series: a window */}
      <li className="min-w-0 -rotate-[0.5deg] sm:-rotate-1 lg:col-span-7 lg:rotate-[-1.2deg]">
        <div className="border-[3px] border-ink bg-white shadow-[4px_4px_0_var(--color-ink)] sm:shadow-[6px_6px_0_var(--color-ink)]">
          <div className="flex items-center justify-between border-b-[3px] border-ink bg-sky px-3 py-1.5">
            <span className="tag truncate text-[12px]">tinkering-series / build-01</span>
            <span aria-hidden className="flex gap-1">
              <i className="block size-3 border-2 border-ink bg-white" />
              <i className="block size-3 border-2 border-ink bg-white" />
            </span>
          </div>
          <div className="grid gap-6 p-5 sm:grid-cols-[1.1fr_1fr] sm:items-center sm:p-7">
            <div className="bg-grid hidden border-[3px] border-ink bg-sky/30 p-3 sm:block">
              <TinkeringArt />
            </div>
            <div>
              <Title slug="tinkering-series" n="01" />
              <Go slug="tinkering-series" label="Explore Tinkering" />
            </div>
          </div>
        </div>
      </li>

      {/* 2 · Weekly Challenges: a poster */}
      <li className="min-w-0 rotate-[0.5deg] sm:rotate-1 lg:col-span-5 lg:mt-12 lg:rotate-[1.6deg]">
        <div className="relative border-[3px] border-ink bg-sun p-5 shadow-[4px_4px_0_var(--color-ink)] sm:shadow-[6px_6px_0_var(--color-ink)] sm:p-8">
          <span aria-hidden className="absolute top-3 left-3 hidden size-4 rounded-full sm:block border-[3px] border-ink bg-tomato" />
          <span aria-hidden className="absolute top-3 right-3 hidden size-4 rounded-full sm:block border-[3px] border-ink bg-tomato" />
          <p className="tag hidden text-center sm:block">Now on the wall</p>
          <p aria-hidden className="h-display mt-3 hidden border-y-[3px] border-ink py-3 text-center text-[1.8rem] leading-[0.9] sm:block sm:text-[3.2rem] lg:text-[2.5rem] xl:text-[3.2rem]">
            THIS WEEK&apos;S
            <br />
            CHALLENGE
          </p>
          <div className="float-right ml-3 flex justify-center sm:float-none sm:mt-5 sm:ml-0">
            <Sticker tone="mint" tilt={-4} className="text-[15px] sm:text-[17px]">
              <OpenCount challenges={challenges} builtAt={builtAt} />
            </Sticker>
          </div>
          <div className="sm:mt-6">
            <Title slug="weekly-challenges" n="02" />
            <Go slug="weekly-challenges" label="See the challenges" />
          </div>
        </div>
      </li>

      {/* 3 · Silly Idea → Startup: sticky notes becoming a plan */}
      <li className="min-w-0 -rotate-[0.5deg] sm:-rotate-1 lg:col-span-5 lg:rotate-[-1deg]">
        <div className="border-[3px] border-ink bg-white p-5 shadow-[4px_4px_0_var(--color-ink)] sm:shadow-[6px_6px_0_var(--color-ink)] sm:p-8">
          <div aria-hidden className="relative mx-auto hidden h-52 max-w-[19rem] grid-cols-2 gap-3 sm:grid">
            <div className="flex rotate-[-6deg] items-center justify-center border-[3px] border-ink bg-tomato p-3 text-center font-display text-[17px] leading-tight font-black shadow-[3px_3px_0_var(--color-ink)]">
              lemonade that never spills?!
            </div>
            <div className="mt-8 rotate-[5deg] border-[3px] border-ink bg-sun p-3 font-display text-[14px] leading-snug font-extrabold shadow-[3px_3px_0_var(--color-ink)]">
              <span className="block border-b-2 border-ink pb-1 text-[15px] font-black">THE PLAN</span>
              <span className="mt-1 block">1 · Make a cup</span>
              <span className="block">2 · Price it</span>
              <span className="block">3 · Open a stand</span>
            </div>
            <svg viewBox="0 0 80 40" className="absolute top-[40%] left-[42%] w-14" aria-hidden>
              <path d="M4 30 C24 6 50 6 70 18" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
              <path d="M58 8 L72 19 L56 26" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="sm:mt-6">
            <Title slug="workshops" n="03" />
            <Go slug="workshops" label="See the workshops" />
          </div>
        </div>
      </li>

      {/* 4 · Startup IRL: a black chat panel */}
      <li className="min-w-0 rotate-[0.5deg] sm:rotate-1 lg:col-span-7 lg:mt-10 lg:rotate-[0.8deg]">
        <div className="border-[3px] border-ink bg-ink p-5 shadow-[4px_4px_0_var(--color-mint)] sm:shadow-[6px_6px_0_var(--color-mint)] sm:p-8">
          <div className="grid gap-7 sm:grid-cols-[1fr_1.05fr] sm:items-center">
            <div aria-hidden className="hidden space-y-3 sm:block">
              <p className="tag text-mint">#startup-irl · meetup</p>
              <p className="mr-8 border-[3px] border-white bg-mint px-3.5 py-2.5 text-[16px] font-bold text-ink">Here&apos;s what I&apos;m building…</p>
              <p className="ml-10 border-[3px] border-white bg-white px-3.5 py-2.5 text-[16px] font-bold text-ink">Who is it for?</p>
              <p className="mr-4 border-[3px] border-white bg-mint px-3.5 py-2.5 text-[16px] font-bold text-ink">Let&apos;s test it with 5 people this week.</p>
            </div>
            <div>
              <Title slug="startup-irl" n="04" light />
              <Go slug="startup-irl" label="Meet Startup IRL" light />
            </div>
          </div>
        </div>
      </li>
    </ul>
  );
}
