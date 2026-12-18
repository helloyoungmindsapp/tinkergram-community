import type { Metadata } from "next";
import Link from "next/link";
import { ChallengeTickets } from "@/components/home/ChallengeTickets";
import { ArrowRight } from "@/components/ui/glyphs";
import { PageHero } from "@/components/ui/Section";
import { challenges } from "@/content/challenges";

/**
 * /submit-idea/ used to hold the general "Submit a Silly Idea" form. Ideas now go in through challenges,
 * so this page stays only so old links (and the deployment checks) keep working. Not indexed, not in the sitemap.
 */
export const metadata: Metadata = {
  title: "Ideas now go through challenges",
  description: "Share your idea by entering one of TinkerGram's challenges.",
  alternates: { canonical: "/submit-idea/" },
  robots: { index: false, follow: true },
};

export default function SubmitIdeaMovedPage() {
  const builtAt = new Date().toISOString();
  return (
    <>
      <PageHero
        eyebrow="This page has moved"
        title={
          <>
            Ideas now go through <span className="text-brand">challenges.</span>
          </>
        }
        intro="Pick an open challenge, read the brief, and send your idea from the challenge's own page."
        compact
      >
        <Link href="/challenges/" className="btn-dark px-7 py-3.5 text-[18px]">
          See the challenges
          <ArrowRight size={19} />
        </Link>
      </PageHero>
      <section aria-label="Open challenges" className="bg-grid bg-paper">
        <div className="container-page section-y">
          <ChallengeTickets challenges={challenges} builtAt={builtAt} />
        </div>
      </section>
    </>
  );
}
