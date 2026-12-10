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

/** Desktop header link with a yellow underline for the current section. */
export function NavLink({ href, children }: { href: string; children: ReactNode }) {
  const current = useIsCurrent(href);
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={`btn-ghost relative ${current ? "after:absolute after:inset-x-3 after:bottom-1 after:h-[3px] after:rounded-full after:bg-sun" : ""}`}
    >
      {children}
    </Link>
  );
}
