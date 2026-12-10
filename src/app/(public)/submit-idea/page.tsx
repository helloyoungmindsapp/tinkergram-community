import type { Metadata } from "next";
import Link from "next/link";
import { AsideCard, FormPage } from "@/components/join/FormPage";
import { StandaloneIdeaForm } from "@/components/join/StandaloneForms";
import { Check, Shield } from "@/components/ui/glyphs";
import { MAX_UPLOAD_BYTES, formatBytes } from "@/config/ideas";
import { challengeHref, challengesByStatus } from "@/content/challenges";

export const metadata: Metadata = {
  title: "Submit an Idea",
  description: "Share an idea with TinkerGram: no idea is a bad idea. Add a drawing, photo or document if you like.",
  alternates: { canonical: "/submit-idea/" },
};

/** Full-page version of the "Submit a Silly Idea" popup (direct links, new tabs, no JavaScript). */
export default function SubmitIdeaPage() {
  const open = challengesByStatus("active");
  return (
    <FormPage
      eyebrow="Submit an Idea"
      title="Got a Silly Idea?"
      intro="Every great innovation starts with an idea. Share yours with TinkerGram: no idea is too silly to explore."
      aside={
        <>
          <AsideCard title="Good to know" tone="brand">
            <ul className="space-y-3">
              {[
                "Any idea is welcome, for a challenge or just because.",
                `Add one file if you like: JPG, PNG, WEBP, PDF or Word, up to ${formatBytes(MAX_UPLOAD_BYTES)}.`,
                "Ask your parent or guardian first, and tick the box together.",
                "You'll get a submission reference when it's sent.",
              ].map((t) => (
                <li key={t} className="flex gap-2.5 leading-relaxed">
                  <Check size={18} className="mt-1 shrink-0 text-sun" />
                  {t}
                </li>
              ))}
            </ul>
          </AsideCard>
          {open.length > 0 && (
            <AsideCard title="Answering a challenge?">
              <p className="text-[15px] leading-relaxed text-brand-ink/85">Start your idea title with the challenge name. Open now:</p>
              <ul className="mt-3 space-y-2">
                {open.map((c) => (
                  <li key={c.slug}>
                    <Link href={challengeHref(c.slug)} className="link">
                      {c.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </AsideCard>
          )}
          <AsideCard title="Your privacy">
            <p className="flex gap-2.5 text-[15px] leading-relaxed text-brand-ink/85">
              <Shield size={18} className="mt-0.5 shrink-0 text-brand" />
              Ideas and files are stored privately and seen only by the TinkerGram team. Nothing is published without
              asking your parent or guardian first.
            </p>
          </AsideCard>
        </>
      }
    >
      <StandaloneIdeaForm />
    </FormPage>
  );
}
