import type { Metadata } from "next";
import Link from "next/link";
import { AsideCard, FormPage } from "@/components/join/FormPage";
import { StandaloneMembershipForm } from "@/components/join/StandaloneForms";
import { Check } from "@/components/ui/glyphs";
import { FreeToJoin } from "@/components/ui/FreeToJoin";

export const metadata: Metadata = {
  title: "Join Community",
  description: "Join TinkerGram Community for free. Under 18, a parent or guardian registers the student; at 18–19 you can register yourself.",
  alternates: { canonical: "/register/" },
};

const WHY = ["Take on challenges", "Explore workshops and events", "Meet fellow makers in Build Room and Startup IRL", "Share your ideas and creations"];

const STEPS = [
  "Fill in this form together. It takes about two minutes.",
  "You get a membership number straight away.",
  "We check with the parent or guardian (or review an 18–19 registration), then you're in!",
];

/** Full-page version of the "Join Community" popup (direct links, new tabs, no JavaScript). */
export default function RegisterPage() {
  return (
    <FormPage
      eyebrow="Free membership"
      title={
        <>
          Join the <span className="hl text-brand-night">Community</span>
        </>
      }
      badge={<FreeToJoin className="w-40" />}
      intro="It's free! Under 18? A parent or guardian fills this in with you. Takes 2 minutes."
      aside={
        <>
          <AsideCard title="You're joining TinkerGram" tone="brand">
            <p className="leading-relaxed text-white/85">A free club for young inventors. As a member you can:</p>
            <ul className="mt-3.5 space-y-2.5">
              {WHY.map((t) => (
                <li key={t} className="flex gap-2.5 leading-snug font-bold">
                  <Check size={18} className="mt-0.5 shrink-0 text-sun" />
                  {t}
                </li>
              ))}
            </ul>
          </AsideCard>
          <AsideCard title="How it works">
            <ol className="space-y-3">
              {STEPS.map((s, i) => (
                <li key={s} className="flex gap-3 text-[15px] leading-relaxed text-brand-ink/85">
                  <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-sun font-display text-sm font-black text-brand-night">
                    {i + 1}
                  </span>
                  {s}
                </li>
              ))}
            </ol>
          </AsideCard>
          <AsideCard title="For parents and guardians">
            <ul className="space-y-2.5 text-[15px] leading-relaxed text-brand-ink/85">
              {[
                "The school name is optional. No home address or ID is asked for.",
                "No accounts or passwords for students.",
                "No advertising, tracking or analytics.",
                "You can see, correct or erase the details at any time.",
              ].map((t) => (
                <li key={t} className="flex gap-2.5">
                  <Check size={18} className="mt-0.5 shrink-0 text-brand" />
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm">
              <Link href="/privacy/" className="link">Read the Privacy Policy</Link>
            </p>
          </AsideCard>
        </>
      }
    >
      <StandaloneMembershipForm />
    </FormPage>
  );
}
