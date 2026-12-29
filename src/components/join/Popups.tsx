"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useState, type MouseEvent, type ReactNode } from "react";
import { IdeaForm } from "@/components/forms/IdeaForm";
import { getChallenge } from "@/content/challenges";
import { MembershipForm } from "@/components/forms/MembershipForm";
import { Modal } from "@/components/ui/Modal";
import { track } from "@/lib/analytics";
import { withBase } from "@/lib/base-path";

export type PopupKind = "membership" | "idea";

const PopupContext = createContext<{ open: (kind: PopupKind, challengeSlug?: string) => void } | null>(null);

/**
 * Hosts the "Become a Member" popup and the challenge entry popup ("idea" kind, always for one challenge;
 * there is no general idea submission any more).
 */
export function PopupProvider({ children }: { children: ReactNode }) {
  const [kind, setKind] = useState<PopupKind | null>(null);
  // Remount the form each time a popup opens, so it starts clean with a fresh submission key.
  const [session, setSession] = useState(0);
  // Challenge the entry popup was opened for.
  const [challengeSlug, setChallengeSlug] = useState("");
  const pathname = usePathname();
  const router = useRouter();

  const open = useCallback((k: PopupKind, slug = "") => {
    setSession((s) => s + 1);
    setChallengeSlug(slug);
    setKind(k);
    if (k === "membership") track("membership_page_view", { form_type: "membership", cta_location: "popup" });
  }, []);
  const close = useCallback(() => setKind(null), []);

  const exploreChallenges = useCallback(() => {
    setKind(null);
    // Close the popup and open the Challenges page (already there: just close).
    if (pathname?.replace(/\/$/, "") !== "/challenges") router.push("/challenges/");
  }, [pathname, router]);

  const value = useMemo(() => ({ open }), [open]);
  const exploreButton = (label: ReactNode) => (
    <button type="button" className="btn-indigo px-6 py-3 text-[17px]" onClick={exploreChallenges}>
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
        open={kind === "idea" && Boolean(challengeSlug)}
        onClose={close}
        title={`Enter ${getChallenge(challengeSlug)?.title ?? "the challenge"}`}
        description="Show us your idea: what it is, and how it works. Add a drawing, photo or document if you have one."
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
  /** Entry popup ("idea"): the challenge being entered. Required for that kind. */
  challenge?: string;
  href: string;
  className?: string;
  children: ReactNode;
  onOpen?: () => void;
}) {
  const ctx = useContext(PopupContext);
  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    if (!ctx || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (kind === "idea" && !challenge) return; // no general idea popup: follow the link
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
