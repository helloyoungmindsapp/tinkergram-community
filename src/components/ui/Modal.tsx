"use client";

import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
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

type Heading = { title: string; description?: string };
const HeadingContext = createContext<((h: Heading | null) => void) | null>(null);

/**
 * Shows this step's own title at the top of the popup it is in, for as long as it is on screen; the popup's
 * usual title then returns. Outside a popup (the full-page forms) it is an ordinary heading.
 */
export function StepHeading({ title, description }: Heading) {
  const set = useContext(HeadingContext);
  useEffect(() => {
    if (!set) return;
    set({ title, description });
    return () => set(null);
  }, [set, title, description]);
  if (set) return null;
  return (
    <div>
      <h2 className="h-display text-[1.9rem] sm:text-[2.4rem]">{title}</h2>
      {description && <p className="mt-2 text-[16px] leading-relaxed font-semibold text-ink/85">{description}</p>}
    </div>
  );
}

/**
 * Accessible modal dialog.
 * - role="dialog" + aria-modal, labelled by its title
 * - focus moves into the dialog, Tab/Shift+Tab stay inside, focus returns to the opener on close
 * - Escape and the close button close it; the page behind is inert and does not scroll
 * - phones: a full-screen panel; larger screens: a centred card over a dimmed page
 * - compact: a short message, a small off-white card at every size
 */
export function Modal({
  open,
  onClose,
  title: ownTitle,
  description: ownDescription,
  children,
  compact = false,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  compact?: boolean;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const [step, setStep] = useState<Heading | null>(null);
  const title = step ? step.title : ownTitle;
  const description = step ? step.description : ownDescription;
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
    <div className={`fixed inset-0 z-50 flex justify-center sm:items-center sm:p-6 ${compact ? "items-center p-5" : "items-stretch"}`}>
      <div aria-hidden className="absolute inset-0 animate-fade bg-ink/70" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={`relative flex w-full animate-pop flex-col overflow-hidden bg-paper outline-none sm:max-h-[calc(100dvh-3rem)] ${
          compact
            ? "max-h-[calc(100dvh-2.5rem)] max-w-lg border-[3px] border-ink shadow-[7px_7px_0_var(--color-sun)] sm:shadow-[10px_10px_0_var(--color-sun)]"
            : "h-dvh sm:h-auto sm:max-w-2xl sm:border-[3px] sm:border-ink sm:shadow-[10px_10px_0_var(--color-sun)]"
        }`}
      >
        <div className={`relative flex items-start justify-between gap-4 px-5 pt-5 ${compact ? "sm:px-7 sm:pt-7" : "border-b-[3px] border-ink bg-sun pb-5 sm:px-9 sm:pt-7 sm:pb-6"}`}>
          <div>
            <h2 id={titleId} className={`h-display ${compact ? "text-[clamp(1rem,calc(10.2vw-15px),1.6rem)] text-brand uppercase sm:text-[2rem]" : "text-[1.9rem] text-ink sm:text-[2.4rem]"}`}>
              {title}
            </h2>
            {description && (
              <p id={descId} className="mt-2 max-w-md text-[16px] leading-relaxed font-semibold text-ink/85">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary -mr-1 size-12 shrink-0 p-0"
            aria-label="Close"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className={`flex-1 overflow-y-auto overscroll-contain px-5 ${compact ? "pt-4 pb-6 sm:px-7 sm:pb-7" : "py-7 sm:px-9"}`}>
          <HeadingContext.Provider value={setStep}>{children}</HeadingContext.Provider>
        </div>
      </div>
    </div>,
    document.body,
  );
}
