import { ChallengeCard } from "@/components/home/ChallengeCard";
import { GraduationCapIcon, SparklesIcon, UsersIcon } from "@/components/ui/icons";
import { IdeaBoard } from "@/components/home/IdeaBoard";
import { PopupLink } from "@/components/join/Popups";
import { siteConfig, weeklyChallenges } from "@/config/site";

const MOTTO = "No idea is a bad idea. Every great innovation can begin with a seemingly silly idea.";

const BENEFITS = [
  { label: "Free to join", Icon: SparklesIcon },
  { label: "For school students", Icon: GraduationCapIcon },
  { label: `A community by ${siteConfig.parentOrganisation.name}`, Icon: UsersIcon },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="bg-dots absolute inset-y-0 left-0 w-1/2 [mask-image:linear-gradient(to_right,black,transparent)] opacity-60" />
        <div className="container-page relative grid items-center gap-12 pt-10 pb-20 sm:pt-14 sm:pb-24 lg:grid-cols-[1.15fr_1fr] lg:gap-10 lg:pt-16 lg:pb-28">
          <div className="animate-rise">
            <p className="chip">
              <span aria-hidden className="h-2 w-2 rounded-full bg-sun ring-2 ring-sun/30" />
              Open innovation community
            </p>
            <h1 className="mt-6 font-display text-[3.1rem] leading-[0.95] font-extrabold tracking-[-0.005em] text-brand sm:text-7xl lg:text-[5.4rem]">
              TinkerGram
              <br />
              <span className="relative inline-block">
                <span aria-hidden className="absolute -inset-x-2 bottom-[0.08em] h-[0.42em] -rotate-1 rounded-md bg-sun" />
                <span className="relative">Community</span>
              </span>
            </h1>
            <p className="mt-7 max-w-xl text-xl leading-snug font-bold text-brand-ink sm:text-[1.6rem] sm:leading-[1.3]">
              {siteConfig.tagline}
            </p>
            <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-brand-muted">
              Explore technology, take on weekly challenges and share your most unusual ideas with fellow young tinkerers.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <PopupLink kind="membership" href="/register" className="btn-primary px-7 py-3.5 text-base">
                Become a Member
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </PopupLink>
              <PopupLink kind="idea" href="/submit-idea" className="btn-indigo px-7 py-3.5 text-base">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2V16h5v-.2c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 3Z" />
                </svg>
                Submit a Silly Idea
              </PopupLink>
            </div>
            <ul className="mt-8 flex flex-col gap-3 text-sm font-bold text-brand sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-3">
              {BENEFITS.map(({ label, Icon }) => (
                <li key={label} className="flex items-center gap-2 whitespace-nowrap">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-sun text-brand shadow-[inset_0_-2px_0_rgb(0_0_0/0.08)]">
                    <Icon size={15} />
                  </span>
                  {label}
                </li>
              ))}
            </ul>
          </div>
          <IdeaBoard motto={MOTTO} />
        </div>

        {/* Soft wave into the challenges section */}
        <svg aria-hidden viewBox="0 0 1440 80" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-10 w-full text-paper sm:h-16">
          <path d="M0 80 V44 C 240 4 480 4 720 36 C 960 68 1200 70 1440 24 V80 Z" fill="currentColor" />
        </svg>
      </section>

      {/* This Week in TinkerGram */}
      <section id="challenges" aria-labelledby="challenges-heading" className="relative bg-paper">
        <div className="container-page py-16 sm:py-24">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="chip">
                <span aria-hidden className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sun opacity-70 motion-reduce:hidden" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-sun-dark" />
                </span>
                Open challenges
              </p>
              <h2 id="challenges-heading" className="mt-4 font-display text-4xl font-extrabold tracking-[-0.005em] text-brand sm:text-5xl">
                This Week in TinkerGram
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-brand-ink/85">
                Explore this week&apos;s open challenges. Think differently, experiment and share your ideas.
              </p>
            </div>
            <p className="max-w-xs text-[15px] leading-relaxed font-semibold text-brand-muted md:text-right">
              Pick one, or try both. There are no wrong answers, only interesting ones.
            </p>
          </div>
          <div className="mt-12 grid gap-7 md:grid-cols-2 lg:gap-9">
            {weeklyChallenges.map((c, i) => (
              <ChallengeCard key={c.slug} challenge={c} index={i} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
