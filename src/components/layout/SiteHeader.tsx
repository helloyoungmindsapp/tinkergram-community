import { PopupLink } from "@/components/join/Popups";
import { Logo } from "@/components/ui/Logo";
import { ArrowRight } from "@/components/ui/glyphs";
import { MobileMenu } from "./MobileMenu";
import { NavLink } from "./NavLink";

/** V1 navigation, kept minimal: Home, Activities, and Join Community as the yellow button. */
export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/activities/", label: "Activities" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#d8d9e7] bg-white/[0.97] backdrop-blur-md">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50 focus:rounded focus:bg-sun focus:px-3 focus:py-2 focus:font-bold">
        Skip to content
      </a>
      <div className="container-page flex h-[70px] items-center justify-between gap-3 sm:gap-6 md:h-[82px]">
        <Logo withName />
        <nav aria-label="Main" className="hidden h-full items-stretch gap-1 md:flex lg:gap-3">
          {NAV_LINKS.map((l) => (
            <NavLink key={l.href} href={l.href}>
              {l.label}
            </NavLink>
          ))}
          <PopupLink kind="membership" href="/register/" className="btn-primary ml-3 min-h-11 self-center px-[17px] py-3 whitespace-nowrap">
            Join Community
            <ArrowRight size={16} />
          </PopupLink>
        </nav>
        <MobileMenu links={NAV_LINKS} />
      </div>
    </header>
  );
}
