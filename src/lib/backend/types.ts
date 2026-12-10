/**
 * The website's only contract with its backend. Today it is implemented by Google Apps Script
 * (apps-script.ts); a later move (e.g. to Supabase) means writing another implementation of
 * SubmissionBackend and changing the export in ./index.ts — the forms do not change.
 */

export type SubmitResult =
  | { ok: true; reference: string }
  | { ok: false; code: string; message: string; fields?: Record<string, string> };

/** Common to both forms: the honeypot value, time spent filling the form, and an idempotency key. */
export type SubmissionMeta = { website: string; fillMs: number; submissionKey: string };

export type MembershipInput = SubmissionMeta & {
  studentName: string;
  age: string;
  guardianName: string;
  guardianEmail: string;
  countryCode: string;
  phone: string;
  city: string;
  state: string;
  parentExpectations: string;
  confirmGuardian: boolean;
  acceptPolicies: boolean;
};

export type IdeaInput = SubmissionMeta & {
  studentName: string;
  age: string;
  /** Form contract 1 (today's backend): required. Not sent with contract 2. */
  guardianEmail: string;
  /** Form contract 2 only: mobile number (parent/guardian's for under-18s). */
  countryCode: string;
  phone: string;
  /** Form contract 2 only: the challenge this idea answers ("" for none). */
  challengeSlug: string;
  ideaTitle: string;
  /** With contract 1 this also carries the challenge line and mission explanations (see composeDescription). */
  ideaDescription: string;
  guardianConsent: boolean;
};

export interface SubmissionBackend {
  submitMembership(input: MembershipInput): Promise<SubmitResult>;
  /**
   * Contract 1 sends at most one file (files[0]). Contract 2 sends every file in order; for a mission
   * challenge, files[i] is the creation for mission i + 1.
   */
  submitIdea(input: IdeaInput, files: File[]): Promise<SubmitResult>;
}
