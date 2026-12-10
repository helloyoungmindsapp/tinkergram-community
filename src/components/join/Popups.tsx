"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useState, type MouseEvent, type ReactNode } from "react";
import { IdeaForm } from "@/components/forms/IdeaForm";
import { MembershipForm } from "@/components/forms/MembershipForm";
import { Modal } from "@/components/ui/Modal";
import { withBase } from "@/lib/base-path";

export type PopupKind = "membership" | "idea";

const PopupContext = createContext<{ open: (kind: PopupKind, challengeSlug?: string) => void } | null>(null);

/** Hosts the "Become a Member" and "Submit a Silly Idea" popups for the public pages. */
export function PopupProvider({ children }: { children: ReactNode }) {
  const [kind, setKind] = useState<PopupKind | null>(null);
  // Remount the form each time a popup opens, so it starts clean with a fresh submission key.
  const [session, setSession] = useState(0);
  // Challenge the idea popup was opened for (preselected in the form).
  const [challengeSlug, setChallengeSlug] = useState("");
  const pathname = usePathname();
  const router = useRouter();

  const open = useCallback((k: PopupKind, slug = "") => {
    setSession((s) => s + 1);
    setChallengeSlug(slug);
    setKind(k);
  }, []);
  const close = useCallback(() => setKind(null), []);

  const exploreChallenges = useCallback(() => {
    setKind(null);
    // Close the popup and open the Challenges page (already there: just close).
    if (pathname?.replace(/\/$/, "") !== "/challenges") router.push("/challenges/");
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
        title="Become a Member"
        description="Free to join. A parent or guardian registers the student."
      >
        <MembershipForm key={`m-${session}`} exploreAction={exploreButton} />
      </Modal>
      <Modal
        open={kind === "idea"}
        onClose={close}
        title="Got a Silly Idea?"
        description="Every great innovation starts with an idea. Share yours with TinkerGram!"
      >
        <IdeaForm key={`i-${session}`} doneAction={exploreButton} challengeSlug={challengeSlug} />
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
}: {
  kind: PopupKind;
  /** Idea popup only: preselect this challenge. */
  challenge?: string;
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
    ctx.open(kind, challenge);
  }
  return (
    <a href={withBase(href)} className={className} onClick={onClick} aria-haspopup="dialog">
      {children}
    </a>
  );
}
