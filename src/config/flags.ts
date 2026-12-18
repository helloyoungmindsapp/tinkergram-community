/**
 * Build-time switches. Neither is set by the deploy workflow, so the live site always gets the defaults.
 *
 * NEXT_PUBLIC_FORM_CONTRACT
 *   "1" (default): the idea forms speak the Apps Script contract deployed today (guardianEmail required,
 *   one attachment per idea, no challenge or phone field). The membership email is optional either way.
 *   "2": the forms prepared for the coordinated backend update: optional membership email, a mobile
 *   number instead of email on ideas, the challenge sent as challengeSlug, and one file per mission.
 *   Switch to "2" only after the backend accepts it (see docs/BACKEND-CHANGES.md).
 *
 * NEXT_PUBLIC_REVIEW_PREVIEW
 *   "1" on local review builds only: shows draft news, clearly labelled demo showcase items, and
 *   challenge entry forms before they open. Never set it for production.
 */
export const FORM_CONTRACT: 1 | 2 = process.env.NEXT_PUBLIC_FORM_CONTRACT === "2" ? 2 : 1;

export const REVIEW_PREVIEW = process.env.NEXT_PUBLIC_REVIEW_PREVIEW === "1";
