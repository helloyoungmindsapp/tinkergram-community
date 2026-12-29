"use client";

import { EventArtwork } from "@/components/content/Covers";
import { useNow } from "@/components/content/LiveStatus";
import { ArrowRight } from "@/components/ui/glyphs";
import { founderSessions, sessionStatus, type SessionStatus } from "@/content/founder-sessions";

const STATUS: Record<SessionStatus, { label: string; tone: string }> = {
  upcoming: { label: "Coming up", tone: "bg-sky" },
  live: { label: "Happening now", tone: "bg-mint" },
  finished: { label: "Finished", tone: "bg-closed" },
};

/** Founder Friday sessions: the next one first, finished ones last. Registration closes by itself when the session ends. */
export function FounderSessions({ builtAt }: { builtAt: string }) {
  const now = useNow(builtAt);
  const done = (s: (typeof founderSessions)[number]) => sessionStatus(s, now) === "finished";
  const start = (s: (typeof founderSessions)[number]) => Date.parse(s.starts);
  const list = [
    ...founderSessions.filter((s) => !done(s)).sort((a, b) => start(a) - start(b)),
    ...founderSessions.filter(done).sort((a, b) => start(b) - start(a)),
  ];
  return (
    <ul className="grid gap-8">
      {list.map((s) => {
        const status = sessionStatus(s, now);
        const facts = [
          { k: "Date", v: s.dateLabel },
          { k: "Time", v: s.timeLabel },
          { k: "Where", v: s.place },
        ];
        return (
          <li key={s.id} data-session={s.id} className="grid max-w-4xl border-[3px] border-ink bg-white shadow-[6px_6px_0_var(--color-ink)] sm:grid-cols-[auto_minmax(0,1fr)]">
            <div className="bg-dots grid place-items-center border-b-[3px] border-ink bg-paper p-4 sm:border-r-[3px] sm:border-b-0 sm:p-5">
              <div className="w-[190px] outline-2 outline-ink sm:w-[210px] lg:w-[270px]" style={{ aspectRatio: `${s.poster.width} / ${s.poster.height}` }}>
                <EventArtwork artwork={s.poster} sizes="270px" />
              </div>
            </div>
            <div className="flex min-w-0 flex-col p-5 sm:p-7">
              <p>
                <span className={`tag inline-block border-2 border-ink px-2 py-1 text-[12px] ${STATUS[status].tone}`}>{STATUS[status].label}</span>
              </p>
              <h3 className="h-display mt-4 text-[1.9rem] sm:text-[2.4rem]">Meet {s.founder}</h3>
              <p className="mt-2 font-display text-[17px] font-extrabold">
                Founder of <span className="bg-sun px-1.5">{s.venture}</span>
              </p>
              <p className="mt-1.5 text-[15px] font-semibold text-ink/75">{s.about}</p>
              <p className="mt-4 text-[17px] leading-relaxed">{s.description}</p>
              <p className="mt-2 text-[17px] leading-relaxed font-semibold italic">{s.tagline}</p>
              <dl className="mt-5 border-t-2 border-ink">
                {facts.map((f) => (
                  <div key={f.k} className="flex items-baseline justify-between gap-4 border-b-2 border-ink py-2">
                    <dt className="tag shrink-0 text-[12px] text-ink/70">{f.k}</dt>
                    <dd className="text-right font-display text-[16px] leading-tight font-extrabold">{f.v}</dd>
                  </div>
                ))}
              </dl>
              {status === "finished" ? (
                <p className="mt-6 text-[16px] font-semibold">This session has finished.</p>
              ) : (
                <div className="mt-6">
                  <a href={s.formUrl} target="_blank" rel="noopener noreferrer" className="btn-primary w-full justify-center px-5 py-3.5 text-[17px] sm:w-auto sm:px-7">
                    Register to participate
                    <ArrowRight size={19} />
                    <span className="sr-only">(opens a Google Form in a new tab)</span>
                  </a>
                  <p className="mt-4 text-[14px] leading-relaxed font-semibold text-ink/75">{s.note}</p>
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
