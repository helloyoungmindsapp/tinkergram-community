import { PROGRAMME_CATEGORIES, TECH_TUESDAY, type ProgrammeCategory } from "@/content/programmes";

/** Tech Tuesday: its two formats side by side. The Tinkering Series links to its two categories further down the page. */
export function TechTuesdayMap() {
  const { sessions, tinkering } = TECH_TUESDAY.formats;
  return (
    <>
      <h2 id="formats" className="h-display text-[1.9rem] sm:text-[2.8rem]">
        {TECH_TUESDAY.name}
      </h2>
      <p className="mt-2 text-[16px] font-semibold sm:text-[18px]">{TECH_TUESDAY.line}</p>
      <ul className="mt-6 grid gap-5 sm:mt-8 md:grid-cols-2 md:gap-8">
        <li className="border-[3px] border-ink bg-sky p-5 sm:p-8" data-track-view="tech_session_view" data-session="tech-sessions">
          <h3 className="h-display text-[1.6rem] sm:text-[1.9rem]">{sessions.name}</h3>
          <p className="mt-3 text-[16px] leading-relaxed font-semibold sm:text-[17px]">{sessions.description}</p>
        </li>
        <li className="border-[3px] border-ink bg-mint p-5 sm:p-8">
          <h3 className="h-display text-[1.6rem] sm:text-[1.9rem]">{tinkering.name}</h3>
          <p className="mt-3 text-[16px] leading-relaxed font-semibold sm:text-[17px]">{tinkering.description}</p>
          <ul className="mt-5 border-t-2 border-ink">
            {(Object.keys(PROGRAMME_CATEGORIES) as ProgrammeCategory[]).map((c) => (
              <li key={c} className="border-b-2 border-ink last:border-b-0">
                <a href={`#${c}`} className="group flex items-center justify-between gap-4 py-3">
                  <span>
                    <span className="block text-[18px] font-extrabold group-hover:underline">{PROGRAMME_CATEGORIES[c].name}</span>
                    <span className="block text-[15px] font-semibold">{PROGRAMME_CATEGORIES[c].who}</span>
                  </span>
                  <span aria-hidden className="text-[20px] font-extrabold">
                    ↓
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </li>
      </ul>
    </>
  );
}
