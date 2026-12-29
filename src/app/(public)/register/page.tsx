import type { Metadata } from "next";
import { ANALYTICS_ENABLED } from "@/lib/analytics";
import Link from "next/link";
import { AsideCard, FormPage } from "@/components/join/FormPage";
import { StandaloneMembershipForm } from "@/components/join/StandaloneForms";
import { ContactLine } from "@/components/ui/ContactLine";
import { Check } from "@/components/ui/glyphs";
import { FreeToJoin } from "@/components/ui/FreeToJoin";

export const metadata: Metadata = {
  title: "Become a Member",
  description: "Join TinkerGram Community for free. A parent or guardian registers the student.",
  alternates: { canonical: "/register/" },
};

const WHY = ["Take on every challenge", "Share your ideas and creations", "Be part of a community that loves “what if?”"];

const STEPS = [
  "Fill in this form together. It takes about two minutes.",
  "You get a membership number straight away.",
  "We check with the parent or guardian, then you're in!",
];

/** Full-page version of the "Become a Member" popup (direct links, new tabs, no JavaScript). */
export default function RegisterPage() {
  return (
    <FormPage
      eyebrow="Free membership"
      title={
        <>
          Become a <span className="inline-block -rotate-1 bg-ink px-2 text-sun">Member</span>
        </>
      }
      badge={<FreeToJoin className="w-40" />}
      intro="It's free! A parent or guardian fills this in with you. Takes 2 minutes."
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
                  <span aria-hidden className="grid size-7 shrink-0 place-items-center border-2 border-ink bg-sun font-display text-sm font-black">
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
                "No school name, home address or ID is asked for.",
                "No accounts or passwords for students.",
                ANALYTICS_ENABLED ? "No advertising. Visits are counted only if you allow it." : "No advertising, tracking or analytics.",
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
            <ContactLine className="mt-3" />
          </AsideCard>
        </>
      }
    >
      <StandaloneMembershipForm />
    </FormPage>
  );
}
