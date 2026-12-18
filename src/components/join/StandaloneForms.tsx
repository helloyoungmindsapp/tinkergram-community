"use client";

import { IdeaForm } from "@/components/forms/IdeaForm";
import { MembershipForm } from "@/components/forms/MembershipForm";
import { ExploreLink } from "./FormPage";

/** Full-page versions of the popup forms (direct links, new tabs, no JavaScript). */
export function StandaloneMembershipForm() {
  return <MembershipForm exploreAction={(label) => <ExploreLink>{label}</ExploreLink>} />;
}

export function StandaloneEntryForm({ challengeSlug, builtAt }: { challengeSlug: string; builtAt: string }) {
  return <IdeaForm challengeSlug={challengeSlug} builtAt={builtAt} doneAction={(label) => <ExploreLink>{label}</ExploreLink>} />;
}
