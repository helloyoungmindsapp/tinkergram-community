"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PopupLink } from "@/components/join/Popups";

export function MobileMenu({ links }: { links: readonly { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Links close the menu on click; Escape closes it too.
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
    <div className="flex items-center gap-2 md:hidden">
      {!open && (
        <PopupLink kind="membership" href="/register" className="btn-primary min-h-10 px-4 py-2 text-sm">
          Join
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
        <div id="mobile-menu" className="absolute inset-x-0 top-full animate-drop border-b border-brand-line bg-white shadow-xl shadow-brand/10">
          <nav aria-label="Mobile" className="container-page flex flex-col py-3">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={close}
                className="flex items-center justify-between border-b border-brand-line/70 px-1 py-4 font-display text-xl font-bold text-brand"
              >
                {l.label}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </Link>
            ))}
            <div className="mt-5 grid gap-3 pb-3">
              <PopupLink kind="membership" href="/register" onOpen={close} className="btn-primary w-full py-3 text-base">
                Become a Member
              </PopupLink>
              <PopupLink kind="idea" href="/submit-idea" onOpen={close} className="btn-secondary w-full py-3 text-base">
                Submit a Silly Idea
              </PopupLink>
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
