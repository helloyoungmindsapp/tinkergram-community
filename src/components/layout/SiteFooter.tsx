import Link from "next/link";
import { PopupLink } from "@/components/join/Popups";
import { Logo } from "@/components/ui/Logo";
import { ArrowUpRightIcon, InstagramIcon } from "@/components/ui/icons";
import { siteConfig } from "@/config/site";
import { FooterBand } from "./FooterBand";

const HEADING = "text-[13px] font-extrabold uppercase tracking-[0.14em] text-brand";
const LINK =
  "inline-block py-0.5 text-[15px] font-semibold text-brand-muted transition-colors hover:text-brand hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4";
const LINK_SMALL = "transition-colors hover:text-brand hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4";

export function SiteFooter() {
  const { contact, parentOrganisation, social } = siteConfig;
  return (
    <footer className="mt-auto bg-white">
      <FooterBand />

      <div className="container-page grid gap-12 pt-16 pb-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.1fr_1.2fr] lg:gap-12">
        {/* Brand */}
        <div className="max-w-sm sm:col-span-2 lg:col-span-1">
          <Logo size="lg" withName />
          <p className="mt-6 text-[15px] leading-7 text-brand-muted">
            An open innovation and entrepreneurship community where school students explore, experiment and share
            ideas — however unusual.
          </p>
        </div>

        {/* Explore */}
        <nav aria-labelledby="footer-explore">
          <h2 id="footer-explore" className={HEADING}>
            Explore
          </h2>
          <ul className="mt-5 space-y-3.5">
            {[
              { href: "/", label: "Home" },
              { href: "/whats-happening/", label: "What's Happening" },
              { href: "/challenges/", label: "Challenges" },
              { href: "/ideas/", label: "Ideas from the community" },
            ].map((l) => (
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

        {/* Parents */}
        <nav aria-labelledby="footer-parents">
          <h2 id="footer-parents" className={HEADING}>
            Parents &amp; guardians
          </h2>
          <ul className="mt-5 space-y-3.5">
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

        {/* Follow */}
        <div className="sm:col-span-2 lg:col-span-1">
          <h2 className={HEADING}>Follow us</h2>
          <a
            href={social.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-5 inline-flex items-center gap-3 rounded-full border-2 border-brand-line bg-white py-2 pr-5 pl-2 font-bold text-brand transition-[border-color,transform,box-shadow] hover:-translate-y-0.5 hover:border-brand hover:shadow-[0_6px_16px_-8px_rgb(63_64_140/0.45)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sun text-brand">
              <InstagramIcon size={20} />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-[15px]">{social.instagram.handle}</span>
              <span className="text-xs font-semibold text-brand-muted">Instagram</span>
            </span>
            <ArrowUpRightIcon size={16} className="ml-1 text-brand-muted transition-colors group-hover:text-brand" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          {contact.email && (
            <p className="mt-5 text-[15px] text-brand-muted">
              <a className="link" href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-brand-line bg-paper">
        <div className="container-page flex flex-col gap-4 py-6 text-sm leading-6 text-brand-muted lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-x-2">
            <p>© {new Date().getFullYear()} TinkerGram Community</p>
            <span aria-hidden className="hidden text-brand-line sm:inline">
              •
            </span>
            <p>
              A community by{" "}
              <a href={parentOrganisation.url} className="font-bold text-brand hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4" target="_blank" rel="noopener noreferrer">
                {parentOrganisation.name}
              </a>
            </p>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 font-semibold">
            <li>
              <Link className={LINK_SMALL} href="/privacy/">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link className={LINK_SMALL} href="/terms/">
                Terms and Conditions
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
