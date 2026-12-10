"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PopupLink } from "@/components/join/Popups";
import { ArrowRight } from "@/components/ui/glyphs";
import { InstagramIcon } from "@/components/ui/icons";
import { Ruler } from "@/components/ui/Kit";
import { siteConfig } from "@/config/site";
import { experiences } from "@/content/experiences";
import { useIsCurrent } from "./NavLink";

const ROW = "group flex min-h-[3.75rem] items-center gap-4 border-b border-white/15 py-2.5 text-white";

function RowInner({ index, label, current }: { index: number; label: string; current: boolean }) {
  return (
    <>
      <span className={`tag w-7 ${current ? "text-sun" : "text-white/50"}`}>{String(index).padStart(2, "0")}</span>
      <span className="h-display flex-1 text-[1.75rem] leading-none">
        <span className={current ? "hl text-brand-night" : ""}>{label}</span>
      </span>
      <ArrowRight size={22} className="text-white/60 transition-transform group-hover:translate-x-1" />
    </>
  );
}

function MenuLink({ href, label, index, onClick }: { href: string; label: string; index: number; onClick: () => void }) {
  const current = useIsCurrent(href);
  return (
    <Link href={href} onClick={onClick} aria-current={current ? "page" : undefined} className={ROW}>
      <RowInner index={index} label={label} current={current} />
    </Link>
  );
}

function MenuPopupLink({ href, label, index, onOpen }: { href: string; label: string; index: number; onOpen: () => void }) {
  const current = useIsCurrent(href);
  return (
    <PopupLink kind="idea" href={href} onOpen={onOpen} className={ROW}>
      <RowInner index={index} label={label} current={current} />
    </PopupLink>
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
        <div id="mobile-menu" className="blueprint fixed inset-x-0 top-[calc(4.25rem+2px)] bottom-0 animate-drop overflow-y-auto sm:top-[calc(4.5rem+2px)]">
          <nav aria-label="Mobile" className="container-page flex min-h-full flex-col pt-4 pb-8">
            {links.map((l, i) => (
              <MenuLink key={l.href} href={l.href} label={l.label} index={i + 1} onClick={close} />
            ))}
            <MenuPopupLink href="/submit-idea/" label="Submit an Idea" index={links.length + 1} onOpen={close} />
            <PopupLink kind="membership" href="/register/" onOpen={close} className="btn-primary mt-7 w-full py-3.5 text-lg">
              Become a Member
              <ArrowRight size={18} />
            </PopupLink>
            <p className="mt-3 text-center text-sm font-semibold text-white/70">Free to join · takes 2 minutes</p>
            <p className="tag mt-8 text-sun">Ways in</p>
            <ul className="mt-3 grid grid-cols-2 gap-2">
              {experiences.map((e) => (
                <li key={e.slug}>
                  <Link href={e.href} onClick={close} className="flex min-h-12 items-center rounded-lg border-2 border-white/25 px-3 font-display text-[1.05rem] font-semibold text-white hover:border-sun">
                    {e.short}
                  </Link>
                </li>
              ))}
            </ul>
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
