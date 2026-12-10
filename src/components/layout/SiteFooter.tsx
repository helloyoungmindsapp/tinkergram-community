import Link from "next/link";
import { PopupLink } from "@/components/join/Popups";
import { Logo } from "@/components/ui/Logo";
import { Ruler } from "@/components/ui/Kit";
import { ArrowUpRightIcon, InstagramIcon } from "@/components/ui/icons";
import { siteConfig } from "@/config/site";
import { FooterBand } from "./FooterBand";

const HEADING = "tag text-sun";
const LINK = "inline-flex min-h-9 items-center text-[15.5px] font-semibold text-white/75 transition-colors hover:text-white hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4";

const EXPLORE = [
  { href: "/challenges/", label: "Challenges" },
  { href: "/ideas/", label: "Ideas from the community" },
  { href: "/whats-happening/", label: "What's Happening" },
];

export function SiteFooter() {
  const { contact, parentOrganisation, social } = siteConfig;
  return (
    <footer className="mt-auto">
      <FooterBand />

      <div className="bg-grid-light bg-brand-night text-white">
        <Ruler light />
        <div className="container-page pt-14 pb-12 sm:pt-20">
          {/* Motto */}
          <p className="h-display max-w-4xl text-[2.6rem] leading-[0.98] sm:text-6xl lg:text-[4.5rem]">
            No idea is a <span className="hl text-brand-night">bad idea.</span>
          </p>

          <div className="mt-14 grid grid-cols-1 gap-12 border-t border-white/15 pt-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
            <div className="min-w-0 max-w-sm sm:col-span-2 lg:col-span-1">
              <Logo size="lg" withName light />
              <p className="mt-6 text-[15.5px] leading-7 text-white/70">
                An open innovation and entrepreneurship community where school students explore, experiment and share ideas,
                however unusual.
              </p>
            </div>

            <nav aria-labelledby="footer-explore">
              <h2 id="footer-explore" className={HEADING}>
                Explore
              </h2>
              <ul className="mt-5 space-y-1.5">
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
                    Become a Member
                  </PopupLink>
                </li>
              </ul>
            </nav>

            <nav aria-labelledby="footer-parents">
              <h2 id="footer-parents" className={HEADING}>
                Parents &amp; guardians
              </h2>
              <ul className="mt-5 space-y-1.5">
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

            <div className="sm:col-span-2 lg:col-span-1">
              <h2 className={HEADING}>Follow us</h2>
              <a
                href={social.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-5 flex items-center gap-3 rounded-[10px] border-2 border-white/25 p-3 transition-colors hover:border-sun focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-sun"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-sun text-brand-night">
                  <InstagramIcon size={22} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col leading-tight">
                  <span className="truncate font-bold">{social.instagram.handle}</span>
                  <span className="text-sm text-white/60">News, events and ideas</span>
                </span>
                <ArrowUpRightIcon size={18} className="text-white/60 transition-colors group-hover:text-sun" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              {contact.email && (
                <p className="mt-5 text-[15px]">
                  <a className="font-bold text-white underline decoration-sun decoration-2 underline-offset-4" href={`mailto:${contact.email}`}>
                    {contact.email}
                  </a>
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-white/15">
          <div className="container-page flex flex-col gap-3 py-6 text-sm text-white/60 lg:flex-row lg:items-center lg:justify-between">
            <p>
              © {new Date().getFullYear()} TinkerGram Community · A community by{" "}
              <a href={parentOrganisation.url} className="font-bold text-white hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4" target="_blank" rel="noopener noreferrer">
                {parentOrganisation.name}
              </a>
            </p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 font-semibold">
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
