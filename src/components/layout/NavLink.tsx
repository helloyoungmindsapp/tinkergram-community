"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { PopupLink, type PopupKind } from "@/components/join/Popups";

/** True when `href` is the current section (Home only on the homepage itself). */
export function useIsCurrent(href: string): boolean {
  const path = usePathname() ?? "/";
  const norm = (p: string) => (p.length > 1 ? p.replace(/\/$/, "") : p);
  const here = norm(path);
  const target = norm(href);
  return target === "/" ? here === "/" : here === target || here.startsWith(`${target}/`);
}

const navClass = (current: boolean) =>
  `relative inline-flex h-full items-center px-3 text-[14px] font-extrabold whitespace-nowrap transition-colors after:absolute after:inset-x-3 after:bottom-0 after:h-1 after:rounded-t-[4px] after:transition-colors ${current ? "text-brand after:bg-sun" : "text-brand-deep hover:text-brand after:bg-transparent hover:after:bg-brand-line"}`;

/** Desktop header link: a yellow bar under the current section. */
export function NavLink({ href, children }: { href: string; children: ReactNode }) {
  const current = useIsCurrent(href);
  return (
    <Link href={href} aria-current={current ? "page" : undefined} className={navClass(current)}>
      {children}
    </Link>
  );
}

/** A header link that opens a form popup (falls back to the page), styled like the other links. */
export function NavPopupLink({ kind, href, children }: { kind: PopupKind; href: string; children: ReactNode }) {
  const current = useIsCurrent(href);
  return (
    <PopupLink kind={kind} href={href} className={navClass(current)}>
      {children}
    </PopupLink>
  );
}
