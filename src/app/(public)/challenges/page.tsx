import type { Metadata } from "next";
import { ChallengeSections } from "@/components/content/ChallengeSections";
import { PageHero } from "@/components/ui/Section";

export const metadata: Metadata = {
  title: "Challenges",
  description: "Open TinkerGram challenges for school students: imagine, invent and share ideas that could change how we live.",
  alternates: { canonical: "/challenges/" },
};

export default function ChallengesPage() {
  return (
    <>
      <PageHero
        eyebrow="Explore Challenges"
        title={
          <>
            Pick a challenge. <span className="hl text-brand-night">Make something</span> of it.
          </>
        }
        intro="No wrong answers. Only interesting ones."
      >
        <a href="#active" className="btn-primary px-6 py-3 text-base">
          See open challenges
        </a>
      </PageHero>

      <ChallengeSections builtAt={new Date().toISOString()} />
    </>
  );
}
