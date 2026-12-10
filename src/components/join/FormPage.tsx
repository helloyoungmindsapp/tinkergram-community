import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Full-page form layout (/register, /submit-idea): title, then the form card, with an optional side panel of
 * guidance. On phones the guidance follows the form, so the form is the first thing on screen.
 */
export function FormPage({
  eyebrow,
  title,
  intro,
  children,
  aside,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="relative">
      <div aria-hidden className="bg-dots absolute inset-x-0 top-0 h-72 [mask-image:linear-gradient(to_bottom,black,transparent)] opacity-60" />
      <div className="container-page relative py-10 sm:py-14">
        <div className={aside ? "grid gap-8 lg:grid-cols-[1fr_22rem] lg:gap-12" : "mx-auto max-w-2xl"}>
          <div className="min-w-0">
            <p className="chip">
              <span aria-hidden className="h-2 w-2 rounded-full bg-sun ring-2 ring-sun/30" />
              {eyebrow}
            </p>
            <h1 className="mt-4 font-display text-4xl font-extrabold tracking-[-0.005em] text-brand sm:text-5xl">{title}</h1>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed text-brand-muted">{intro}</p>
            <div className="panel mt-8 p-5 shadow-[0_24px_50px_-36px_rgba(36,37,90,0.5)] sm:p-9">{children}</div>
          </div>
          {aside && <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start lg:pt-[7.5rem]">{aside}</aside>}
        </div>
      </div>
    </div>
  );
}

/** A side-panel card for FormPage. */
export function AsideCard({ title, children, tone = "plain" }: { title: string; children: ReactNode; tone?: "plain" | "brand" }) {
  return (
    <div className={tone === "brand" ? "rounded-2xl bg-brand p-6 text-white" : "panel p-6"}>
      <h2 className={`text-[13px] font-extrabold tracking-[0.14em] uppercase ${tone === "brand" ? "text-sun" : "text-brand-muted"}`}>{title}</h2>
      <div className="mt-4">{children}</div>
    </div>
  );
}

export function ExploreLink({ children }: { children: ReactNode }) {
  return (
    <Link href="/challenges/" className="btn-indigo px-6 py-3 text-base">
      {children}
    </Link>
  );
}
