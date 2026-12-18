"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** True when `href` is the current section (Home only on the homepage itself). */
export function useIsCurrent(href: string): boolean {
  const path = usePathname() ?? "/";
  const norm = (p: string) => (p.length > 1 ? p.replace(/\/$/, "") : p);
  const here = norm(path);
  const target = norm(href);
  return target === "/" ? here === "/" : here === target || here.startsWith(`${target}/`);
}

/** Desktop header link: the current page sits on a yellow block with a black outline. */
export function NavLink({ href, children }: { href: string; children: ReactNode }) {
  const current = useIsCurrent(href);
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={`inline-flex min-h-12 items-center border-[3px] px-3.5 font-display text-[16px] font-extrabold whitespace-nowrap text-ink [font-stretch:108%] transition-colors ${current ? "border-ink bg-sun" : "border-transparent hover:border-ink hover:bg-white"}`}
    >
      {children}
    </Link>
  );
}
