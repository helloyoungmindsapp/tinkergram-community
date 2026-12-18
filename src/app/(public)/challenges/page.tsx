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
        eyebrow="Weekly Challenges"
        title={
          <>
            Pick a challenge. <span className="text-brand">Make something</span> of it.
          </>
        }
        intro="No wrong answers. Only interesting ones."
        edge="text-white"
      >
        <a href="#active" className="btn-dark px-7 py-3.5 text-[18px]">
          See open challenges
        </a>
      </PageHero>

      <ChallengeSections builtAt={new Date().toISOString()} />
    </>
  );
}
