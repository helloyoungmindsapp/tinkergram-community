import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { MobileMenu } from "./MobileMenu";

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/#challenges", label: "Challenges" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-brand-line/70 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-sun focus:px-3 focus:py-2 focus:font-bold">
        Skip to content
      </a>
      <div className="container-page flex h-[4.5rem] items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="btn-ghost font-bold">
              {l.label}
            </Link>
          ))}
          <span className="mx-2 h-6 w-px bg-brand-line" aria-hidden />
          <Link href="/login" className="btn-ghost">
            Login
          </Link>
          <Link href="/register" className="btn-primary ml-1">
            Join Community
          </Link>
        </nav>
        <MobileMenu links={NAV_LINKS} />
      </div>
    </header>
  );
}
