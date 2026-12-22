import Link from "next/link";
import { PopupLink } from "@/components/join/Popups";
import { ContactLine } from "@/components/ui/ContactLine";
import { Logo } from "@/components/ui/Logo";
import { siteConfig } from "@/config/site";
import { FooterBand } from "./FooterBand";

const LINK = "inline-flex min-h-11 items-center font-display text-[16px] font-extrabold text-white [font-stretch:108%] underline decoration-transparent decoration-[3px] underline-offset-[6px] transition-colors hover:decoration-sun";

/**
 * Compact black footer: the logo and one line about TinkerGram, then Home, What's Happening, Become a
 * Member, Privacy Policy, Terms and Conditions and the official website, and the YoungMinds.app credit.
 */
export function SiteFooter() {
  const { parentOrganisation, url } = siteConfig;
  const site = url.replace(/^https?:\/\//, "");
  return (
    <footer className="mt-auto">
      <FooterBand />

      <div className="bg-ink text-white">
        <div className="container-page grid gap-8 py-10 sm:py-12 lg:grid-cols-[1fr_auto] lg:items-start lg:gap-16">
          <div className="min-w-0">
            <Logo withName light />
            <p className="mt-4 max-w-sm text-[16px] leading-relaxed text-white/80">
              An open innovation and entrepreneurship community for school students.
            </p>
            <ContactLine light instagram lead="Contact us" className="mt-4 max-w-md" />
          </div>
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-3 sm:gap-x-10">
              <li>
                <Link className={LINK} href="/">
                  Home
                </Link>
              </li>
              <li>
                <Link className={LINK} href="/whats-happening/">
                  What&apos;s Happening
                </Link>
              </li>
              <li>
                <PopupLink kind="membership" href="/register/" className={`${LINK} decoration-sun`}>
                  Become a Member
                </PopupLink>
              </li>
              <li>
                <Link className={LINK} href="/privacy/">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link className={LINK} href="/terms/">
                  Terms and Conditions
                </Link>
              </li>
              {/* The address can't wrap: its own row on phones. */}
              <li className="col-span-2 sm:col-span-1">
                <a className={LINK} href={`${url}/`}>
                  {site}
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="border-t-[3px] border-white/25">
          <div className="container-page flex flex-col gap-1 py-4 text-[14px] text-white/80 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} TinkerGram Community</p>
            <p>
              A community by{" "}
              <a href={parentOrganisation.url} className="inline-flex min-h-11 items-center font-bold text-white underline decoration-sun decoration-2 underline-offset-4 sm:min-h-0" target="_blank" rel="noopener noreferrer">
                {parentOrganisation.name}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
