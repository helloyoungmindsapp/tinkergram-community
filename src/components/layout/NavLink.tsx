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

/** Desktop header link: a yellow bar under the current section. */
export function NavLink({ href, children }: { href: string; children: ReactNode }) {
  const current = useIsCurrent(href);
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={`relative inline-flex min-h-11 items-center px-3.5 text-[15.5px] font-extrabold text-brand transition-colors hover:text-brand-night after:absolute after:inset-x-3.5 after:-bottom-[15px] after:h-1 after:rounded-t-sm after:transition-colors ${current ? "after:bg-sun" : "after:bg-transparent hover:after:bg-brand-line"}`}
    >
      {children}
    </Link>
  );
}
