import type { Metadata } from "next";
import { ChallengeSections } from "@/components/content/ChallengeSections";
import { HappeningCard } from "@/components/content/HappeningCard";
import { ExperienceArt } from "@/components/experiences/ExperienceArt";
import { PopupLink } from "@/components/join/Popups";
import { Tag } from "@/components/ui/Kit";
import { ArrowRight, Calendar, Check } from "@/components/ui/glyphs";
import { InstagramIcon } from "@/components/ui/icons";
import { EmptyState, PageHero, SectionHeading } from "@/components/ui/Section";
import { siteConfig } from "@/config/site";
import { getExperience } from "@/content/experiences";
import { sortedHappenings } from "@/content/happenings";

export const metadata: Metadata = {
  title: "Activities",
  description: "Challenges, workshops and events for school students in the TinkerGram Community, all in one place.",
  alternates: { canonical: "/activities/" },
};

const JUMP = [
  { href: "#challenges", label: "Challenges" },
  { href: "#workshops", label: "Workshops" },
  { href: "#events", label: "Events" },
];

/** Activities: challenges, workshops and events together (V1). The old pages redirect to these anchors. */
export default function ActivitiesPage() {
  const builtAt = new Date().toISOString();
  const all = sortedHappenings();
  const workshops = all.filter((h) => h.category === "workshop" || h.experience === "workshops");
  const events = all.filter((h) => !workshops.includes(h));
  const current = events.filter((h) => h.status !== "past");
  const past = events.filter((h) => h.status === "past");
  const ws = getExperience("workshops");

  return (
    <>
      <PageHero
        eyebrow="Activities"
        title={
          <>
            Find something to try. <span className="hl text-brand-night">Make it yours.</span>
          </>
        }
        intro="Challenges, workshops and events for curious students, all in one place."
      >
        <nav aria-label="On this page" className="flex flex-wrap gap-2.5">
          {JUMP.map((j) => (
            <a key={j.href} href={j.href} className="btn-light min-h-11 px-4 py-2 text-[15px]">
              {j.label}
            </a>
          ))}
        </nav>
      </PageHero>

      <ChallengeSections builtAt={builtAt} index="01" />

      {/* 02 Workshops: the Silly Idea → Startup format, plus any dated workshop */}
      <section id="workshops" aria-labelledby="workshops-title" className="scroll-mt-20 border-y-2 border-brand bg-paper">
        <div className="container-page section-y">
          <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
            <div>
              <Tag index="02">Workshops · offline</Tag>
              <h2 id="workshops-title" className="h-display mt-4 text-[2.1rem] leading-[1.02] text-brand sm:text-5xl">
                {ws.name}
              </h2>
              <p className="mt-3 max-w-xl text-lg leading-relaxed text-brand-ink/80">{ws.line}</p>
              <ul className="mt-5 space-y-2">
                {ws.moments.map((m) => (
                  <li key={m} className="flex gap-3 text-[16.5px] font-bold text-brand-ink">
                    <Check size={20} className="mt-0.5 shrink-0 text-brand" />
                    {m}
                  </li>
                ))}
              </ul>
              {ws.note && <p className="mt-4 text-brand-ink/75">{ws.note}</p>}
              <PopupLink kind="membership" href="/register/" className="btn-primary mt-7 px-6 py-3 text-base">
                Hear about the next workshop
                <ArrowRight size={18} />
              </PopupLink>
            </div>
            <div className="card-v1 bg-dots bg-[#F1DEBB] p-6">
              <ExperienceArt slug="workshops" className="mx-auto h-auto w-full max-w-sm" />
            </div>
          </div>
          {workshops.length > 0 && (
            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {workshops.map((h) => (
                <HappeningCard key={h.slug} item={h} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 03 Events */}
      <section id="events" aria-labelledby="events-title" className="bg-grid scroll-mt-20 bg-white">
        <div className="container-page section-y">
          <SectionHeading id="events-title" index="03" eyebrow="Events & news" title="What's on" intro="Meetups, announcements and community news." />
          <div className="mt-10">
            {current.length ? (
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {current.map((h) => (
                  <HappeningCard key={h.slug} item={h} />
                ))}
              </div>
            ) : (
              <EmptyState icon={<Calendar size={26} />} title="Nothing announced just yet">
                New events will appear here as soon as they are confirmed.
              </EmptyState>
            )}
          </div>
          {past.length > 0 && (
            <div className="mt-12">
              <h3 className="tag flex items-center gap-3 text-brand">
                Earlier
                <span className="h-px flex-1 bg-brand-line" />
              </h3>
              <div className="mt-5 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {past.map((h) => (
                  <HappeningCard key={h.slug} item={h} />
                ))}
              </div>
            </div>
          )}
          <a
            href={siteConfig.social.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="card-v1 group mt-12 flex items-center gap-5 p-5 sm:p-6"
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-brand text-sun">
              <InstagramIcon size={24} />
            </span>
            <span className="flex-1">
              <span className="h-display block text-xl text-brand">Never miss an update</span>
              <span className="mt-0.5 block text-brand-ink/75">
                Follow <strong className="text-brand">{siteConfig.social.instagram.handle}</strong> on Instagram.
              </span>
            </span>
            <ArrowRight size={22} className="text-brand transition-transform group-hover:translate-x-1" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
      </section>
    </>
  );
}
