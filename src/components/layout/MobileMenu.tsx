"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PopupLink } from "@/components/join/Popups";
import { ArrowRight, Bulb } from "@/components/ui/glyphs";
import { useIsCurrent } from "./NavLink";

function MenuLink({ href, label, onClick }: { href: string; label: string; onClick: () => void }) {
  const current = useIsCurrent(href);
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={current ? "page" : undefined}
      className="flex min-h-14 items-center justify-between border-b border-brand-line/70 px-1 py-3 font-display text-xl font-bold text-brand"
    >
      <span className="flex items-center gap-3">
        <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${current ? "bg-sun" : "bg-transparent"}`} />
        {label}
      </span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M9 6l6 6-6 6" />
      </svg>
    </Link>
  );
}

/** Phone and tablet navigation: the same four destinations as the desktop header. */
export function MobileMenu({ links }: { links: readonly { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  // Close when the page changes, and on Escape.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="flex items-center gap-2 lg:hidden">
      {!open && (
        <PopupLink kind="membership" href="/register/" className="btn-primary hidden min-h-10 min-[360px]:inline-flex px-4 py-2 text-sm whitespace-nowrap">
          Join free
        </PopupLink>
      )}
      <button
        ref={buttonRef}
        type="button"
        className="grid h-11 w-11 place-items-center rounded-full border border-brand-line text-brand transition-colors hover:bg-brand-soft focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
        </svg>
      </button>
      {open && (
        <div id="mobile-menu" className="absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] animate-drop overflow-y-auto border-b border-brand-line bg-white shadow-xl shadow-brand/10">
          <nav aria-label="Mobile" className="container-page flex flex-col py-3">
            {links.map((l) => (
              <MenuLink key={l.href} href={l.href} label={l.label} onClick={close} />
            ))}
            <div className="mt-5 grid gap-3 pb-4 sm:grid-cols-2">
              <PopupLink kind="idea" href="/submit-idea/" onOpen={close} className="btn-secondary w-full py-3 text-base">
                <Bulb size={20} />
                Submit an Idea
              </PopupLink>
              <PopupLink kind="membership" href="/register/" onOpen={close} className="btn-primary w-full py-3 text-base">
                Become a Member
                <ArrowRight size={18} />
              </PopupLink>
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
