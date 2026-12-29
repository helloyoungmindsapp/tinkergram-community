import Link from "next/link";
import { JoinCommunity } from "@/components/community/JoinCommunity";
import { HappeningCard } from "@/components/content/HappeningCard";
import { ShareBar } from "@/components/content/ShareBar";
import { PopupLink } from "@/components/join/Popups";
import { InstagramIcon } from "@/components/ui/icons";
import { ContactLine } from "@/components/ui/ContactLine";
import { Edge, Sticker, Tag } from "@/components/ui/Kit";
import { ArrowLeft, ArrowRight } from "@/components/ui/glyphs";
import { siteConfig } from "@/config/site";
import { experiences, getExperience, type ExperienceSlug } from "@/content/experiences";
import { sortedHappenings } from "@/content/happenings";
import { ExperienceArt } from "./ExperienceArt";
import { SURFACE } from "./surfaces";
import { ExperienceMedia } from "./ExperienceMedia";

/**
 * One experience's own page: its drawing and one line, three things you do there, what's on (What's
 * Happening items tagged with this experience), real photos and clips once they exist, and how to join in.
 */
export function ExperiencePage({ slug }: { slug: ExperienceSlug }) {
  const e = getExperience(slug);
  const s = SURFACE[slug];
  /** The two communities: both use the same members-only WhatsApp Community. */
  const community = slug === "build-room" || slug === "startup-irl";
  const dark = s.ink === "text-white";
  const sessions = sortedHappenings().filter((h) => h.experience === slug && h.status !== "past");
  const others = experiences.filter((x) => x.slug !== slug);

  return (
    <article>
      <header className={`relative overflow-hidden border-b-[3px] border-ink ${s.box}`}>
        <div className="container-page relative grid items-center gap-6 pt-6 pb-16 sm:gap-10 sm:pt-10 sm:pb-20 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <Link href="/" className={`-mt-1 mb-3 inline-flex min-h-11 items-center gap-2 font-display text-[15px] font-extrabold underline decoration-[3px] underline-offset-4 ${dark ? "text-white" : "text-ink"}`}>
              <ArrowLeft size={16} />
              All of TinkerGram
            </Link>
            <div>
              <Sticker tone={dark ? "mint" : "white"} tilt={-2} className="text-[13px] uppercase">
                A TinkerGram experience
              </Sticker>
            </div>
            <h1 className={`h-display mt-5 text-[2.9rem] sm:text-[4rem] lg:text-[4.8rem] ${s.ink}`}>{e.name}</h1>
            <p className={`mt-4 max-w-xl text-xl leading-snug font-bold sm:text-2xl ${s.ink}`}>{e.tagline}</p>
            <p className={`mt-2 max-w-xl text-[18px] leading-relaxed ${s.sub}`}>{e.line}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              {community ? (
                <JoinCommunity className="btn-primary px-7 py-3.5 text-[18px]" />
              ) : (
                <PopupLink kind="membership" href="/register/" className={`${slug === "weekly-challenges" ? "btn-dark" : "btn-primary"} px-7 py-3.5 text-[18px]`}>
                  Join TinkerGram free
                  <ArrowRight size={18} />
                </PopupLink>
              )}
              <a href="#whats-on" className={`${dark ? "btn-light" : "btn-secondary"} px-6 py-3.5 text-[17px]`}>
                What&apos;s on
              </a>
            </div>
            {community && <p className={`mt-4 max-w-md text-[15px] font-semibold ${s.sub}`}>Members meet in our WhatsApp Community. Not a member yet? You can register on the way.</p>}
          </div>
          <div className="order-first lg:order-none">
            <ExperienceArt slug={slug} className="mx-auto h-auto w-full max-w-[30rem]" />
          </div>
        </div>
        <Edge kind="torn" color="text-white" className="absolute inset-x-0 bottom-0" />
      </header>

      {/* What you do there: three moments, big and short */}
      <section aria-labelledby="moments" className="bg-white py-12 sm:py-16">
        <div className="container-page">
          <h2 id="moments" className="sr-only">
            What you&apos;ll do
          </h2>
          <ol className="grid gap-3 sm:grid-cols-3 sm:gap-5">
            {e.moments.map((m, i) => (
              <li key={m} className={`flex items-center gap-4 border-[3px] border-ink bg-white p-4 shadow-[4px_4px_0_var(--color-ink)] sm:flex-col sm:items-start sm:p-6 ${i % 2 ? "sm:rotate-1" : "sm:-rotate-1"}`}>
                <span className="grid size-12 shrink-0 -rotate-3 place-items-center border-[3px] border-ink bg-sun font-display text-[20px] font-black">{i + 1}</span>
                <span className="h-display text-[1.45rem] sm:text-[1.8rem]">{m}</span>
              </li>
            ))}
          </ol>
          {e.note && <p className="mt-8 max-w-2xl border-[3px] border-ink bg-sun-soft p-4 text-lg leading-snug font-bold">{e.note}</p>}
          {e.media.length > 0 && (
            <div className="mt-10">
              <ExperienceMedia media={e.media} />
            </div>
          )}
        </div>
      </section>

      {/* What's on */}
      <section id="whats-on" aria-labelledby="whats-on-title" className="bg-grid scroll-mt-24 border-y-[3px] border-ink bg-paper py-12 sm:py-16">
        <div className="container-page">
          <Tag index="→">What&apos;s on</Tag>
          <h2 id="whats-on-title" className="h-display mt-4 text-[2.2rem] sm:text-[2.8rem]">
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
            <div className="mt-6 flex flex-col gap-5 border-[3px] border-dashed border-ink bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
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
          <div className="flex flex-col gap-5 border-[3px] border-ink bg-sun p-6 shadow-[6px_6px_0_var(--color-ink)] sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <h2 id="join-in" className="h-display text-[2rem] leading-tight text-brand-night sm:text-[2.4rem]">
                Want in? It&apos;s free.
              </h2>
              <p className="mt-1 font-bold text-brand-night/80">A parent or guardian signs you up. Takes 2 minutes.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <PopupLink kind="membership" href="/register/" className="btn-indigo px-6 py-3.5 text-[17px] [--btn-shadow:var(--color-ink)]">
                Become a Member
                <ArrowRight size={18} />
              </PopupLink>
              {community ? (
                <JoinCommunity className="btn-secondary px-6 py-3.5 text-base" />
              ) : (
                <Link href="/challenges/" className="btn-secondary px-6 py-3.5 text-base">
                  See the challenges
                </Link>
              )}
            </div>
          </div>

          <div className="mt-10">
            <ShareBar title={e.name} path={e.href} />
            <ContactLine className="mt-6" />
          </div>

          <h2 className="tag mt-12 text-brand-muted">More ways in</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={o.href} className={`group lift flex items-center gap-3 border-[3px] p-3 shadow-[4px_4px_0_var(--color-ink)] ${SURFACE[o.slug].box}`}>
                  <span aria-hidden className="w-20 shrink-0">
                    <ExperienceArt slug={o.slug} className="h-auto w-full" />
                  </span>
                  <span className={`h-display flex-1 text-lg leading-tight ${SURFACE[o.slug].ink}`}>
                    {o.slug === "tinkering-series" && <span className="tag block text-[11px]">Tech Tuesday</span>}
                    {o.name}
                  </span>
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
