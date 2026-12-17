"use client";

import { useState, type ReactNode } from "react";
import type { RegistrationOrigin } from "@/lib/source";
import { MembershipForm } from "./MembershipForm";
import { VerifyMemberForm } from "./VerifyMemberForm";

/**
 * "Join Community": the registration form, with a switch to the existing-member check so members never
 * have to register twice. Used in the popup and on /register.
 */
export function JoinForms({
  exploreAction,
  origin,
  initialView = "register",
}: {
  exploreAction: (label: ReactNode) => ReactNode;
  origin: RegistrationOrigin;
  initialView?: "register" | "verify";
}) {
  const [view, setView] = useState(initialView);
  return view === "verify" ? (
    <VerifyMemberForm onBack={() => setView("register")} doneAction={exploreAction("Explore Challenges")} />
  ) : (
    <MembershipForm exploreAction={exploreAction} origin={origin} onExistingMember={() => setView("verify")} />
  );
}
