"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  'input:not([disabled]):not([type="hidden"])',
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]",
]
  .map((s) => `${s}:not([tabindex="-1"])`)
  .join(", ");

/** Id of the element wrapping the whole page; made inert while a modal is open. */
export const PAGE_ROOT_ID = "page-root";

/**
 * Accessible modal dialog.
 * - role="dialog" + aria-modal, labelled by its title
 * - focus moves into the dialog, Tab/Shift+Tab stay inside, focus returns to the opener on close
 * - Escape and the close button close it; the page behind is inert and does not scroll
 * - phones: a full-screen panel; larger screens: a centred card over a dimmed page
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const page = document.getElementById(PAGE_ROOT_ID);
    const html = document.documentElement;
    const scrollbar = window.innerWidth - html.clientWidth;
    const previous = { overflow: html.style.overflow, paddingRight: document.body.style.paddingRight };

    html.style.overflow = "hidden";
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
    page?.setAttribute("inert", "");

    const panel = panelRef.current;
    const first = panel?.querySelector<HTMLElement>("[data-autofocus]") ?? panel?.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? panel)?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (items.length === 0) return;
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === firstItem || document.activeElement === panel)) {
        e.preventDefault();
        lastItem.focus();
      } else if (!e.shiftKey && document.activeElement === lastItem) {
        e.preventDefault();
        firstItem.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      html.style.overflow = previous.overflow;
      document.body.style.paddingRight = previous.paddingRight;
      page?.removeAttribute("inert");
      opener?.focus({ preventScroll: true });
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-stretch justify-center sm:items-center sm:p-6">
      <div aria-hidden className="absolute inset-0 animate-fade bg-brand-night/65 backdrop-blur-[2px]" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className="relative flex h-dvh w-full animate-pop flex-col overflow-hidden bg-white shadow-2xl shadow-brand-night/40 outline-none sm:h-auto sm:max-h-[calc(100dvh-3rem)] sm:max-w-2xl sm:rounded-[1.75rem]"
      >
        <div className="bg-dots relative flex items-start justify-between gap-4 border-b border-brand-line bg-paper px-5 pt-6 pb-5 sm:px-9 sm:pt-8 sm:pb-6">
          <div aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-sun" />
          <div>
            <h2 id={titleId} className="font-display text-[1.75rem] leading-tight font-extrabold tracking-[-0.005em] text-brand sm:text-[2.1rem]">
              {title}
            </h2>
            {description && (
              <p id={descId} className="mt-2 max-w-md text-[15.5px] leading-relaxed text-brand-ink/80">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="-mr-1 grid h-11 w-11 shrink-0 place-items-center rounded-full border border-brand-line bg-white text-brand transition-colors hover:border-brand/40 hover:bg-brand-soft focus-visible:outline-3 focus-visible:outline-brand"
            aria-label="Close"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-7 sm:px-9">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
