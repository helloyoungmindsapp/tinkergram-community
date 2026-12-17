import { appsScriptBackend } from "./apps-script";
import type { SubmissionBackend } from "./types";

export type { IdeaIdentity, IdeaInput, MembershipInput, RegisteredBy, SubmissionBackend, SubmitResult, VerifyInput } from "./types";

/** The active backend. Swap the implementation here to migrate storage (e.g. to Supabase). */
export const backend: SubmissionBackend = appsScriptBackend;
