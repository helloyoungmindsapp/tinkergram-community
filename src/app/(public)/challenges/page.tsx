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
        eyebrow="Challenges"
        title={
          <>
            Pick a challenge.
            <br className="hidden sm:block" /> <span className="text-brand-muted">Make something of it.</span>
          </>
        }
        intro="Every challenge starts with a question worth thinking about. Read it, imagine your answer, and share it with TinkerGram. There are no wrong answers, only interesting ones."
      >
        <a href="#active" className="btn-primary px-6 py-3 text-base">
          See open challenges
        </a>
      </PageHero>

      <ChallengeSections builtAt={new Date().toISOString()} />
    </>
  );
}
