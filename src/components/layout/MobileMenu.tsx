"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PopupLink } from "@/components/join/Popups";
import { ArrowRight } from "@/components/ui/glyphs";
import { InstagramIcon } from "@/components/ui/icons";
import { siteConfig } from "@/config/site";
import { useIsCurrent } from "./NavLink";

function MenuLink({ href, label, index, onClick }: { href: string; label: string; index: number; onClick: () => void }) {
  const current = useIsCurrent(href);
  return (
    <Link href={href} onClick={onClick} aria-current={current ? "page" : undefined} className="group flex min-h-[4.25rem] items-center gap-4 border-b-[3px] border-white/25 py-3 text-white">
      <span aria-hidden className={`tag grid size-9 shrink-0 place-items-center border-2 ${current ? "border-ink bg-sun text-ink" : "border-white text-white"}`}>
        {String(index).padStart(2, "0")}
      </span>
      <span className="h-display flex-1 text-[2.1rem]">
        <span className={current ? "hl" : ""}>{label}</span>
      </span>
      <ArrowRight size={24} className="transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

/**
 * Phone and tablet navigation: a full-screen indigo sheet with exactly the header's destinations
 * (Home, What's Happening, Become a Member). A compact Join button stays in the bar.
 */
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
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prev;
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="flex shrink-0 items-center gap-1.5 min-[360px]:gap-2.5 lg:hidden">
      <PopupLink kind="membership" href="/register/" className="btn-primary min-h-12 px-2.5 py-1.5 text-[15px] whitespace-nowrap min-[360px]:px-3.5">
        Join<span className="hidden min-[400px]:inline">&nbsp;free</span>
      </PopupLink>
      <button
        ref={buttonRef}
        type="button"
        className={`grid size-12 place-items-center border-[3px] border-ink transition-colors ${open ? "bg-ink text-sun" : "bg-white text-ink"}`}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" aria-hidden>
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
        </svg>
      </button>
      {open && (
        <div id="mobile-menu" className="blueprint fixed inset-x-0 top-[63px] bottom-0 animate-drop overflow-y-auto">
          <nav aria-label="Mobile" className="container-page flex min-h-full flex-col pt-3 pb-8">
            {links.map((l, i) => (
              <MenuLink key={l.href} href={l.href} label={l.label} index={i + 1} onClick={close} />
            ))}
            <PopupLink kind="membership" href="/register/" onOpen={close} className="btn-light mt-8 w-full py-4 text-[1.2rem]">
              Become a Member
              <ArrowRight size={20} />
            </PopupLink>
            <p className="mt-4 text-center text-[15px] font-bold text-white/85">Free · about 2 minutes · a parent or guardian signs you up</p>
            <div className="mt-auto pt-10">
              <a
                href={siteConfig.social.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center gap-3 border-[3px] border-white px-3 font-bold text-white hover:border-sun"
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
