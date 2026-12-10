"use client";

import { usePathname } from "next/navigation";
import { PopupLink } from "@/components/join/Popups";

/** The invitation band above the footer. The homepage ends with its own membership section, so it is skipped there. */
export function FooterBand() {
  if (usePathname() === "/") return null;
  return (
    <>
        {/* Invitation band */}
        <div className="container-page pt-14 sm:pt-20">
          <div className="bg-dots-light relative overflow-hidden rounded-[2rem] bg-brand px-6 py-10 text-white sm:px-12 sm:py-12">
            <div aria-hidden className="absolute -top-24 -right-24 h-44 w-44 rounded-full border-[22px] border-sun" />
            <div className="relative grid items-center gap-8 xl:grid-cols-[1.3fr_1fr]">
              <div>
                <h2 className="font-display text-3xl leading-tight font-extrabold tracking-[-0.005em] sm:text-4xl">
                  Got an idea that sounds a little silly?
                </h2>
                <p className="mt-3 max-w-xl text-lg leading-relaxed text-white/80">
                  Those are often the best ones. Share it with TinkerGram, or join the community to take on every new challenge.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row xl:justify-end">
                <PopupLink kind="idea" href="/submit-idea/" className="btn-primary px-6 py-3 text-base whitespace-nowrap">
                  Submit a Silly Idea
                </PopupLink>
                <PopupLink
                  kind="membership"
                  href="/register/"
                  className="btn border-2 border-white/70 px-6 py-3 text-base whitespace-nowrap text-white hover:-translate-y-0.5 hover:border-white hover:bg-white/10"
                >
                  Become a Member
                </PopupLink>
              </div>
            </div>
          </div>
        </div>
  
    </>
  );
}
