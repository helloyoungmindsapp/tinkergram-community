import Link from "next/link";
import { PopupLink } from "@/components/join/Popups";
import { Logo } from "@/components/ui/Logo";
import { MobileMenu } from "./MobileMenu";

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/#challenges", label: "Challenges" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-brand-line/70 bg-white/90 backdrop-blur-md supports-[backdrop-filter]:bg-white/80">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-sun focus:px-3 focus:py-2 focus:font-bold">
        Skip to content
      </a>
      <div className="container-page flex h-[4.5rem] items-center justify-between gap-6 sm:h-20">
        <Logo withName />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="btn-ghost">
              {l.label}
            </Link>
          ))}
          <PopupLink kind="idea" href="/submit-idea" className="btn-ghost">
            Submit an Idea
          </PopupLink>
          <PopupLink kind="membership" href="/register" className="btn-primary ml-3 px-6">
            Become a Member
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </PopupLink>
        </nav>
        <MobileMenu links={NAV_LINKS} />
      </div>
    </header>
  );
}
