"use client";

import Link from "next/link";
import { useEffect } from "react";
import { EventArtwork } from "@/components/content/Covers";
import { useNow } from "@/components/content/LiveStatus";
import { ShareBar } from "@/components/content/ShareBar";
import { StatusBadge, challengeTone } from "@/components/content/StatusBadge";
import { ActivityForm } from "@/components/forms/ActivityForm";
import { Edge, Sticker } from "@/components/ui/Kit";
import { ArrowLeft, ArrowRight } from "@/components/ui/glyphs";
import { activityDate, activityHref, activityStatus, type Activity } from "@/content/activities";
import { track } from "@/lib/analytics";
import { activityStatusLine } from "./ActivityLists";

/** One activity: the story, the challenge and the form. Before it opens everything can be read; the form comes on the day. */
export function ActivityPage({ activity: a, builtAt }: { activity: Activity; builtAt: string }) {
  const now = useNow(builtAt);
  const s = activityStatus(a, now);
  useEffect(() => {
    // After the page_view, which waits for the page's title.
    if (s !== "upcoming") {
      const t = setTimeout(() => track("activity_view", { activity_id: a.id, activity_category: a.category }), 300);
      return () => clearTimeout(t);
    }
  }, [a, s]);

  const back = (
    <Link href="/whats-happening/" className="-my-2 inline-flex min-h-11 items-center gap-2 font-display text-[15px] font-extrabold underline decoration-[3px] underline-offset-4">
      <ArrowLeft size={16} />
      What&apos;s Happening
    </Link>
  );

  const facts = [
    { label: s === "upcoming" ? "Opens" : "Published", value: activityDate(a.opens) },
    ...(a.closes ? [{ label: "Submission deadline", value: activityDate(a.closes) }] : []),
    ...a.facts,
  ];
  // Under the picture, or under the text when there is no picture.
  const cta = s !== "completed" && (
    <a href="#submit" className="btn-primary mt-6 px-7 py-3.5 text-[18px] uppercase">
      Submit your idea
      <ArrowRight size={19} />
    </a>
  );
  return (
    <article>
      <header className="relative overflow-hidden border-b-[3px] border-ink bg-sky">
        <div className={`container-page grid items-center gap-7 pt-7 pb-12 sm:gap-10 sm:pt-10 sm:pb-16 lg:gap-12 ${a.artwork ? "lg:grid-cols-[1fr_1.15fr]" : ""}`}>
          <div className="min-w-0">
            {back}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Sticker tone="sun" tilt={-2} className="text-[13px] uppercase">
                {a.category} {a.edition}
              </Sticker>
              <StatusBadge tone={challengeTone[s]}>{activityStatusLine(a, now)}</StatusBadge>
            </div>
            <h1 className="h-display mt-5 text-[2.3rem] min-[400px]:text-[2.6rem] sm:text-[3.6rem] lg:text-[3.4rem]">{a.title}</h1>
            <p className="mt-4 text-[18px] leading-relaxed font-semibold sm:text-[20px]">{a.summary}</p>
            {!a.artwork && cta}
          </div>
          {a.artwork && (
            <div className="min-w-0">
              <div className="border-[3px] border-ink bg-white shadow-[6px_6px_0_var(--color-ink)]">
                <div style={{ aspectRatio: `${a.artwork.width} / ${a.artwork.height}` }}>
                  <EventArtwork artwork={a.artwork} eager sizes="(min-width: 1024px) 600px, 100vw" />
                </div>
              </div>
              {cta}
            </div>
          )}
        </div>
        <Edge color="text-white" className="absolute inset-x-0 bottom-0" />
      </header>

      <div className="bg-white">
        <div className="container-page grid gap-9 py-10 sm:py-14 lg:grid-cols-[1fr_17rem] lg:gap-14">
          <div className="min-w-0 max-w-2xl">
            <div className="space-y-4 text-[18px] leading-relaxed sm:text-[19px]">
              {a.story.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <section aria-labelledby="your-challenge" className="mt-9 border-[3px] border-ink bg-sun p-5 shadow-[6px_6px_0_var(--color-ink)] sm:p-7">
              <h2 id="your-challenge" className="h-display text-[1.8rem] sm:text-[2.3rem]">Your challenge</h2>
              {a.challenge.ask && <p className="mt-3 text-[18px] leading-relaxed font-semibold">{a.challenge.ask}</p>}
              {a.challenge.steps && (
                <ol className="mt-4 grid gap-2.5">
                  {a.challenge.steps.map((step, i) => (
                    <li key={step} className="flex items-start gap-3 border-[3px] border-ink bg-white px-3.5 py-2.5 font-display text-[16px] leading-snug font-extrabold sm:text-[17px]">
                      <span aria-hidden>{i + 1}.</span>
                      {step}
                    </li>
                  ))}
                </ol>
              )}
              {a.challenge.prompts && (
                <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {a.challenge.prompts.map((q) => (
                    <li key={q} className="border-[3px] border-ink bg-white px-3.5 py-2.5 font-display text-[16px] leading-snug font-extrabold">
                      {q}
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-4 text-[17px] leading-relaxed">{a.challenge.how}</p>
            </section>
            <p className="h-display mt-9 text-[1.7rem] leading-tight sm:text-[2.2rem]">{a.closing}</p>
            {s !== "completed" && (
              <a href="#submit" className="btn-primary mt-6 px-7 py-3.5 text-[18px]">
                Submit your idea
                <ArrowRight size={19} />
              </a>
            )}
          </div>
          <aside className="space-y-7">
            <dl className="border-[3px] border-ink bg-paper shadow-[5px_5px_0_var(--color-ink)]">
              {facts.map((f) => (
                <div key={f.label} className="flex items-baseline justify-between gap-3 border-b-[3px] border-ink px-4 py-2.5 last:border-b-0 lg:block lg:py-3">
                  <dt className="tag shrink-0 text-brand">{f.label}</dt>
                  <dd className="text-right font-display text-[16px] font-extrabold lg:mt-1 lg:text-left">{f.value}</dd>
                </div>
              ))}
            </dl>
            <div>
              <p className="tag">Share this</p>
              <div className="mt-3">
                <ShareBar path={activityHref(a.slug)} title={a.title} />
              </div>
            </div>
          </aside>
        </div>
      </div>

      <section id="submit" aria-labelledby="submit-title" className="bg-dots scroll-mt-16 border-t-[3px] border-ink bg-paper py-10 sm:py-16">
        <div className="container-page">
          <div className="mx-auto max-w-2xl border-[3px] border-ink bg-white p-4 shadow-[6px_6px_0_var(--color-ink)] min-[400px]:p-5 sm:p-8">
            <ActivityForm activity={a} status={s} />
          </div>
        </div>
      </section>
    </article>
  );
}
