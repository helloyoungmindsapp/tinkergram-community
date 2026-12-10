import type { Metadata } from "next";
import { ChallengeSections } from "@/components/content/ChallengeSections";
import { PageHero } from "@/components/ui/Section";

export const metadata: Metadata = {
  title: "Challenges",
  description: "Open TinkerGram challenges for school students: imagine, invent and share ideas that could change how we live.",
  alternates: { canonical: "/challenges/" },
};

const HOW = [
  ["Read the question", "Every challenge starts with something worth wondering about."],
  ["Make your answer", "Draw it, build it, design it or animate it. Your way."],
  ["Share it", "Send it to TinkerGram before the closing date."],
];

export default function ChallengesPage() {
  return (
    <>
      <PageHero
        eyebrow="Challenges"
        title={
          <>
            Pick a challenge. <span className="hl text-brand-night">Make something</span> of it.
          </>
        }
        intro="There are no wrong answers here, only interesting ones."
        aside={
          <ol className="rounded-xl border-2 border-white/25">
            {HOW.map(([t, d], i) => (
              <li key={t} className={`flex gap-5 p-5 sm:p-6 ${i > 0 ? "border-t-2 border-white/15" : ""}`}>
                <span className="tag pt-1 text-sun">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="h-display block text-xl text-white">{t}</span>
                  <span className="mt-1 block text-[15px] leading-relaxed text-white/70">{d}</span>
                </span>
              </li>
            ))}
          </ol>
        }
      >
        <a href="#active" className="btn-primary px-6 py-3 text-base">
          See open challenges
        </a>
      </PageHero>

      <ChallengeSections builtAt={new Date().toISOString()} />
    </>
  );
}
