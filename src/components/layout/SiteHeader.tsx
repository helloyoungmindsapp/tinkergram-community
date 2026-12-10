import { PopupLink } from "@/components/join/Popups";
import { Logo } from "@/components/ui/Logo";
import { ArrowRight } from "@/components/ui/glyphs";
import { MobileMenu } from "./MobileMenu";
import { NavLink } from "./NavLink";

/** Main sections. Home is the logo. Submit an Idea and Become a Member are the two actions on the right. */
export const NAV_LINKS = [
  { href: "/challenges/", label: "Challenges" },
  { href: "/ideas/", label: "Ideas" },
  { href: "/whats-happening/", label: "What's Happening" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-brand bg-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50 focus:rounded focus:bg-sun focus:px-3 focus:py-2 focus:font-bold">
        Skip to content
      </a>
      <div className="container-page flex h-[4.25rem] items-center justify-between gap-3 sm:h-[4.75rem] sm:gap-6">
        <Logo withName />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <NavLink key={l.href} href={l.href}>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <PopupLink kind="idea" href="/submit-idea/" className="btn-secondary min-h-11 px-4">
            Submit an Idea
          </PopupLink>
          <PopupLink kind="membership" href="/register/" className="btn-primary min-h-11 px-5">
            Become a Member
            <ArrowRight size={16} />
          </PopupLink>
        </div>
        <MobileMenu links={NAV_LINKS} />
      </div>
    </header>
  );
}
