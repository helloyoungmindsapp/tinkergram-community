"use client";

import { IdeaForm } from "@/components/forms/IdeaForm";
import { MembershipForm } from "@/components/forms/MembershipForm";
import { ExploreLink } from "./FormPage";

/** Full-page versions of the popup forms; "Explore Challenges" links to the homepage section. */
export function StandaloneMembershipForm() {
  return <MembershipForm exploreAction={(label) => <ExploreLink>{label}</ExploreLink>} />;
}

export function StandaloneIdeaForm() {
  return <IdeaForm doneAction={(label) => <ExploreLink>{label}</ExploreLink>} />;
}
