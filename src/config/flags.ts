/**
 * Build-time switches. Only NEXT_PUBLIC_MEMBER_ENTRIES can be set by the deploy workflow (repository
 * variable MEMBER_ENTRIES); the others always take their defaults on the live site.
 *
 * NEXT_PUBLIC_MEMBER_ENTRIES
 *   Default (unset or "1"): challenge entries are for members. Every entry form first asks for the Member ID
 *   and the parent or guardian's mobile number (or offers registration), and the entry is sent with them, so
 *   the backend (V1 `submitIdea`) checks the membership on the server before storing anything. Needs the
 *   Ideas sheet migrated to the V1 columns; otherwise the backend answers NOT_READY.
 *   "0": fallback for a backend that cannot take member entries yet: the forms still ask for membership
 *   first, but send the older anonymous entry. That check is only in the browser and is not access control.
 *
 * NEXT_PUBLIC_FORM_CONTRACT
 *   "1" (default): the idea forms speak the Apps Script contract deployed today (guardianEmail required,
 *   one attachment per idea, no challenge or phone field). The membership email is optional either way.
 *   "2": the forms prepared for the coordinated backend update: optional membership email, a mobile
 *   number instead of email on ideas, the challenge sent as challengeSlug, and one file per mission.
 *   Switch to "2" only after the backend accepts it (see docs/BACKEND-CHANGES.md).
 *
 * NEXT_PUBLIC_BACKEND_UPDATED (repository variable BACKEND_UPDATED)
 *   Unset (default): the parent or guardian email is required, as the backend live today (V1
 *   "v1-2026-12-17-ratelimit") requires it.
 *   "1": only after the backend update "v1-2026-12-19-intl-phone" (branch backend/membership-email) is deployed:
 *   the email becomes optional. The phone field always offers every country; that same backend update is what
 *   lets the backend store numbers outside its first 11 countries.
 *
 * NEXT_PUBLIC_REVIEW_PREVIEW
 *   "1" on local review builds only: shows draft news and
 *   challenge entry forms before they open. Never set it for production.
 *
 * NEXT_PUBLIC_REVIEW_CLOCK
 *   "1" on local review builds only: ?now=2027-01-07 in the address shows the site as on that day. The deploy
 *   workflow never sets it.
 */
export const FORM_CONTRACT: 1 | 2 = process.env.NEXT_PUBLIC_FORM_CONTRACT === "2" ? 2 : 1;

export const MEMBER_ENTRIES = process.env.NEXT_PUBLIC_MEMBER_ENTRIES !== "0";

export const BACKEND_UPDATED = process.env.NEXT_PUBLIC_BACKEND_UPDATED === "1";

export const REVIEW_PREVIEW = process.env.NEXT_PUBLIC_REVIEW_PREVIEW === "1";

export const REVIEW_CLOCK = process.env.NEXT_PUBLIC_REVIEW_CLOCK === "1";
