import Link from "next/link";
import { HappeningCard } from "@/components/content/HappeningCard";
import { ShareBar } from "@/components/content/ShareBar";
import { PopupLink } from "@/components/join/Popups";
import { InstagramIcon } from "@/components/ui/icons";
import { Ruler, Tag } from "@/components/ui/Kit";
import { ArrowLeft, ArrowRight, Bulb } from "@/components/ui/glyphs";
import { siteConfig } from "@/config/site";
import { experiences, getExperience, type ExperienceSlug } from "@/content/experiences";
import { sortedHappenings } from "@/content/happenings";
import { ExperienceArt } from "./ExperienceArt";
import { SURFACE } from "./ExperienceGrid";
import { ExperienceMedia } from "./ExperienceMedia";

/**
 * One experience's own page: its drawing and one line, three things you do there, what's on (What's
 * Happening items tagged with this experience), real photos and clips once they exist, and how to join in.
 */
export function ExperiencePage({ slug }: { slug: ExperienceSlug }) {
  const e = getExperience(slug);
  const s = SURFACE[slug];
  const dark = s.ink === "text-white";
  const sessions = sortedHappenings().filter((h) => h.experience === slug && h.status !== "past");
  const others = experiences.filter((x) => x.slug !== slug);

  return (
    <article>
      <header className={`relative overflow-hidden border-b-2 border-brand ${s.box}`}>
        <div className="container-page relative grid items-center gap-6 pt-6 pb-12 sm:gap-10 sm:pt-10 sm:pb-16 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <Link href="/" className={`-mt-1 mb-3 inline-flex min-h-11 items-center gap-2 text-sm font-extrabold ${dark ? "text-white/75 hover:text-white" : "text-brand/75 hover:text-brand"}`}>
              <ArrowLeft size={16} />
              All of TinkerGram
            </Link>
            <p className={`tag ${s.tag}`}>A TinkerGram experience</p>
            <h1 className={`h-display mt-3 text-[2.7rem] leading-[0.98] sm:text-6xl lg:text-[4.2rem] ${s.ink}`}>{e.name}</h1>
            <p className={`mt-4 max-w-xl text-xl leading-snug font-bold sm:text-2xl ${s.sub}`}>{e.line}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <PopupLink kind="membership" href="/register/" className="btn-primary px-7 py-3.5 text-base">
                Join TinkerGram free
                <ArrowRight size={18} />
              </PopupLink>
              <a href="#whats-on" className={`${dark ? "btn-light" : "btn-secondary"} px-6 py-3.5 text-base`}>
                What&apos;s on
              </a>
            </div>
          </div>
          <div className="order-first lg:order-none">
            <ExperienceArt slug={slug} className="mx-auto h-auto w-full max-w-[30rem]" />
          </div>
        </div>
        {dark && <Ruler light className="absolute inset-x-0 bottom-0" />}
      </header>

      {/* What you do there: three moments, big and short */}
      <section aria-labelledby="moments" className="bg-white py-12 sm:py-16">
        <div className="container-page">
          <h2 id="moments" className="sr-only">
            What you&apos;ll do
          </h2>
          <ol className="grid gap-3 sm:grid-cols-3 sm:gap-5">
            {e.moments.map((m, i) => (
              <li key={m} className="flex items-center gap-4 rounded-xl border-2 border-brand p-4 sm:flex-col sm:items-start sm:p-6">
                <span className="grid size-12 shrink-0 place-items-center rounded-full border-2 border-brand-night bg-sun font-mono text-base font-bold text-brand-night">{i + 1}</span>
                <span className="h-display text-[1.45rem] leading-tight text-brand sm:text-[1.7rem]">{m}</span>
              </li>
            ))}
          </ol>
          {e.note && <p className="mt-6 max-w-2xl border-l-4 border-sun pl-4 text-lg leading-snug font-bold text-brand-ink">{e.note}</p>}
          {e.media.length > 0 && (
            <div className="mt-10">
              <ExperienceMedia media={e.media} />
            </div>
          )}
        </div>
      </section>

      {/* What's on */}
      <section id="whats-on" aria-labelledby="whats-on-title" className="bg-grid scroll-mt-24 border-y-2 border-brand bg-paper py-12 sm:py-16">
        <div className="container-page">
          <Tag index="→">What&apos;s on</Tag>
          <h2 id="whats-on-title" className="h-display mt-3 text-[2rem] leading-tight text-brand sm:text-[2.6rem]">
            Next {e.short.toLowerCase().includes("startup") ? "meetups" : "sessions"}
          </h2>
          {sessions.length ? (
            <ul className="mt-7 grid gap-5 md:grid-cols-2">
              {sessions.map((h) => (
                <li key={h.slug}>
                  <HappeningCard item={h} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-6 flex flex-col gap-5 rounded-xl border-2 border-dashed border-brand/35 bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
              <p className="text-lg leading-snug font-bold text-brand-ink">Dates land on What&apos;s Happening and Instagram first.</p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <a href={siteConfig.social.instagram.url} target="_blank" rel="noopener noreferrer" className="btn-indigo px-5 py-3">
                  <InstagramIcon size={18} />
                  Follow us
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
                <Link href="/whats-happening/" className="btn-secondary px-5 py-3">
                  What&apos;s Happening
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Join in, then the other experiences */}
      <section aria-labelledby="join-in" className="bg-white py-12 sm:py-16">
        <div className="container-page">
          <div className="flex flex-col gap-5 rounded-xl border-2 border-brand-night bg-sun p-6 shadow-[6px_6px_0_var(--color-brand-night)] sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <h2 id="join-in" className="h-display text-[2rem] leading-tight text-brand-night sm:text-[2.4rem]">
                Want in? It&apos;s free.
              </h2>
              <p className="mt-1 font-bold text-brand-night/80">A parent or guardian signs you up. Takes 2 minutes.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <PopupLink kind="membership" href="/register/" className="btn-indigo px-6 py-3.5 text-base">
                Become a Member
                <ArrowRight size={18} />
              </PopupLink>
              <PopupLink kind="idea" href="/submit-idea/" className="btn-secondary px-6 py-3.5 text-base">
                <Bulb size={18} />
                Share an idea
              </PopupLink>
            </div>
          </div>

          <div className="mt-10">
            <ShareBar title={e.name} path={e.href} />
          </div>

          <h2 className="tag mt-12 text-brand-muted">More ways in</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={o.href} className={`group flex items-center gap-3 rounded-lg border-2 p-3 transition-colors hover:border-sun ${SURFACE[o.slug].box}`}>
                  <span aria-hidden className="w-20 shrink-0">
                    <ExperienceArt slug={o.slug} className="h-auto w-full" />
                  </span>
                  <span className={`h-display flex-1 text-lg leading-tight ${SURFACE[o.slug].ink}`}>{o.name}</span>
                  <ArrowRight size={18} className={`shrink-0 transition-transform group-hover:translate-x-1 ${SURFACE[o.slug].ink}`} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </article>
  );
}
