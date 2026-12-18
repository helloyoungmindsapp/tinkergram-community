import { PopupLink } from "@/components/join/Popups";
import { Logo } from "@/components/ui/Logo";
import { ArrowRight } from "@/components/ui/glyphs";
import { MobileMenu } from "./MobileMenu";
import { NavLink } from "./NavLink";

/**
 * The header carries only: the logo, Home, What's Happening, and Become a Member (the yellow button).
 * Everything else is reached from the page itself. Keep it that way.
 */
export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/whats-happening/", label: "What's Happening" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-[3px] border-ink bg-paper">
      <a href="#main" className="btn-primary sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-4 focus:z-50">
        Skip to content
      </a>
      <div className="container-page flex h-[60px] items-center justify-between gap-2 min-[360px]:gap-3 lg:h-[68px] lg:gap-6">
        <Logo withName />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <NavLink key={l.href} href={l.href}>
              {l.label}
            </NavLink>
          ))}
          <PopupLink kind="membership" href="/register/" className="btn-primary ml-4 min-h-12 px-5 whitespace-nowrap">
            Become a Member
            <ArrowRight size={17} />
          </PopupLink>
        </nav>
        <MobileMenu links={NAV_LINKS} />
      </div>
    </header>
  );
}
