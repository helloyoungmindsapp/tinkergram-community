import { PopupLink } from "@/components/join/Popups";
import { Logo } from "@/components/ui/Logo";
import { ArrowRight, Bulb } from "@/components/ui/glyphs";
import { MobileMenu } from "./MobileMenu";
import { NavLink } from "./NavLink";

/** Header links, in order: Home · What's Happening · Submit an Idea · Become a Member (the yellow CTA). */
export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/whats-happening/", label: "What's Happening" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-brand-line/70 bg-white/90 backdrop-blur-md supports-[backdrop-filter]:bg-white/80">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50 focus:rounded focus:bg-sun focus:px-3 focus:py-2 focus:font-bold">
        Skip to content
      </a>
      <div className="container-page flex h-[4.5rem] items-center justify-between gap-6 sm:h-20">
        <Logo withName />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <NavLink key={l.href} href={l.href}>
              {l.label}
            </NavLink>
          ))}
          <PopupLink kind="idea" href="/submit-idea/" className="btn ml-1 border-2 border-brand-line px-4 text-brand hover:-translate-y-0.5 hover:border-brand">
            <Bulb size={18} />
            Submit an Idea
          </PopupLink>
          <PopupLink kind="membership" href="/register/" className="btn-primary ml-2 px-6">
            Become a Member
            <ArrowRight size={16} />
          </PopupLink>
        </nav>
        <MobileMenu links={NAV_LINKS} />
      </div>
    </header>
  );
}
