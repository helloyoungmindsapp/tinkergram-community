import Link from "next/link";
import { PopupLink } from "@/components/join/Popups";
import { Logo } from "@/components/ui/Logo";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  const { contact, parentOrganisation } = siteConfig;
  return (
    <footer className="mt-auto bg-white">
      {/* Invitation band */}
      <div className="container-page pt-14 sm:pt-20">
        <div className="bg-dots-light relative overflow-hidden rounded-[2rem] bg-brand px-6 py-10 text-white sm:px-12 sm:py-12">
          <div aria-hidden className="absolute -top-24 -right-24 h-44 w-44 rounded-full border-[22px] border-sun" />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <h2 className="font-display text-3xl leading-tight font-extrabold tracking-[-0.03em] sm:text-4xl">
                Got an idea that sounds a little silly?
              </h2>
              <p className="mt-3 max-w-xl text-lg leading-relaxed text-white/80">
                Those are often the best ones. Share it with TinkerGram, or join the community to take on every new challenge.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
              <PopupLink kind="idea" href="/submit-idea" className="btn-primary px-6 py-3 text-base">
                Submit a Silly Idea
              </PopupLink>
              <PopupLink
                kind="membership"
                href="/register"
                className="btn border-2 border-white/70 px-6 py-3 text-base text-white hover:-translate-y-0.5 hover:border-white hover:bg-white/10"
              >
                Become a Member
              </PopupLink>
            </div>
          </div>
        </div>
      </div>

      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo size="lg" />
          <p className="mt-5 text-[15px] leading-relaxed text-brand-muted">
            An open innovation and entrepreneurship community where school students explore, experiment and share
            ideas — however unusual.
          </p>
        </div>

        <div>
          <h2 className="text-[13px] font-extrabold uppercase tracking-[0.14em] text-brand">About TinkerGram</h2>
          <p className="mt-4 text-[15px] leading-relaxed text-brand-muted">
            Free to join. Members register through a parent or guardian, and our team confirms every registration with
            the family.
          </p>
        </div>

        <div>
          <h2 className="text-[13px] font-extrabold uppercase tracking-[0.14em] text-brand">Contact</h2>
          <p className="mt-4 text-[15px] text-brand-muted">
            {contact.email ? (
              <a className="link" href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
            ) : (
              "Contact details coming soon."
            )}
          </p>
          <ul className="mt-4 space-y-2.5 text-[15px] font-semibold">
            <li>
              <Link className="text-brand-muted transition-colors hover:text-brand hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4" href="/privacy">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link className="text-brand-muted transition-colors hover:text-brand hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4" href="/terms">
                Terms and Conditions
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-brand-line">
        <div className="container-page flex flex-col gap-2 py-6 text-sm text-brand-muted sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} TinkerGram Community</p>
          <p>
            A community by{" "}
            <a href={parentOrganisation.url} className="font-bold text-brand hover:underline hover:decoration-sun hover:decoration-2 hover:underline-offset-4" target="_blank" rel="noopener noreferrer">
              {parentOrganisation.name}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
