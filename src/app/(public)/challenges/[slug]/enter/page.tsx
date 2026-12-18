import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AsideCard, FormPage } from "@/components/join/FormPage";
import { StandaloneEntryForm } from "@/components/join/StandaloneForms";
import { Check, Shield } from "@/components/ui/glyphs";
import { challengeHref, entryFormChallenges, getChallenge } from "@/content/challenges";

export const dynamicParams = false;

/** One page per challenge without missions (mission challenges take entries on their own page). */
export function generateStaticParams() {
  return entryFormChallenges().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = getChallenge((await params).slug);
  if (!c) return {};
  return {
    title: `Enter ${c.title}`,
    description: `Send your entry for ${c.title}, a TinkerGram challenge.`,
    alternates: { canonical: `${challengeHref(c.slug)}enter/` },
    // The challenge page is the one to find; this is its form without the popup.
    robots: { index: false, follow: true },
  };
}

/** Full-page entry form: the fallback for the challenge page's popup (no JavaScript, new tabs, direct links). */
export default async function EnterChallengePage({ params }: { params: Promise<{ slug: string }> }) {
  const c = getChallenge((await params).slug);
  if (!c || c.missions) notFound();
  const builtAt = new Date().toISOString();
  return (
    <FormPage
      eyebrow="Challenge entry"
      title={<>Enter {c.title}</>}
      intro={c.intro}
      back={{ href: challengeHref(c.slug), label: `Back to ${c.title}` }}
      aside={
        <>
          <AsideCard title="Before you send it" tone="brand">
            <ul className="space-y-2.5">
              {["Say what your idea is and how it works.", "Add a drawing, photo or file if you have one.", "Ask a grown-up at home before you send it.", "Keep the reference number you get."].map((t) => (
                <li key={t} className="flex gap-2.5 leading-snug font-bold">
                  <Check size={18} className="mt-0.5 shrink-0 text-sun" />
                  {t}
                </li>
              ))}
            </ul>
          </AsideCard>
          <AsideCard title="Your privacy">
            <p className="flex gap-2.5 text-[16px] leading-relaxed">
              <Shield size={18} className="mt-1 shrink-0" />
              Only the TinkerGram team sees what you send. Nothing goes public without a yes from home.
            </p>
          </AsideCard>
        </>
      }
    >
      <StandaloneEntryForm challengeSlug={c.slug} builtAt={builtAt} />
    </FormPage>
  );
}
