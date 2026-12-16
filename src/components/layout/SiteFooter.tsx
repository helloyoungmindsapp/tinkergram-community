import Link from "next/link";
import { PopupLink } from "@/components/join/Popups";
import { Logo } from "@/components/ui/Logo";
import { Ruler } from "@/components/ui/Kit";
import { ArrowUpRightIcon, InstagramIcon } from "@/components/ui/icons";
import { siteConfig } from "@/config/site";
import { experiences } from "@/content/experiences";
import { FooterBand } from "./FooterBand";

const HEADING = "tag text-sun";
const LINK = "inline-flex min-h-8 items-center py-0.5 text-[15px] font-semibold text-white/75 transition-colors hover:text-white hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4";

const EXPLORE = [
  { href: "/activities/", label: "Activities" },
  { href: "/activities/#challenges", label: "Challenges" },
  { href: "/activities/#workshops", label: "Workshops" },
  { href: "/activities/#events", label: "Events" },
];

const SPACES = experiences.filter((e) => e.audience);

export function SiteFooter() {
  const { contact, parentOrganisation, social } = siteConfig;
  return (
    <footer className="mt-auto">
      <FooterBand />

      <div className="bg-grid-light bg-brand-night text-white">
        <Ruler light />
        <div className="container-page grid grid-cols-2 gap-x-6 gap-y-7 py-8 sm:grid-cols-3 sm:py-10 lg:grid-cols-[1.45fr_1fr_1fr_1.15fr] lg:gap-10 lg:py-12">
          {/* Brand and motto */}
          <div className="col-span-2 min-w-0 sm:col-span-3 lg:col-span-1">
            <Logo withName light />
            <p className="h-display mt-4 text-[1.45rem] leading-tight sm:text-[1.6rem] lg:mt-5">
              No idea is a <span className="hl text-brand-night">bad idea.</span>
            </p>
            <p className="mt-2 max-w-xs text-sm leading-6 text-white/65">
              An open innovation and entrepreneurship community for school students.
            </p>
          </div>

          <nav aria-labelledby="footer-explore">
            <h2 id="footer-explore" className={HEADING}>
              Explore
            </h2>
            <ul className="mt-3">
              <li>
                <Link className={LINK} href="/">
                  Home
                </Link>
              </li>
              {EXPLORE.map((l) => (
                <li key={l.href}>
                  <Link className={LINK} href={l.href}>
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <PopupLink kind="idea" href="/submit-idea/" className={LINK}>
                  Submit an Idea
                </PopupLink>
              </li>
              <li>
                <PopupLink kind="membership" href="/register/" className={LINK}>
                  Join Community
                </PopupLink>
              </li>
            </ul>
          </nav>

          <nav aria-labelledby="footer-spaces">
            <h2 id="footer-spaces" className={HEADING}>
              Community spaces
            </h2>
            <ul className="mt-3">
              {SPACES.map((e) => (
                <li key={e.slug}>
                  <Link className={LINK} href={e.href}>
                    {e.name}
                  </Link>
                </li>
              ))}
            </ul>
            <h2 id="footer-parents" className={`${HEADING} mt-6`}>
              Parents &amp; guardians
            </h2>
            <ul className="mt-3">
              <li>
                <Link className={LINK} href="/register/">
                  Registering a student
                </Link>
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
            </ul>
          </nav>

          <div className="col-span-2 sm:col-span-1">
            <h2 className={HEADING}>Follow us</h2>
            <a
              href={social.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-3 flex max-w-xs items-center gap-3 rounded-[10px] border-2 border-white/25 p-2.5 transition-colors hover:border-sun focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-sun"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-md bg-sun text-brand-night">
                <InstagramIcon size={19} />
              </span>
              <span className="min-w-0 flex-1 truncate text-[15px] font-bold">{social.instagram.handle}</span>
              <ArrowUpRightIcon size={17} className="text-white/60 transition-colors group-hover:text-sun" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
            {contact.email && (
              <p className="mt-3 text-sm">
                <a className="font-bold text-white underline decoration-sun decoration-2 underline-offset-4" href={`mailto:${contact.email}`}>
                  {contact.email}
                </a>
              </p>
            )}
          </div>
        </div>

        <div className="border-t border-white/15">
          <div className="container-page flex flex-col gap-1.5 py-3.5 text-[13px] text-white/60 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} TinkerGram Community · A community by{" "}
              <a href={parentOrganisation.url} className="font-bold text-white hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4" target="_blank" rel="noopener noreferrer">
                {parentOrganisation.name}
              </a>
            </p>
            <ul className="hidden flex-wrap gap-x-5 gap-y-1 font-semibold sm:flex">
              <li>
                <Link className="hover:text-white" href="/privacy/">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link className="hover:text-white" href="/terms/">
                  Terms and Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
