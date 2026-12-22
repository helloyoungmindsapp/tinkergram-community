import Link from "next/link";
import type { ReactNode } from "react";
import { PopupLink } from "@/components/join/Popups";
import { Logo } from "@/components/ui/Logo";
import { Instagram } from "@/components/ui/glyphs";
import { siteConfig } from "@/config/site";
import { FooterBand } from "./FooterBand";

const LINK = "inline-flex min-h-9 items-center text-[13.5px] font-bold whitespace-nowrap text-white transition-colors hover:text-sun min-[360px]:text-[14px] min-[390px]:text-[15px] lg:min-h-8";
const NEW_TAB = <span className="sr-only"> (opens in a new tab)</span>;

/** One titled footer group. */
function Group({ title, className = "", children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <h2 className="tag text-[12px] text-sun">{title}</h2>
      {children}
    </div>
  );
}

/**
 * Black footer in groups with thin dividers. Phones: the logo, Explore beside Legal, then Contact and
 * Follow us. Wide screens: everything in one row of columns.
 */
export function SiteFooter() {
  const { parentOrganisation, contact, social } = siteConfig;
  return (
    <footer className="mt-auto">
      <FooterBand />

      <div className="bg-ink text-white">
        <div className="container-page py-5 sm:py-8 xl:grid xl:grid-cols-[minmax(0,1fr)_auto] xl:gap-10">
          <div className="pb-4 sm:flex sm:pb-5 sm:items-center sm:gap-6 xl:block xl:pb-0">
            <Logo withName light className="ml-1" />
            <p className="mt-2 max-w-xs text-[14px] leading-snug text-white/75 sm:mt-0 xl:mt-3">An open innovation and entrepreneurship community for school students.</p>
          </div>

          <div className="grid grid-cols-[auto_1fr] border-t border-white/25 sm:grid-cols-2 lg:grid-cols-[auto_auto_auto_auto] lg:justify-between lg:pt-6 xl:justify-normal xl:border-t-0 xl:pt-0">
            <nav aria-label="Explore" className="border-r border-white/25 py-3 pr-2.5 min-[360px]:pr-5 sm:py-4 lg:border-r-0 lg:py-0 lg:pr-8 xl:border-l xl:pl-8">
              <Group title="Explore">
                <ul className="mt-1">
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
              </Group>
            </nav>

            <nav aria-label="Legal" className="py-3 pl-2.5 min-[360px]:pl-5 sm:py-4 lg:border-l lg:border-white/25 lg:py-0 lg:px-8">
              <Group title="Legal">
                <ul className="mt-1">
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
              </Group>
            </nav>

            <Group title="Contact" className="col-span-2 border-t border-white/25 py-3 sm:col-span-1 sm:border-r sm:py-4 lg:border-t-0 lg:border-r-0 lg:border-l lg:px-8 lg:py-0">
              <ul className="mt-1 flex flex-wrap gap-x-6 sm:block">
                <li>
                  <a className={LINK} href={`mailto:${contact.email}`}>
                    {contact.email}
                  </a>
                </li>
                <li>
                  <a className={LINK} href={contact.phone.href}>
                    {contact.phone.label}
                  </a>
                </li>
                <li>
                  <a className={LINK} href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
                    WhatsApp us
                    {NEW_TAB}
                  </a>
                </li>
              </ul>
            </Group>

            <Group title="Follow us" className="col-span-2 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/25 pt-4 pb-1 sm:col-span-1 sm:block sm:py-4 sm:pl-5 lg:border-t-0 lg:border-l lg:py-0 lg:pl-8">
              {/* A slim box; the ::after area keeps it easy to tap (44px). */}
              <a
                className="relative inline-flex min-h-9 items-center gap-1.5 border-2 border-sun px-2 text-[14px] leading-none font-bold whitespace-nowrap text-white transition-colors after:absolute after:-inset-1.5 hover:bg-sun hover:text-ink min-[360px]:text-[15px] sm:mt-3"
                href={social.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Instagram size={18} className="shrink-0" />
                <span>
                  <span className="sr-only">Instagram: </span>
                  {social.instagram.handle}
                  {NEW_TAB}
                </span>
              </a>
            </Group>
          </div>
        </div>

        <div className="border-t border-white/25">
          <div className="container-page flex flex-wrap items-center justify-between gap-x-3 py-1.5 text-[12px] sm:py-2 sm:text-[13px] text-white/75">
            <p>© {new Date().getFullYear()} TinkerGram Community</p>
            <p>
              A community by{" "}
              <a href={parentOrganisation.url} className="inline-flex min-h-8 items-center font-bold text-white transition-colors hover:text-sun" target="_blank" rel="noopener noreferrer">
                {parentOrganisation.name}
                {NEW_TAB}
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
