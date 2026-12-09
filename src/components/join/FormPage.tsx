import Link from "next/link";
import type { ReactNode } from "react";

export function FormPage({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro: string; children: ReactNode }) {
  return (
    <div className="container-page py-10 sm:py-14">
      <div className="mx-auto max-w-2xl">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold tracking-[-0.005em] text-brand sm:text-5xl">{title}</h1>
        <p className="mt-3 text-lg leading-relaxed text-brand-muted">{intro}</p>
        <div className="panel mt-8 p-5 shadow-[0_24px_50px_-36px_rgba(36,37,90,0.5)] sm:p-9">{children}</div>
      </div>
    </div>
  );
}

export function ExploreLink({ children }: { children: ReactNode }) {
  return (
    <Link href="/#challenges" className="btn-indigo px-6 py-3 text-base">
      {children}
    </Link>
  );
}
