import type { Metadata } from "next";
import Link from "next/link";
import { ShowcaseCard, ShowcaseEmpty } from "@/components/content/Showcase";
import { PopupLink } from "@/components/join/Popups";
import { Bulb, Shield } from "@/components/ui/glyphs";
import { PageHero } from "@/components/ui/Section";
import { showcaseItems } from "@/content/showcase";

export const metadata: Metadata = {
  title: "Ideas from the community",
  description:
    "Ideas and creations shared by TinkerGram members, shown with their parent or guardian's permission.",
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
            Made by young tinkerers.
            <br className="hidden sm:block" />{" "}
            <span className="text-brand-muted">Shared with permission.</span>
          </>
        }
        intro="Drawings, models, designs and big plans from TinkerGram members. Get inspired, then make your own."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <PopupLink
            kind="idea"
            href="/submit-idea/"
            className="btn-primary px-6 py-3 text-base"
          >
            <Bulb size={20} />
            Share your idea
          </PopupLink>
          <Link
            href="/challenges/"
            className="btn-secondary px-6 py-3 text-base"
          >
            Explore Challenges
          </Link>
        </div>
      </PageHero>

      <section aria-label="Ideas" className="container-page py-14 sm:py-20">
        {items.length ? (
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, i) => (
              <li key={item.id}>
                <ShowcaseCard item={item} index={i} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mx-auto max-w-2xl">
            <ShowcaseEmpty />
          </div>
        )}
        <p className="mx-auto mt-14 flex max-w-2xl items-start gap-3 rounded-2xl bg-brand-soft p-5 text-[15px] leading-relaxed text-brand-ink">
          <Shield size={22} className="mt-0.5 shrink-0 text-brand" />
          We only show an idea after the student&apos;s parent or guardian says
          yes, and never show surnames, schools, faces or contact details.
        </p>
      </section>
    </>
  );
}
