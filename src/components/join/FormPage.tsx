import Link from "next/link";
import type { ReactNode } from "react";

export function FormPage({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro: string; children: ReactNode }) {
  return (
    <div className="container-page py-10 sm:py-14">
      <div className="mx-auto max-w-2xl">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-black text-brand sm:text-4xl">{title}</h1>
        <p className="mt-3 text-lg leading-relaxed text-brand-muted">{intro}</p>
        <div className="panel mt-8 p-5 sm:p-8">{children}</div>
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
