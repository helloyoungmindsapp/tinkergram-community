import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  const { contact, parentOrganisation } = siteConfig;
  return (
    <footer className="mt-auto border-t border-brand-line bg-brand-soft/60">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-[15px] leading-relaxed text-brand-muted">
            An open innovation and entrepreneurship community where school students explore, experiment and share
            ideas — however unusual.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-extrabold uppercase tracking-[0.12em] text-brand">About TinkerGram</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-brand-muted">
            Free to join. Members register through a parent or guardian, and every membership is verified before it
            becomes active.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-extrabold uppercase tracking-[0.12em] text-brand">Contact</h2>
          <p className="mt-3 text-[15px] text-brand-muted">
            {contact.email ? (
              <a className="link" href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
            ) : (
              "Contact details coming soon."
            )}
          </p>
          <ul className="mt-4 space-y-2 text-[15px]">
            <li>
              <Link className="text-brand-muted hover:text-brand hover:underline" href="/privacy">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link className="text-brand-muted hover:text-brand hover:underline" href="/terms">
                Terms and Conditions
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-brand-line/70">
        <div className="container-page flex flex-col gap-2 py-5 text-sm text-brand-muted sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} TinkerGram Community</p>
          <p>
            A community by{" "}
            <a href={parentOrganisation.url} className="font-bold text-brand hover:underline" target="_blank" rel="noopener noreferrer">
              {parentOrganisation.name}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
