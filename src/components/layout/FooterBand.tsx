"use client";

import { usePathname } from "next/navigation";
import { experiences } from "@/content/experiences";

const EXPERIENCE_PAGES = experiences.map((e) => e.href).filter((h) => h !== "/challenges/");
import { PopupLink } from "@/components/join/Popups";
import { ArrowRight, Bulb } from "@/components/ui/glyphs";
import { Tag } from "@/components/ui/Kit";

/** The invitation strip above the footer. The homepage ends with its own join section, so it is skipped there. */
export function FooterBand() {
  // Hidden where the page already ends with its own join and idea actions.
  const path = usePathname() ?? "/";
  if (path === "/" || EXPERIENCE_PAGES.some((p) => path.startsWith(p))) return null;
  return (
    <section aria-label="Share an idea" className="bg-grid border-t-2 border-brand bg-white">
      <div className="container-page grid items-center gap-7 py-10 sm:py-12 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <Tag index="→">Your turn</Tag>
          <p className="h-display mt-4 text-[2rem] leading-[1.05] text-brand sm:text-[2.6rem]">
            Got an idea that sounds a little <span className="hl text-brand-night">silly?</span>
          </p>
          <p className="mt-3 max-w-xl text-lg leading-relaxed text-brand-ink/75">Those are often the best ones. Share it, or join to take on every new challenge.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
          <PopupLink kind="idea" href="/submit-idea/" className="btn-primary px-6 py-3 text-base whitespace-nowrap">
            <Bulb size={20} />
            Submit a Silly Idea
          </PopupLink>
          <PopupLink kind="membership" href="/register/" className="btn-secondary px-6 py-3 text-base whitespace-nowrap">
            Become a Member
            <ArrowRight size={18} />
          </PopupLink>
        </div>
      </div>
    </section>
  );
}
