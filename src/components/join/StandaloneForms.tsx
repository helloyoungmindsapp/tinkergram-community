"use client";

import { useState } from "react";
import { IdeaForm } from "@/components/forms/IdeaForm";
import { JoinForms } from "@/components/forms/JoinForms";
import { originFromPage, type RegistrationOrigin } from "@/lib/source";
import { ExploreLink } from "./FormPage";

/** Full-page versions of the popup forms; "Explore Challenges" links to the Activities page. */
export function StandaloneMembershipForm() {
  // The page is static, so a link's ?source= is only known in the browser. Not rendered, so no hydration mismatch.
  const [origin] = useState<RegistrationOrigin>(() =>
    typeof window === "undefined" ? { source: "direct", activityId: "" } : originFromPage(window.location.pathname, window.location.search),
  );
  return <JoinForms exploreAction={(label) => <ExploreLink>{label}</ExploreLink>} origin={origin} />;
}

export function StandaloneIdeaForm() {
  return <IdeaForm doneAction={(label) => <ExploreLink>{label}</ExploreLink>} />;
}
