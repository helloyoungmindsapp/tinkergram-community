import Link from "next/link";
import { ChallengeCover } from "@/components/content/Covers";
import { ChallengeStatusPill, WhenStatus } from "@/components/content/LiveStatus";
import { WinnerShowcase } from "@/components/content/WinnerShowcase";
import { ShareBar } from "@/components/content/ShareBar";
import { PopupLink } from "@/components/join/Popups";
import { RegisterButton } from "@/components/membership/RegisterButton";
import { ArrowLeft, ArrowRight, Shield } from "@/components/ui/glyphs";
import { Edge, Sticker, Tag } from "@/components/ui/Kit";
import { challengeHref, entryHref, formatChallengeDate, type Challenge } from "@/content/challenges";
import { COMMUNITY_GUIDELINES } from "@/content/guidelines";

const TASK_TONES = ["bg-tomato", "bg-sky", "bg-mint"];

/**
 * A challenge told as tasks (The 2027 Upgrade): hero with the artwork, the tasks (optional ones marked) on a
 * timeline, the reassurance box, the details (period, prize, deadline), the final submission and the
 * closing line. Short on phones: one column, the details right after the tasks.
 */
export function TimelineChallenge({ challenge: c, builtAt }: { challenge: Challenge; builtAt: string }) {
  const tasks = c.timeline ?? [];
  const programme = c.programme ?? c.eyebrow;
  const prize = c.reward?.headline.replace(/^Win\s+/i, "");
  const opensOn = c.opens ? formatChallengeDate(c.opens, { day: "numeric", month: "long" }) : null;
  const registerLabel = c.registerLabel ?? "Register now";

  /** REGISTER NOW (official form, after the membership check) or the site's own entry popup. */
  const submit = (className: string, label: string) => (
    <>
      <WhenStatus challenge={c} builtAt={builtAt} is={["active"]}>
        {c.externalFormUrl ? (
          <RegisterButton url={c.externalFormUrl} programme={c.title} className={className}>
            {label}
            <ArrowRight size={19} />
          </RegisterButton>
        ) : (
          <PopupLink kind="idea" challenge={c.slug} href={entryHref(c)} className={className}>
            Submit your work
            <ArrowRight size={19} />
          </PopupLink>
        )}
      </WhenStatus>
      <WhenStatus challenge={c} builtAt={builtAt} is={["upcoming"]}>
        <p className="tag inline-flex border-[3px] border-ink bg-white px-4 py-3 text-[15px]">Submissions open {opensOn}</p>
      </WhenStatus>
      <WhenStatus challenge={c} builtAt={builtAt} is={["completed"]}>
        <p className="tag inline-flex border-[3px] border-ink bg-closed px-4 py-3 text-[15px]">Submissions are closed</p>
      </WhenStatus>
    </>
  );

  return (
    <article>
      {/* Hero */}
      <header className="relative overflow-hidden border-b-[3px] border-ink bg-brand text-white">
        <div className="container-page relative grid items-center gap-7 pt-6 pb-12 sm:gap-12 sm:pt-12 sm:pb-20 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-6">
            <Link href="/whats-happening/" className="-my-2 inline-flex min-h-11 items-center gap-2 font-display text-[15px] font-extrabold text-white underline decoration-sun decoration-[3px] underline-offset-4">
              <ArrowLeft size={16} />
              What&apos;s Happening
            </Link>
            <div className="mt-4 flex flex-wrap items-center gap-3 sm:mt-6">
              <ChallengeStatusPill challenge={c} builtAt={builtAt} />
              {programme && (
                <Sticker tone="sun" tilt={-2} className="text-[13px] uppercase">
                  {programme}
                </Sticker>
              )}
            </div>
            <h1 className="h-display mt-4 text-[2.6rem] text-white min-[375px]:text-[2.9rem] sm:mt-5 sm:text-[4.4rem] lg:text-[4.8rem]">{c.title}</h1>
            {c.question && <p className="mt-3 max-w-xl font-display text-[1.3rem] leading-tight font-extrabold text-sun sm:mt-4 sm:text-[1.8rem]">{c.question}</p>}
            {(c.welcome ?? [c.intro]).map((p) => (
              <p key={p} className="mt-3 max-w-xl text-[16px] leading-relaxed font-semibold text-white/90 sm:mt-4 sm:text-[18px]">
                {p}
              </p>
            ))}
            <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              {submit("btn-primary px-7 py-3.5 text-[18px] uppercase [--btn-shadow:#fff]", c.externalFormUrl ? registerLabel : "Submit your work")}
              <a href="#tasks" className="btn-light px-6 py-3.5 text-[17px]">
                See the 3 tasks
              </a>
            </div>
          </div>
          <div className="min-w-0 lg:col-span-6">
            <div className="rotate-[0.8deg] border-[3px] border-ink bg-white shadow-[6px_6px_0_var(--color-ink)] lg:shadow-[10px_10px_0_var(--color-sun)]">
              <div className="flex items-center justify-between border-b-[3px] border-ink bg-sun px-3 py-1.5 text-ink">
                <span className="tag truncate text-[12px]">{c.slug}.challenge</span>
                <span aria-hidden className="flex gap-1">
                  <i className="block size-3 border-2 border-ink bg-white" />
                  <i className="block size-3 border-2 border-ink bg-white" />
                </span>
              </div>
              <div className="aspect-[3/2] overflow-hidden">
                <ChallengeCover challenge={c} eager sizes="(min-width: 1024px) 600px, 100vw" />
              </div>
            </div>
          </div>
        </div>
        <Edge kind="torn" color="text-white" className="absolute inset-x-0 bottom-0" />
      </header>

      {c.winner && (
        <WhenStatus challenge={c} builtAt={builtAt} is={["completed"]}>
          <WinnerShowcase winner={c.winner} />
        </WhenStatus>
      )}

      {/* Tasks on a timeline, then the details */}
      <div className="bg-grid bg-white">
        <div className="container-page grid gap-9 py-10 sm:gap-12 sm:py-20 lg:grid-cols-[1fr_22rem] lg:gap-16">
          <section id="tasks" aria-labelledby="tasks-title" className="min-w-0 scroll-mt-24">
            <Tag index="01">Three tasks</Tag>
            <h2 id="tasks-title" className="h-display mt-4 text-[2.3rem] sm:text-[3rem]">
              Problem. Solution. <span className="hl">Design.</span>
            </h2>
            <ol className="relative mt-7 grid gap-5 before:absolute before:top-2 before:bottom-2 before:left-[1.45rem] before:w-[4px] before:bg-ink sm:before:left-[1.95rem]">
              {tasks.map((t, i) => (
                <li key={t.title} className="relative grid grid-cols-[3rem_1fr] gap-4 sm:grid-cols-[4rem_1fr] sm:gap-6">
                  <span aria-hidden className={`relative z-[1] grid size-12 place-items-center border-[3px] border-ink font-display text-[1.3rem] font-black shadow-[3px_3px_0_var(--color-ink)] sm:size-16 sm:text-[1.7rem] ${TASK_TONES[i % 3]}`}>
                    {i + 1}
                  </span>
                  <div className={`min-w-0 border-[3px] border-ink bg-white p-4 shadow-[5px_5px_0_var(--color-ink)] sm:p-6 ${i % 2 ? "sm:rotate-[0.4deg]" : "sm:-rotate-[0.4deg]"}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="tag text-brand">Task {i + 1}</p>
                      {t.optional && (
                        <p className="tag -rotate-2 border-[3px] border-ink bg-sun px-2.5 py-0.5 text-[14px] shadow-[3px_3px_0_var(--color-ink)]">Optional</p>
                      )}
                    </div>
                    <h3 className="h-display mt-2 text-[1.6rem] sm:text-[2.1rem]">{t.title}</h3>
                    <ul className="mt-2 grid gap-1.5 sm:mt-3 sm:gap-2">
                      {t.text.map((line) => (
                        <li key={line} className="flex gap-2.5 text-[16px] leading-relaxed sm:text-[17px]">
                          <span aria-hidden className="mt-[0.6em] size-2 shrink-0 bg-ink" />
                          {line}
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>

            {c.reassurance && (
              <aside aria-labelledby="reassure" className="mt-8 -rotate-[0.5deg] border-[3px] border-ink bg-mint p-5 shadow-[6px_6px_0_var(--color-ink)] sm:mt-12 sm:p-8">
                <h2 id="reassure" className="h-display text-[1.8rem] uppercase sm:text-[2.2rem]">
                  {c.reassurance.title}
                </h2>
                <p className="mt-2 max-w-2xl text-[16px] leading-relaxed font-semibold sm:mt-3 sm:text-[18px]">{c.reassurance.text}</p>
              </aside>
            )}
          </section>

          <aside aria-labelledby="details" className="order-first lg:order-none lg:sticky lg:top-24 lg:self-start">
            <div className="border-[3px] border-ink bg-white shadow-[6px_6px_0_var(--color-ink)]">
              <div className="flex items-center justify-between gap-3 border-b-[3px] border-ink bg-ink px-5 py-3.5">
                <h2 id="details" className="tag text-sun">
                  Challenge details
                </h2>
                <ChallengeStatusPill challenge={c} builtAt={builtAt} />
              </div>
              <dl className="divide-y-[3px] divide-ink/10 px-5">
                {c.periodLabel && (
                  <div className="py-2.5 sm:py-3.5">
                    <dt className="tag text-brand">Challenge period</dt>
                    <dd className="mt-1 font-display text-[18px] font-extrabold">{c.periodLabel}</dd>
                  </div>
                )}
                {prize && (
                  <div className="py-2.5 sm:py-3.5">
                    <dt className="tag text-brand">Prize</dt>
                    <dd className="mt-1 inline-block -rotate-2 border-[3px] border-ink bg-sun px-3 py-1 font-display text-[2rem] leading-none font-black">{prize}</dd>
                  </div>
                )}
                {c.deadlineLabel && (
                  <div className="py-2.5 sm:py-3.5">
                    <dt className="tag text-brand">Submission deadline</dt>
                    <dd className="mt-1 font-display text-[18px] font-extrabold text-danger">{c.deadlineLabel}</dd>
                  </div>
                )}
              </dl>
            </div>
          </aside>
        </div>
      </div>

      {/* Final submission */}
      <section id="submit" aria-label="Final submission" className="scroll-mt-20 border-t-[3px] border-ink bg-sun">
        <div className="container-page grid gap-8 py-10 sm:py-20 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-16">
          <div>
            <WhenStatus challenge={c} builtAt={builtAt} is={["completed"]}>
              <Tag index="02">Completed</Tag>
              <p className="h-display mt-4 text-[2.4rem] sm:text-[3.2rem]">This challenge has closed</p>
              <p className="mt-4 text-[18px] font-bold">Thank you to every young creator who took part.</p>
              <Link href="/challenges/" className="btn-dark mt-7 px-7 py-3.5 text-[17px]">
                See all challenges
              </Link>
            </WhenStatus>
            <WhenStatus challenge={c} builtAt={builtAt} is={["active", "upcoming"]}>
              <Tag index="02">Final submission</Tag>
              <h2 id="submit-title" className="h-display mt-4 text-[2.4rem] sm:text-[3.2rem]">
                {c.submitTitle ?? (
                  <>
                    Send your tasks <span className="inline-block -rotate-1 bg-ink px-2 text-sun">together.</span>
                  </>
                )}
              </h2>
              <ol className="mt-6 grid gap-3">
                {(c.submitSteps ?? []).map((s, i) => (
                  <li key={s} className="flex items-center gap-4 text-[18px] font-bold">
                    <span aria-hidden className="grid size-10 shrink-0 -rotate-3 place-items-center border-[3px] border-ink bg-white font-display text-[17px] font-black">
                      {i + 1}
                    </span>
                    {s}
                  </li>
                ))}
              </ol>
              <p className="mt-5 text-[16px] font-semibold text-ink/85">For TinkerGram members. Not a member yet? Register for free on the way, then carry straight on to the form.</p>
              <div className="mt-8">{submit("btn-dark px-8 py-4 text-[19px] uppercase", c.externalFormUrl ? registerLabel : "Submit your work")}</div>
            </WhenStatus>
          </div>
          <div className="border-[3px] border-ink bg-white p-5 shadow-[6px_6px_0_var(--color-ink)] sm:p-6">
            <h3 className="tag flex items-center gap-2">
              <Shield size={18} /> Rules
            </h3>
            <ul className="mt-3 grid gap-2">
              {[...(c.rules ?? []), ...COMMUNITY_GUIDELINES].map((r) => (
                <li key={r} className="text-[15px] leading-relaxed">
                  {r}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[15px]">
              Full rules: <Link href="/terms/" className="link">Terms and Conditions</Link>.
            </p>
          </div>
        </div>
      </section>

      {/* Closing */}
      <section aria-label="Closing" className="border-t-[3px] border-ink bg-ink text-white">
        <div className="container-page py-14 text-center sm:py-20">
          {c.closing && <p className="h-display mx-auto max-w-3xl text-[2.2rem] text-sun sm:text-[3.4rem]">{c.closing}</p>}
          {programme && <p className="tag mt-5 text-[14px] text-white/80">{programme}</p>}
          <div className="mx-auto mt-8 max-w-xs">
            <ShareBar path={challengeHref(c.slug)} title={c.title} light />
          </div>
        </div>
      </section>
    </article>
  );
}
