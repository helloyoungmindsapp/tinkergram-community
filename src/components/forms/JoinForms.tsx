"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { RegistrationOrigin } from "@/lib/source";
import { MembershipForm } from "./MembershipForm";
import { VerifyMemberForm } from "./VerifyMemberForm";

type View = "register" | "verify";

const TABS: { view: View; label: string }[] = [
  { view: "register", label: "New Member" },
  { view: "verify", label: "Already a Member?" },
];

/**
 * "Join Community": two tabs, New Member (registration) and Already a Member? (the existing-member check),
 * so members never have to register twice. Used in the popup and on /register.
 * Both forms stay mounted, so switching tabs never loses what was typed. `edgeClass` pulls the tab bar
 * out to the edges of the surrounding card.
 */
export function JoinForms({
  exploreAction,
  origin,
  initialView = "register",
  edgeClass = "-mx-5 -mt-5 sm:-mx-9 sm:-mt-9",
}: {
  exploreAction: (label: ReactNode) => ReactNode;
  origin: RegistrationOrigin;
  initialView?: View;
  edgeClass?: string;
}) {
  const [view, setView] = useState<View>(initialView);
  const id = useId();
  const tabRefs = useRef<Record<View, HTMLButtonElement | null>>({ register: null, verify: null });

  function select(next: View, focus = false) {
    setView(next);
    if (focus) tabRefs.current[next]?.focus();
  }

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    const i = TABS.findIndex((t) => t.view === view);
    let j = -1;
    if (e.key === "ArrowRight") j = (i + 1) % TABS.length;
    else if (e.key === "ArrowLeft") j = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = TABS.length - 1;
    if (j < 0) return;
    e.preventDefault();
    select(TABS[j].view, true);
  }

  return (
    <div>
      <div role="tablist" aria-label="Join Community" className={`mb-7 grid grid-cols-2 border-b border-brand-line bg-[#f1f1f8] ${edgeClass}`}>
        {TABS.map((t) => {
          const active = view === t.view;
          return (
            <button
              key={t.view}
              ref={(el) => {
                tabRefs.current[t.view] = el;
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${t.view}`}
              aria-selected={active}
              aria-controls={`${id}-panel-${t.view}`}
              tabIndex={active ? 0 : -1}
              onClick={() => select(t.view)}
              onKeyDown={onKeyDown}
              className={`min-h-[54px] border-b-4 px-2 py-2.5 text-[12px] font-black text-brand transition-colors focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-brand sm:px-3 sm:text-[15px] ${
                active ? "border-sun bg-white" : "border-transparent hover:bg-white/60"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id={`${id}-panel-register`} aria-labelledby={`${id}-tab-register`} hidden={view !== "register"}>
        <MembershipForm exploreAction={exploreAction} origin={origin} onExistingMember={() => select("verify", true)} showExistingHint={false} />
      </div>
      <div role="tabpanel" id={`${id}-panel-verify`} aria-labelledby={`${id}-tab-verify`} hidden={view !== "verify"}>
        <VerifyMemberForm doneAction={exploreAction("Explore Challenges")} />
      </div>
    </div>
  );
}
