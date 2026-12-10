import Link from "next/link";
import { ChallengeCard } from "@/components/content/ChallengeCard";
import { HappeningCard } from "@/components/content/HappeningCard";
import { BenefitList, type Benefit } from "@/components/home/BenefitList";
import { IdeaBoard } from "@/components/home/IdeaBoard";
import { JourneyStrip } from "@/components/home/JourneyStrip";
import { PopupLink } from "@/components/join/Popups";
import { InstagramIcon } from "@/components/ui/icons";
import { ArrowRight, Bulb, Compass, EyeOff, Heart, Lock, Pencil, Rocket, Shield, Users, type GlyphProps } from "@/components/ui/glyphs";
import { SectionHeading } from "@/components/ui/Section";
import { siteConfig } from "@/config/site";
import { challengesByStatus } from "@/content/challenges";
import { sortedHappenings } from "@/content/happenings";
import type { ComponentType } from "react";

const MOTTO = "No idea is a bad idea. Every great innovation can begin with a seemingly silly idea.";

const BENEFITS: Benefit[] = [
  { label: "Free to join", icon: "sparkles" },
  { label: "For school students", icon: "cap" },
  { label: `A community by ${siteConfig.parentOrganisation.name}`, icon: "users" },
];

type Path = { name: string; ages: string; text: string; Icon: ComponentType<GlyphProps>; tone: string };
const PATHS: Path[] = [
  { name: "Explorers", ages: "8–12", Icon: Compass, tone: "bg-sun text-brand-night", text: "Curious how things work? Pick a challenge, draw your idea and share it. No idea is too small or too silly." },
  { name: "Creators", ages: "13–15", Icon: Pencil, tone: "bg-brand text-white", text: "Experiment with technology, science and design, take on challenges and show what you make." },
  { name: "Builders", ages: "16–19", Icon: Rocket, tone: "bg-brand-night text-sun", text: "Spot real problems, design solutions and explore how a good idea could grow into a venture." },
];

const HOW: { title: string; text: string }[] = [
  { title: "Join for free", text: "A parent or guardian registers the student in a couple of minutes." },
  { title: "Pick a challenge", text: "Each one starts with a question about the future, your school or your city." },
  { title: "Share your idea", text: "Describe it, and add a drawing, photo or document if you like." },
  { title: "Get celebrated", text: "Great ideas may be featured, always with a parent or guardian's permission first." },
];

const SAFEGUARDS: { title: string; text: string; Icon: ComponentType<GlyphProps> }[] = [
  { Icon: Users, title: "Parents register", text: "A parent or guardian registers the student, and the team confirms the guardian before membership is confirmed." },
  { Icon: Lock, title: "Private by default", text: "Details and files are stored privately, seen only by authorised team members, and never shared by link." },
  { Icon: EyeOff, title: "Nothing published without asking", text: "No idea, file or student name is made public without first asking the parent or guardian." },
  { Icon: Shield, title: "No ads or tracking", text: "No advertising, profiling or analytics tools. No public messaging or comments." },
];

const WHY = [
  "Challenges that make you think about the real world",
  "A place where unusual ideas are welcome",
  "Free, with a parent or guardian in the loop",
  `Part of the ${siteConfig.parentOrganisation.name} community`,
];

export default function HomePage() {
  const featured = challengesByStatus("active").slice(0, 2);
  const latest = sortedHappenings().filter((h) => h.status !== "past").slice(0, 2);

  return (
    <>
      {/* 1. Hero */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="bg-dots absolute inset-y-0 left-0 w-1/2 [mask-image:linear-gradient(to_right,black,transparent)] opacity-60" />
        <div className="container-page relative grid items-center gap-12 pt-10 pb-16 sm:pt-14 sm:pb-20 lg:grid-cols-[1.15fr_1fr] lg:gap-10 lg:pt-16 lg:pb-24">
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
            <p className="mt-7 max-w-xl text-xl leading-snug font-bold text-brand-ink sm:text-[1.6rem] sm:leading-[1.3]">{siteConfig.tagline}</p>
            <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-brand-muted">
              Discover challenges, explore technology, and share your most unusual ideas with fellow young tinkerers.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <PopupLink kind="membership" href="/register/" className="btn-primary px-7 py-3.5 text-base">
                Become a Member
                <ArrowRight size={18} />
              </PopupLink>
              <Link href="/challenges/" className="btn-indigo px-7 py-3.5 text-base">
                <Bulb size={20} />
                Explore Challenges
              </Link>
            </div>
            <BenefitList items={BENEFITS} />
          </div>
          <IdeaBoard motto={MOTTO} />
        </div>
      </section>

      {/* 2. What TinkerGram is */}
      <section aria-labelledby="about" className="relative bg-paper">
        <svg aria-hidden viewBox="0 0 1440 80" preserveAspectRatio="none" className="absolute inset-x-0 -top-10 h-10 w-full text-paper sm:-top-16 sm:h-16">
          <path d="M0 80 V44 C 240 4 480 4 720 36 C 960 68 1200 70 1440 24 V80 Z" fill="currentColor" />
        </svg>
        <div className="container-page relative py-16 sm:py-24">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
            <div className="min-w-0">
              <p className="text-[13px] font-extrabold tracking-[0.14em] text-brand-muted uppercase">What is TinkerGram?</p>
              <h2 id="about" className="mt-3 font-display text-[2.15rem] leading-[1.08] font-extrabold text-brand sm:text-5xl">
                A place to discover things worth exploring
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-brand-ink/85">{siteConfig.description}</p>
              <p className="mt-4 text-lg leading-relaxed text-brand-ink/85">
                Created by {siteConfig.parentOrganisation.name}, it&apos;s for every school student who has ever asked
                &ldquo;what if?&rdquo;, whether you&apos;re 8 or 19.
              </p>
              <JourneyStrip className="mt-8" />
            </div>
            <ul aria-label="Three ways in" className="grid gap-4">
              {PATHS.map(({ name, ages, text, Icon, tone }) => (
                <li key={name} className="flex gap-5 rounded-[1.5rem] border border-brand-line bg-white p-5 sm:p-6">
                  <span className={`grid size-14 shrink-0 place-items-center rounded-2xl ${tone}`}>
                    <Icon size={28} />
                  </span>
                  <div>
                    <p className="flex flex-wrap items-baseline gap-x-3">
                      <span className="font-display text-2xl font-bold text-brand">{name}</span>
                      <span className="text-sm font-extrabold tracking-[0.08em] text-brand-muted uppercase">Ages {ages}</span>
                    </p>
                    <p className="mt-1.5 leading-relaxed text-brand-ink/85">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 3. Featured challenges */}
      <section aria-labelledby="challenges" className="container-page py-16 sm:py-24">
        <SectionHeading
          id="challenges"
          eyebrow="Open challenges"
          title="Take on a challenge"
          intro="Think differently, experiment and share your ideas. There are no wrong answers, only interesting ones."
          link={{ href: "/challenges/", label: "All challenges" }}
        />
        <div className="mt-10 grid gap-7 md:grid-cols-2 lg:gap-9">
          {featured.map((c) => (
            <ChallengeCard key={c.slug} challenge={c} />
          ))}
        </div>
      </section>

      {/* 4. What's Happening */}
      <section aria-labelledby="happening" className="bg-paper">
        <div className="container-page py-16 sm:py-24">
          <SectionHeading id="happening" eyebrow="What's Happening" title="Latest from the community" link={{ href: "/whats-happening/", label: "Everything happening" }} />
          <div className="mt-10 grid gap-7 lg:grid-cols-[1.6fr_1fr]">
            <div className="grid gap-7">
              {latest.map((h) => (
                <HappeningCard key={h.slug} item={h} layout="wide" />
              ))}
            </div>
            <a
              href={siteConfig.social.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-dots-light relative flex min-h-64 flex-col justify-between overflow-hidden rounded-[1.5rem] bg-brand p-7 text-white transition hover:-translate-y-1"
            >
              <span aria-hidden className="absolute -right-16 -bottom-16 h-48 w-48 rounded-full border-[24px] border-sun" />
              <span className="grid size-14 place-items-center rounded-2xl bg-sun text-brand">
                <InstagramIcon size={28} />
              </span>
              <span className="relative mt-10">
                <span className="block font-display text-3xl font-bold">Follow the action</span>
                <span className="mt-2 block text-white/80">News, challenges and updates as they happen.</span>
                <span className="mt-5 inline-flex items-center gap-2 font-extrabold text-sun">
                  {siteConfig.social.instagram.handle}
                  <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                </span>
              </span>
              <span className="sr-only">(opens Instagram in a new tab)</span>
            </a>
          </div>
        </div>
      </section>

      {/* 5. Student ideas and creations */}
      <section aria-labelledby="showcase" className="bg-dots-light bg-brand text-white">
        <div className="container-page grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <SectionHeading
              id="showcase"
              invert
              eyebrow="Student ideas and creations"
              title="The showcase wall is waiting for its first ideas"
              intro="Ideas and creations from TinkerGram members will be shown here, but only once a parent or guardian has said yes."
            />
            <PopupLink kind="idea" href="/submit-idea/" className="btn-primary mt-8 px-7 py-3.5 text-base">
              <Bulb size={20} />
              Submit a Silly Idea
            </PopupLink>
          </div>
          <ul aria-label="What you could share" className="grid grid-cols-2 gap-4 sm:gap-5">
            {[
              { label: "A drawing", Icon: Pencil, rot: "-rotate-2" },
              { label: "A model", Icon: Rocket, rot: "rotate-2" },
              { label: "A big plan", Icon: Bulb, rot: "rotate-1" },
              { label: "A real fix", Icon: Compass, rot: "-rotate-1" },
            ].map(({ label, Icon, rot }) => (
              <li key={label} className={`flex aspect-[4/3] flex-col items-center justify-center gap-3 rounded-[1.25rem] border-2 border-dashed border-white/35 bg-white/5 p-4 text-center ${rot}`}>
                <span className="grid size-12 place-items-center rounded-full bg-sun text-brand-night">
                  <Icon size={24} />
                </span>
                <span className="font-display text-lg font-bold">{label}</span>
                <span className="text-sm text-white/70">Your idea here</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6. How it works */}
      <section aria-labelledby="how" className="container-page py-16 sm:py-24">
        <SectionHeading id="how" eyebrow="How TinkerGram works" title="From “what if?” to “look what I made”" />
        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HOW.map((s, i) => (
            <li key={s.title} className="relative rounded-[1.5rem] border border-brand-line bg-white p-6">
              <span aria-hidden className="font-display text-6xl leading-none font-black text-sun [-webkit-text-stroke:2px_var(--color-brand)]">
                {i + 1}
              </span>
              <p className="mt-4 font-display text-2xl font-bold text-brand">{s.title}</p>
              <p className="mt-2 leading-relaxed text-brand-ink/85">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 8. Parents and guardians (why join sits with the final call to action) */}
      <section aria-labelledby="parents" className="bg-paper">
        <div className="container-page grid gap-12 py-16 sm:py-24 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
          <div>
            <p className="text-[13px] font-extrabold tracking-[0.14em] text-brand-muted uppercase">For parents and guardians</p>
            <h2 id="parents" className="mt-3 font-display text-[2.15rem] leading-[1.08] font-extrabold text-brand sm:text-5xl">
              Safe, simple and on your terms
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-brand-ink/85">
              TinkerGram is built for students under 18, so you stay in the loop. You can see, correct or erase your
              child&apos;s details at any time.
            </p>
            <p className="mt-6 flex flex-wrap gap-x-5 gap-y-2 font-bold">
              <Link href="/privacy/" className="link">Privacy Policy</Link>
              <Link href="/terms/" className="link">Terms and Conditions</Link>
            </p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {SAFEGUARDS.map(({ Icon, title, text }) => (
              <li key={title} className="rounded-[1.5rem] border border-brand-line bg-white p-6">
                <span className="grid size-12 place-items-center rounded-xl bg-brand-soft text-brand">
                  <Icon size={24} />
                </span>
                <p className="mt-4 text-lg font-extrabold text-brand">{title}</p>
                <p className="mt-1.5 leading-relaxed text-brand-ink/85">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 7 + 9. Why join, and Become a Member */}
      <section aria-labelledby="join" className="container-page pt-16 sm:pt-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-sun px-6 py-12 sm:px-12 sm:py-14">
          <div aria-hidden className="bg-dots absolute inset-0 opacity-40" />
          <div aria-hidden className="absolute -top-20 -right-20 h-56 w-56 rounded-full border-[26px] border-brand/90" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="text-[13px] font-extrabold tracking-[0.14em] text-brand uppercase">Why join</p>
              <h2 id="join" className="mt-3 font-display text-[2.3rem] leading-[1.05] font-extrabold text-brand-night sm:text-5xl">
                Your ideas deserve a community
              </h2>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {WHY.map((w) => (
                  <li key={w} className="flex gap-2.5 font-bold text-brand-ink">
                    <Heart size={20} className="mt-0.5 shrink-0 text-brand" />
                    {w}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
              <PopupLink kind="membership" href="/register/" className="btn-indigo px-8 py-4 text-lg">
                Become a Member
                <ArrowRight size={20} />
              </PopupLink>
              <p className="text-sm font-bold text-brand-ink/80 lg:text-right">Free. A parent or guardian registers.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
