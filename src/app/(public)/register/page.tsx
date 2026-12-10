import type { Metadata } from "next";
import Link from "next/link";
import { AsideCard, FormPage } from "@/components/join/FormPage";
import { StandaloneMembershipForm } from "@/components/join/StandaloneForms";
import { Check } from "@/components/ui/glyphs";

export const metadata: Metadata = {
  title: "Become a Member",
  description: "Join TinkerGram Community for free. A parent or guardian registers the student.",
  alternates: { canonical: "/register/" },
};

const STEPS = [
  "Fill in this form: it takes a couple of minutes.",
  "You get a membership reference straight away.",
  "Our team contacts you to confirm you are the student's parent or guardian.",
  "Then the membership is confirmed.",
];

/** Full-page version of the "Become a Member" popup (direct links, new tabs, no JavaScript). */
export default function RegisterPage() {
  return (
    <FormPage
      eyebrow="Free membership"
      title="Become a Member"
      intro="Join a community of young tinkerers who explore, experiment and share ideas. Free to join: a parent or guardian registers the student."
      aside={
        <>
          <AsideCard title="What happens next" tone="brand">
            <ol className="space-y-3.5">
              {STEPS.map((s, i) => (
                <li key={s} className="flex gap-3 leading-relaxed">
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
                "No school name, home address or ID is asked for.",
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
