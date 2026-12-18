import type { Metadata } from "next";
import Link from "next/link";
import { ShowcaseCard, ShowcaseEmpty } from "@/components/content/Showcase";
import { IdeaWall } from "@/components/home/IdeaWall";
import { ArrowRight, Shield } from "@/components/ui/glyphs";
import { PageHero, SectionHeading } from "@/components/ui/Section";
import { showcaseItems } from "@/content/showcase";

export const metadata: Metadata = {
  title: "Ideas from the community",
  description: "Ideas and creations from TinkerGram students, shown with their parent or guardian's permission.",
  alternates: { canonical: "/ideas/" },
};

export default function IdeasPage() {
  const items = showcaseItems();
  return (
    <>
      <PageHero
        eyebrow="Ideas from the community"
        title={
          <>
            See what others are <span className="text-brand">making.</span>
          </>
        }
        intro="Real ideas from TinkerGram students. Get inspired, then bring your own to a challenge."
        edge="text-lilac"
      >
        <Link href="/challenges/" className="btn-dark px-7 py-3.5 text-[18px]">
          See the challenges
          <ArrowRight size={19} />
        </Link>
      </PageHero>

      <section aria-labelledby="what-if" className="bg-lilac section-y">
        <div className="container-page">
          <SectionHeading id="what-if" eyebrow="From Silly Idea workshops" title={<>It started with &ldquo;what if…&rdquo;</>} intro="Ideas from students at our workshops, in their own words and drawings. No names, ever." />
          <div className="mt-8 sm:mt-12">
            <IdeaWall />
          </div>
        </div>
      </section>

      <section aria-labelledby="showcase" className="border-t-[3px] border-ink bg-grid bg-paper section-y">
        <div className="container-page">
          <SectionHeading id="showcase" eyebrow="Challenge showcase" title="Made for a challenge" intro="Entries we have permission to show, pinned up once a parent or guardian says yes." />
          <div className="mt-10">
            {items.length ? (
              <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item, i) => (
                  <li key={item.id}>
                    <ShowcaseCard item={item} index={i} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="max-w-3xl">
                <ShowcaseEmpty />
              </div>
            )}
          </div>
          <p className="mt-12 flex max-w-2xl items-start gap-3 border-[3px] border-ink bg-white p-5 text-[16px] leading-relaxed">
            <Shield size={22} className="mt-0.5 shrink-0" />
            We only show an idea after the student&apos;s parent or guardian says yes, and never show surnames, schools, faces or contact details.
          </p>
        </div>
      </section>
    </>
  );
}
