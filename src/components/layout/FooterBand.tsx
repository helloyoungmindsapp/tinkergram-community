"use client";

import { usePathname } from "next/navigation";
import { PopupLink } from "@/components/join/Popups";
import { ArrowRight } from "@/components/ui/glyphs";
import { Sticker, TapeStrip } from "@/components/ui/Kit";
import { experiences } from "@/content/experiences";

const OWN_INVITATION = ["/", "/register/", ...experiences.map((e) => e.href).filter((h) => h !== "/challenges/")];

/** The membership invitation above the footer. Skipped on pages that already end with their own. */
export function FooterBand() {
  const path = usePathname() ?? "/";
  const norm = (p: string) => (p.endsWith("/") ? p : `${p}/`);
  if (OWN_INVITATION.some((p) => (p === "/" ? path === "/" : norm(path).startsWith(p)))) return null;
  return (
    <section aria-labelledby="band-join" className="border-t-[3px] border-ink bg-sun">
      <TapeStrip />
      <div className="container-page grid items-center gap-7 py-12 sm:py-14 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <Sticker tone="white" tilt={-3} className="text-[14px] uppercase">
            Free to join
          </Sticker>
          <h2 id="band-join" className="h-display mt-4 text-[2.4rem] text-ink sm:text-[3.2rem]">
            Got ideas? Join the community.
          </h2>
          <p className="mt-3 max-w-xl text-[18px] leading-relaxed font-semibold text-ink/85">Members hear first about new challenges, workshops and meetups.</p>
        </div>
        <div className="lg:justify-self-end">
          <PopupLink kind="membership" href="/register/" className="btn-indigo w-full [--btn-shadow:var(--color-ink)] px-7 py-3.5 text-[18px] whitespace-nowrap sm:w-auto">
            Become a Member
            <ArrowRight size={19} />
          </PopupLink>
        </div>
      </div>
    </section>
  );
}
