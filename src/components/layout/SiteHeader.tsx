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
    <header className="sticky top-0 z-40 border-b-2 border-brand bg-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50 focus:rounded focus:bg-sun focus:px-3 focus:py-2 focus:font-bold">
        Skip to content
      </a>
      <div className="container-page flex h-[4.25rem] items-center justify-between gap-3 sm:h-[4.5rem] sm:gap-6">
        <Logo withName />
        <nav aria-label="Main" className="hidden items-center md:flex">
          {NAV_LINKS.map((l) => (
            <NavLink key={l.href} href={l.href}>
              {l.label}
            </NavLink>
          ))}
          <PopupLink kind="membership" href="/register/" className="btn-primary ml-4 min-h-11 px-5 whitespace-nowrap">
            Join Community
            <ArrowRight size={16} />
          </PopupLink>
        </nav>
        <MobileMenu links={NAV_LINKS} />
      </div>
    </header>
  );
}
