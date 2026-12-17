/**
 * The website's only contract with its backend. Today it is implemented by Google Apps Script
 * (apps-script.ts); a later move (e.g. to Supabase) means writing another implementation of
 * SubmissionBackend and changing the export in ./index.ts — the forms do not change.
 * The requests and answers are documented in docs/BACKEND-API.md (V1).
 */

export type SubmitResult =
  | { ok: true; reference: string; verified?: boolean }
  | { ok: false; code: string; message: string; fields?: Record<string, string> };

/** Common to the forms: the honeypot value, time spent filling the form, and an idempotency key. */
export type SubmissionMeta = { website: string; fillMs: number; submissionKey: string };

export type RegisteredBy = "guardian" | "student";

export type MembershipInput = SubmissionMeta & {
  /** "student" only for ages 18–19 registering themselves. */
  registeredBy: RegisteredBy;
  studentName: string;
  age: string;
  school: string;
  /** Guardian path (and the only path under 18). */
  guardianName: string;
  guardianEmail: string;
  countryCode: string;
  phone: string;
  /** Student path (18–19): an email and/or a phone. */
  studentEmail: string;
  studentCountryCode: string;
  studentPhone: string;
  city: string;
  state: string;
  parentExpectations: string;
  interests: string[];
  /** Hidden: where the registration started, and which activity (a slug), if any. */
  source: string;
  activityId: string;
  confirmGuardian: boolean;
  selfConsent: boolean;
  acceptPolicies: boolean;
};

export type VerifyInput = { memberId: string; contact: string; website: string };

/** Who is sending the idea: a member (Member ID + the email or phone they registered with), or not yet a member. */
export type IdeaIdentity =
  | { kind: "member"; memberId: string; memberContact: string }
  | { kind: "details"; studentName: string; age: string; guardianEmail: string };

export type IdeaInput = SubmissionMeta & {
  identity: IdeaIdentity;
  ideaTitle: string;
  /** "What did you notice?" / "What if…?" (V1). Left empty for a mission entry, which sends ideaDescription. */
  problemNoticed: string;
  proposedSolution: string;
  /** Mission entries only: one titled block per mission. */
  ideaDescription?: string;
  submissionType: "independent" | "challenge";
  /** The challenge's slug for a challenge entry, "" otherwise. */
  challengeId: string;
  /** Permission to show the idea publicly. The form's default is false. */
  publicationConsent: boolean;
  guardianConsent: boolean;
  /** 18–19 only: the student's own agreement, in place of guardianConsent. */
  selfConsent: boolean;
};

export interface SubmissionBackend {
  submitMembership(input: MembershipInput): Promise<SubmitResult>;
  verifyMember(input: VerifyInput): Promise<SubmitResult>;
  /** Up to 3 files, 10 MB in total, sent in order. */
  submitIdea(input: IdeaInput, files: File[]): Promise<SubmitResult>;
}
