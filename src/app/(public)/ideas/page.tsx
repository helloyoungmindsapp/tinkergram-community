import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@/components/ui/glyphs";
import { PageHero } from "@/components/ui/Section";

/**
 * /ideas/ used to hold the public idea gallery. The gallery is gone; this page stays only so old links land
 * somewhere useful. It shows no student work. Not indexed, not in the sitemap.
 */
export const metadata: Metadata = {
  title: "This page has moved",
  description: "See the current challenges, programmes and workshops on What's Happening.",
  alternates: { canonical: "/ideas/" },
  robots: { index: false, follow: true },
};

export default function IdeasMovedPage() {
  return (
    <PageHero
      eyebrow="This page has moved"
      title={
        <>
          Find what&apos;s on in <span className="text-brand">What&apos;s Happening.</span>
        </>
      }
      intro="Challenges, programmes, workshops and activities are all in one place now."
      compact
    >
      <Link href="/whats-happening/" className="btn-dark px-7 py-3.5 text-[18px]">
        What&apos;s Happening
        <ArrowRight size={19} />
      </Link>
    </PageHero>
  );
}
