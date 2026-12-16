import type { Metadata } from "next";
import Link from "next/link";
import { AsideCard, FormPage } from "@/components/join/FormPage";
import { StandaloneIdeaForm } from "@/components/join/StandaloneForms";
import { Check, Shield } from "@/components/ui/glyphs";
import { challengeHref, challenges, statusAt } from "@/content/challenges";

export const metadata: Metadata = {
  title: "Submit an Idea",
  description: "Share an idea with TinkerGram: no idea is a bad idea. Add a drawing, photo or document if you like.",
  alternates: { canonical: "/submit-idea/" },
};

/** Full-page version of the "Submit an Idea" popup (direct links, new tabs, no JavaScript). */
export default function SubmitIdeaPage() {
  const missionChallenges = challenges.filter((c) => c.missions && statusAt(c, new Date()) !== "completed");
  return (
    <FormPage
      eyebrow="Submit an Idea"
      title={
        <>
          Got a <span className="hl text-brand-night">&ldquo;what if…&rdquo;</span>?
        </>
      }
      intro="Tell us what you noticed and what you would change. It doesn't have to be perfect. No idea is too silly."
      aside={
        <>
          <AsideCard title="Share your idea" tone="brand">
            <p className="leading-relaxed text-white/85">Big, small or silly: every invention starts as an idea like yours.</p>
            <ul className="mt-3.5 space-y-2.5">
              {[
                "Say what it is and how it works.",
                "Add a drawing, photo or file if you have one.",
                "Ask a grown-up at home before you send it.",
                "Keep the reference number you get.",
              ].map((t) => (
                <li key={t} className="flex gap-2.5 leading-snug font-bold">
                  <Check size={18} className="mt-0.5 shrink-0 text-sun" />
                  {t}
                </li>
              ))}
            </ul>
          </AsideCard>
          <AsideCard title="Why share?">
            <p className="text-[15px] leading-relaxed text-brand-ink/85">
              Your idea can spark someone else&apos;s. Great ideas may be shown on TinkerGram, but only if your parent or
              guardian says yes.
            </p>
          </AsideCard>
          {missionChallenges.map((c) => (
            <AsideCard key={c.slug} title={`Doing ${c.title}?`}>
              <p className="text-[15px] leading-relaxed text-brand-ink/85">It has its own entry form for all three missions.</p>
              <Link href={`${challengeHref(c.slug)}#enter`} className="link mt-2 inline-block font-bold">
                Go to the {c.title} page
              </Link>
            </AsideCard>
          ))}
          <AsideCard title="Your privacy">
            <p className="flex gap-2.5 text-[15px] leading-relaxed text-brand-ink/85">
              <Shield size={18} className="mt-0.5 shrink-0 text-brand" />
              Only the TinkerGram team sees what you send. Nothing goes public without a yes from home.
            </p>
          </AsideCard>
        </>
      }
    >
      <StandaloneIdeaForm />
    </FormPage>
  );
}
