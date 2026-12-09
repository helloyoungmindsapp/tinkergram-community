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
  guardianEmail: string;
  ideaTitle: string;
  ideaDescription: string;
  guardianConsent: boolean;
};

export interface SubmissionBackend {
  submitMembership(input: MembershipInput): Promise<SubmitResult>;
  submitIdea(input: IdeaInput, file: File | null): Promise<SubmitResult>;
}
