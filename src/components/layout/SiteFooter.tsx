import Link from "next/link";
import { PopupLink } from "@/components/join/Popups";
import { Logo } from "@/components/ui/Logo";
import { InstagramIcon } from "@/components/ui/icons";
import { siteConfig } from "@/config/site";
import { experiences } from "@/content/experiences";
import { FooterBand } from "./FooterBand";

const HEADING = "mt-1 mb-[15px] text-[10px] font-black tracking-[1.7px] text-sun uppercase";
const LINK = "inline-block py-[5px] text-[13px] text-white/[0.82] transition-colors hover:text-sun focus-visible:outline-2 focus-visible:outline-sun";

const EXPLORE = [
  { href: "/", label: "Home" },
  { href: "/activities/", label: "Activities" },
  { href: "/activities/#challenges", label: "Challenges" },
  { href: "/activities/#workshops", label: "Workshops" },
  { href: "/activities/#events", label: "Events" },
];

const SPACES = experiences.filter((e) => e.audience);

/** Footer in the approved V1 design: brand, Instagram card and three link columns on deep indigo. */
export function SiteFooter() {
  const { contact, parentOrganisation, social } = siteConfig;
  return (
    <footer className="mt-auto">
      <FooterBand />

      <div className="bg-brand-deep pt-12 pb-6 text-white">
        <div className="container-page">
          <div className="grid grid-cols-1 gap-6 min-[421px]:grid-cols-2 min-[421px]:gap-[34px] md:grid-cols-[1.3fr_1fr_1fr] lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
            {/* Brand */}
            <div className="min-w-0 min-[421px]:col-span-2 md:col-span-1 md:row-span-2 lg:row-span-1">
              <Logo withName light />
              <p className="mt-[17px] max-w-[290px] text-[13px] leading-relaxed text-white/[0.72]">
                An open innovation and entrepreneurship community for school students.
              </p>
              <a
                href={social.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-[18px] flex w-full max-w-[330px] items-center gap-[11px] rounded-[12px] border border-white/30 bg-white/[0.055] px-3 py-[11px] transition-[border-color,background-color,transform] hover:-translate-y-0.5 hover:border-sun hover:bg-white/10 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-sun"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-[9px] bg-sun text-brand-deep">
                  <InstagramIcon size={21} />
                </span>
                <span className="flex min-w-0 flex-col leading-tight">
                  <strong className="text-[12px]">Follow us on Instagram</strong>
                  <small className="mt-[3px] truncate text-[10px] text-white/[0.72]">{social.instagram.handle}</small>
                </span>
                <span aria-hidden className="ml-auto text-xl text-sun">
                  ↗
                </span>
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              <a
                href={parentOrganisation.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-[13px] inline-block text-[12px] text-white/75 hover:text-white"
              >
                An initiative by <strong className="text-sun">{parentOrganisation.name}</strong> ↗
              </a>
              {contact.email && (
                <p className="mt-3 text-[12px]">
                  <a className="font-bold text-white underline decoration-sun decoration-2 underline-offset-4" href={`mailto:${contact.email}`}>
                    {contact.email}
                  </a>
                </p>
              )}
            </div>

            <nav aria-labelledby="footer-explore" className="min-w-0">
              <h2 id="footer-explore" className={HEADING}>
                Explore
              </h2>
              <ul>
                {EXPLORE.map((l) => (
                  <li key={l.href}>
                    <Link className={LINK} href={l.href}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-labelledby="footer-community" className="min-w-0">
              <h2 id="footer-community" className={HEADING}>
                Community
              </h2>
              <ul>
                <li>
                  <PopupLink kind="membership" href="/register/" className={LINK}>
                    Join Community
                  </PopupLink>
                </li>
                {SPACES.map((e) => (
                  <li key={e.slug}>
                    <Link className={LINK} href={e.href}>
                      {e.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <PopupLink kind="idea" href="/submit-idea/" className={LINK}>
                    Submit an Idea
                  </PopupLink>
                </li>
              </ul>
            </nav>

            <nav aria-labelledby="footer-info" className="min-w-0 md:col-start-2 md:col-end-4 lg:col-auto">
              <h2 id="footer-info" className={HEADING}>
                Information
              </h2>
              <ul>
                <li>
                  <Link className={LINK} href="/privacy/">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link className={LINK} href="/terms/">
                    Terms &amp; Conditions
                  </Link>
                </li>
                <li>
                  <Link className={LINK} href="/register/">
                    Guardian approval
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          <div className="mt-[38px] flex flex-col gap-2 border-t border-white/[0.16] pt-[18px] text-[11px] text-white/55 sm:flex-row sm:justify-between sm:gap-[18px]">
            <p>© {new Date().getFullYear()} TinkerGram Community</p>
            <p>Free to join · Built for curious minds</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
