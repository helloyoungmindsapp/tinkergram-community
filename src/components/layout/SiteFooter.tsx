import Link from "next/link";
import { PopupLink } from "@/components/join/Popups";
import { Logo } from "@/components/ui/Logo";
import { ArrowUpRightIcon, InstagramIcon } from "@/components/ui/icons";
import { siteConfig } from "@/config/site";
import { FooterBand } from "./FooterBand";

const LINK = "inline-flex min-h-11 items-center font-display text-[17px] font-extrabold text-white [font-stretch:108%] underline decoration-transparent decoration-[3px] underline-offset-[6px] transition-colors hover:decoration-sun";

/**
 * Black footer with the motto set huge in outlined yellow letters, then the few links that matter:
 * Home, What's Happening, Become a Member, Privacy, Terms, contact and Instagram, and the YoungMinds.app credit.
 */
export function SiteFooter() {
  const { contact, parentOrganisation, social } = siteConfig;
  return (
    <footer className="mt-auto">
      <FooterBand />

      <div className="bg-ink text-white">
        <div className="container-page pt-12 pb-8 sm:pt-16">
          <p
            className="font-display text-[clamp(2.6rem,12.5vw,7.25rem)] leading-[0.92] font-black tracking-[-0.01em] text-transparent uppercase [font-stretch:118%] [-webkit-text-stroke:2px_var(--color-sun)] sm:[-webkit-text-stroke:3px_var(--color-sun)]"
          >
            <span className="block sm:inline">No idea </span>
            <span className="block sm:inline">is a </span>
            <span className="block text-sun sm:mt-1">bad idea.</span>
          </p>

          <div className="mt-12 grid gap-10 border-t-[3px] border-white/25 pt-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr] lg:gap-12">
            <div className="min-w-0">
              <Logo withName light />
              <p className="mt-4 max-w-xs text-[16px] leading-relaxed text-white/80">
                An open innovation and entrepreneurship community for school students.
              </p>
            </div>

            <nav aria-labelledby="footer-explore">
              <h2 id="footer-explore" className="tag text-sun">
                Explore
              </h2>
              <ul className="mt-3">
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
                  <PopupLink kind="membership" href="/register/" className={LINK}>
                    Become a Member
                  </PopupLink>
                </li>
              </ul>
            </nav>

            <nav aria-labelledby="footer-legal">
              <h2 id="footer-legal" className="tag text-sun">
                The small print
              </h2>
              <ul className="mt-3">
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
              </ul>
            </nav>

            <div>
              <h2 className="tag text-sun">Say hello</h2>
              <a
                href={social.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-4 flex max-w-xs items-center gap-3 border-[3px] border-white p-2.5 transition-colors hover:border-sun"
              >
                <span className="grid size-10 shrink-0 place-items-center border-2 border-ink bg-sun text-ink">
                  <InstagramIcon size={20} />
                </span>
                <span className="min-w-0 flex-1 truncate text-[16px] font-bold">{social.instagram.handle}</span>
                <ArrowUpRightIcon size={18} className="transition-colors group-hover:text-sun" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              {contact.email && (
                <p className="mt-4 text-[16px]">
                  <a className="inline-flex min-h-11 items-center font-bold text-white underline decoration-sun decoration-[3px] underline-offset-4" href={`mailto:${contact.email}`}>
                    {contact.email}
                  </a>
                </p>
              )}
            </div>
          </div>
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
