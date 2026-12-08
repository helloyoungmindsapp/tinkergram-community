import Link from "next/link";
import { ChallengeCard } from "@/components/home/ChallengeCard";
import { HeroIllustration } from "@/components/home/HeroIllustration";
import { ConfigurableLink } from "@/components/ui/ConfigurableLink";
import { siteConfig, weeklyChallenges } from "@/config/site";

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="overflow-hidden">
        <div className="container-page grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-20">
          <div>
            <h1 className="text-[2.6rem] leading-[1.05] font-black tracking-tight text-brand sm:text-6xl">
              TinkerGram{" "}
              <span className="relative inline-block whitespace-nowrap">
                <span className="relative z-10">Community</span>
                <span aria-hidden className="absolute inset-x-0 bottom-1 z-0 h-3 rounded-sm bg-sun sm:bottom-2 sm:h-4" />
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-xl leading-snug font-bold text-brand-ink sm:text-2xl">{siteConfig.tagline}</p>
            <blockquote className="mt-6 max-w-xl border-l-4 border-sun pl-4 text-lg leading-relaxed text-brand-muted">
              “No idea is a bad idea. Every great innovation can begin with a seemingly silly idea.”
            </blockquote>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-start">
              <Link href="/register" className="btn-primary px-6 py-3 text-base">
                Join the Community
              </Link>
              <ConfigurableLink
                href={siteConfig.links.submitSillyIdea}
                className="btn-secondary px-6 py-3 text-base"
                comingSoonText="Silly-idea submissions open soon!"
              >
                Submit a Silly Idea
              </ConfigurableLink>
            </div>
            <p className="mt-5 text-sm font-semibold text-brand-muted">
              Free to join <span aria-hidden>·</span> A community by {siteConfig.parentOrganisation.name}
            </p>
          </div>
          <div className="mx-auto w-full max-w-[540px]">
            <HeroIllustration className="h-auto w-full" />
          </div>
        </div>
      </section>

      {/* This Week in TinkerGram */}
      <section id="challenges" aria-labelledby="challenges-heading" className="border-t border-brand-line bg-brand-soft/50">
        <div className="container-page py-14 sm:py-20">
          <div className="max-w-2xl">
            <p className="eyebrow">Open challenges</p>
            <h2 id="challenges-heading" className="mt-2 text-3xl font-black text-brand sm:text-4xl">
              This Week in TinkerGram
            </h2>
            <p className="mt-3 text-lg leading-relaxed text-brand-ink/85">
              Explore this week&apos;s open challenges. Think differently, experiment and share your ideas.
            </p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:gap-8">
            {weeklyChallenges.map((c, i) => (
              <ChallengeCard key={c.slug} challenge={c} index={i} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
