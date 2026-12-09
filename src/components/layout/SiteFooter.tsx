import Link from "next/link";
import { PopupLink } from "@/components/join/Popups";
import { Logo } from "@/components/ui/Logo";
import { ArrowUpRightIcon, InstagramIcon } from "@/components/ui/icons";
import { siteConfig } from "@/config/site";

const HEADING = "text-[13px] font-extrabold uppercase tracking-[0.14em] text-brand";
const LINK =
  "inline-block py-0.5 text-[15px] font-semibold text-brand-muted transition-colors hover:text-brand hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4";
const LINK_SMALL = "transition-colors hover:text-brand hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4";

export function SiteFooter() {
  const { contact, parentOrganisation, social } = siteConfig;
  return (
    <footer className="mt-auto bg-white">
      {/* Invitation band */}
      <div className="container-page pt-14 sm:pt-20">
        <div className="bg-dots-light relative overflow-hidden rounded-[2rem] bg-brand px-6 py-10 text-white sm:px-12 sm:py-12">
          <div aria-hidden className="absolute -top-24 -right-24 h-44 w-44 rounded-full border-[22px] border-sun" />
          <div className="relative grid items-center gap-8 xl:grid-cols-[1.3fr_1fr]">
            <div>
              <h2 className="font-display text-3xl leading-tight font-extrabold tracking-[-0.005em] sm:text-4xl">
                Got an idea that sounds a little silly?
              </h2>
              <p className="mt-3 max-w-xl text-lg leading-relaxed text-white/80">
                Those are often the best ones. Share it with TinkerGram, or join the community to take on every new challenge.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row xl:justify-end">
              <PopupLink kind="idea" href="/submit-idea" className="btn-primary px-6 py-3 text-base whitespace-nowrap">
                Submit a Silly Idea
              </PopupLink>
              <PopupLink
                kind="membership"
                href="/register"
                className="btn border-2 border-white/70 px-6 py-3 text-base whitespace-nowrap text-white hover:-translate-y-0.5 hover:border-white hover:bg-white/10"
              >
                Become a Member
              </PopupLink>
            </div>
          </div>
        </div>
      </div>

      <div className="container-page grid gap-12 pt-16 pb-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1.2fr] lg:gap-16">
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
            <li>
              <Link className={LINK} href="/">
                Home
              </Link>
            </li>
            <li>
              <Link className={LINK} href="/#challenges">
                Challenges
              </Link>
            </li>
            <li>
              <PopupLink kind="membership" href="/register" className={LINK}>
                Become a Member
              </PopupLink>
            </li>
          </ul>
        </nav>

        {/* Follow */}
        <div>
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
              <Link className={LINK_SMALL} href="/privacy">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link className={LINK_SMALL} href="/terms">
                Terms and Conditions
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
