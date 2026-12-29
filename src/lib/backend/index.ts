import { appsScriptBackend } from "./apps-script";
import type { SubmissionBackend } from "./types";

export type { ActivityInput, ActivityMemberResult, ActivityResult, IdeaInput, InviteInput, InviteResult, MemberIdentity, MembershipInput, SubmissionBackend, SubmitResult, VerifyInput } from "./types";

/** The active backend. Swap the implementation here to migrate storage (e.g. to Supabase). */
export const backend: SubmissionBackend = appsScriptBackend;
