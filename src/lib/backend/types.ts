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

/** A confirmed member: the Member ID and the contact (E.164 phone, or email) it was confirmed with. */
export type MemberIdentity = { memberId: string; memberContact: string };

export type VerifyInput = { memberId: string; contact: string; website: string };

/** Asks for the members-only WhatsApp Community invitation. The backend checks the member again. */
export type InviteInput = { memberId: string; contact: string; guardianConsent: boolean };
export type InviteResult = { ok: true; invite: string } | { ok: false; code: string; message: string };

export type IdeaInput = SubmissionMeta & {
  /**
   * Set for a member entry: the backend confirms the membership again and takes the student's name, age
   * and contact from the membership record, so those fields are not sent.
   */
  member?: MemberIdentity;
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

/** An idea for an activity such as What If Wednesday (apps-script/Activities.js). */
export type ActivityInput = SubmissionMeta & {
  activityId: string;
  studentName: string;
  age: string;
  /** What the student ticked. Never treated as proof: only `member` is checked. */
  isMember: boolean | null;
  /** Set when the backend has confirmed the membership; it checks again on submission. */
  member?: MemberIdentity;
  /** Left out only when the backend found the parent's consent confirmed on the membership record. */
  contact?: { countryCode: string; phone: string; guardianConsent: boolean };
  ideaTitle: string;
  ideaDescription: string;
};
type Failure = Extract<SubmitResult, { ok: false }>;
/** `member`: the backend confirmed the membership. */
export type ActivityResult = { ok: true; reference: string; member: boolean } | Failure;
export type ActivityMemberResult = { ok: true; consentVerified: boolean } | Failure;

export interface SubmissionBackend {
  submitActivity(input: ActivityInput, file: File | null): Promise<ActivityResult>;
  /** Is this a member, and is the parent's consent confirmed? Two yes/no answers, nothing else. */
  checkActivityMember(input: VerifyInput): Promise<ActivityMemberResult>;
  submitMembership(input: MembershipInput): Promise<SubmitResult>;
  /**
   * Contract 1 sends at most one file (files[0]). Contract 2 sends every file in order; for a mission
   * challenge, files[i] is the creation for mission i + 1.
   */
  submitIdea(input: IdeaInput, files: File[]): Promise<SubmitResult>;
  /** "Is this a member?" Only yes or no: an unknown ID and a wrong contact get the same answer. */
  verifyMember(input: VerifyInput): Promise<SubmitResult>;
  /** The WhatsApp Community invitation, for a verified member only (needs the backend update in docs/WHATSAPP-COMMUNITY.md). */
  communityInvite(input: InviteInput): Promise<InviteResult>;
}
