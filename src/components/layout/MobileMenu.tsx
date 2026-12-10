"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PopupLink } from "@/components/join/Popups";
import { ArrowRight, Bulb } from "@/components/ui/glyphs";
import { InstagramIcon } from "@/components/ui/icons";
import { Ruler } from "@/components/ui/Kit";
import { siteConfig } from "@/config/site";
import { useIsCurrent } from "./NavLink";

function MenuLink({ href, label, index, onClick }: { href: string; label: string; index: number; onClick: () => void }) {
  const current = useIsCurrent(href);
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={current ? "page" : undefined}
      className="group flex min-h-16 items-center gap-4 border-b border-white/15 py-3 text-white"
    >
      <span className={`tag w-7 ${current ? "text-sun" : "text-white/50"}`}>{String(index).padStart(2, "0")}</span>
      <span className="h-display flex-1 text-[1.9rem] leading-none">
        <span className={current ? "hl text-brand-night" : ""}>{label}</span>
      </span>
      <ArrowRight size={22} className="text-white/60 transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

/** Phone and tablet navigation: a full-height blueprint panel with the same destinations as the desktop header. */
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
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="flex items-center gap-2.5 lg:hidden">
      <PopupLink kind="membership" href="/register/" className="btn-primary hidden min-h-10 px-3.5 py-1.5 text-sm whitespace-nowrap min-[400px]:inline-flex">
        Join free
      </PopupLink>
      <button
        ref={buttonRef}
        type="button"
        className="grid size-11 place-items-center rounded-[10px] border-2 border-brand text-brand transition-colors hover:bg-brand-soft focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sun"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h10M4 17h16" />}
        </svg>
      </button>
      {open && (
        <div id="mobile-menu" className="blueprint fixed inset-x-0 top-[calc(4.25rem+2px)] bottom-0 animate-drop overflow-y-auto sm:top-[calc(4.75rem+2px)]">
          <nav aria-label="Mobile" className="container-page flex min-h-full flex-col pt-4 pb-8">
            <MenuLink href="/" label="Home" index={0} onClick={close} />
            {links.map((l, i) => (
              <MenuLink key={l.href} href={l.href} label={l.label} index={i + 1} onClick={close} />
            ))}
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <PopupLink kind="membership" href="/register/" onOpen={close} className="btn-primary w-full py-3 text-base">
                Become a Member
                <ArrowRight size={18} />
              </PopupLink>
              <PopupLink kind="idea" href="/submit-idea/" onOpen={close} className="btn-light w-full py-3 text-base">
                <Bulb size={20} />
                Submit an Idea
              </PopupLink>
            </div>
            <div className="mt-auto pt-10">
              <Ruler light />
              <a
                href={siteConfig.social.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex min-h-11 items-center gap-3 font-bold text-white/85 hover:text-white"
              >
                <InstagramIcon size={20} />
                {siteConfig.social.instagram.handle}
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
