"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useState, type MouseEvent, type ReactNode } from "react";
import { IdeaForm } from "@/components/forms/IdeaForm";
import { JoinForms } from "@/components/forms/JoinForms";
import { Modal } from "@/components/ui/Modal";
import { withBase } from "@/lib/base-path";
import { originFromPage, type RegistrationOrigin } from "@/lib/source";

export type PopupKind = "membership" | "idea";

type OpenOptions = { challenge?: string; origin?: Partial<RegistrationOrigin> };

const PopupContext = createContext<{ open: (kind: PopupKind, options?: OpenOptions) => void } | null>(null);

/** Hosts the "Join Community" and "Submit an Idea" popups for the public pages. */
export function PopupProvider({ children }: { children: ReactNode }) {
  const [kind, setKind] = useState<PopupKind | null>(null);
  // Remount the form each time a popup opens, so it starts clean with a fresh submission key.
  const [session, setSession] = useState(0);
  // Challenge the idea popup was opened for (preselected in the form).
  const [challengeSlug, setChallengeSlug] = useState("");
  // Where the membership popup was opened from (hidden source / activity fields).
  const [origin, setOrigin] = useState<RegistrationOrigin>({ source: "direct", activityId: "" });
  const pathname = usePathname();
  const router = useRouter();

  const open = useCallback(
    (k: PopupKind, options: OpenOptions = {}) => {
      setSession((s) => s + 1);
      setChallengeSlug(options.challenge ?? "");
      setOrigin({ ...originFromPage(pathname ?? "/", window.location.search), ...options.origin });
      setKind(k);
    },
    [pathname],
  );
  const close = useCallback(() => setKind(null), []);

  const exploreChallenges = useCallback(() => {
    setKind(null);
    // Close the popup and open the Challenges page (already there: just close).
    if (pathname?.replace(/\/$/, "") !== "/activities") router.push("/activities/#challenges");
  }, [pathname, router]);

  const value = useMemo(() => ({ open }), [open]);
  const exploreButton = (label: ReactNode) => (
    <button type="button" className="btn-indigo px-6 py-3 text-base" onClick={exploreChallenges}>
      {label}
    </button>
  );

  return (
    <PopupContext.Provider value={value}>
      {children}
      <Modal
        open={kind === "membership"}
        onClose={close}
        title="Join Community"
        description="Free to join. Under 18? A parent or guardian registers the student."
      >
        <JoinForms key={`m-${session}`} exploreAction={exploreButton} origin={origin} edgeClass="-mx-5 -mt-7 sm:-mx-9" />
      </Modal>
      <Modal
        open={kind === "idea"}
        onClose={close}
        title="Got a “what if…”?"
        description="Every great innovation starts with an idea. Share yours with TinkerGram!"
      >
        <IdeaForm key={`i-${session}`} doneAction={exploreButton} challengeSlug={challengeSlug} onJoin={() => open("membership")} />
      </Modal>
    </PopupContext.Provider>
  );
}

/**
 * Link that opens a popup. Without JavaScript (or with a modifier key) it simply navigates to the
 * full-page version of the same form, so the action always works.
 */
export function PopupLink({
  kind,
  href,
  className,
  children,
  onOpen,
  challenge,
  origin,
}: {
  kind: PopupKind;
  /** Idea popup only: preselect this challenge. */
  challenge?: string;
  /** Membership popup only: overrides the registration source / activity worked out from the page. */
  origin?: Partial<RegistrationOrigin>;
  href: string;
  className?: string;
  children: ReactNode;
  onOpen?: () => void;
}) {
  const ctx = useContext(PopupContext);
  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    if (!ctx || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onOpen?.();
    ctx.open(kind, { challenge, origin });
  }
  return (
    <a href={withBase(href)} className={className} onClick={onClick} aria-haspopup="dialog">
      {children}
    </a>
  );
}
