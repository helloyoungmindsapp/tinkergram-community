/**
 * Build-time switches. The deploy workflow sets neither, so the live site always gets the defaults.
 *
 * NEXT_PUBLIC_BACKEND_ENV
 *   "test" on local and preview builds pointed at the TEST Apps Script web app: every form shows a
 *   "test environment, dummy data only" notice. Leave it unset for production.
 *
 * NEXT_PUBLIC_REVIEW_PREVIEW
 *   "1" on local review builds only: shows draft news, clearly labelled demo showcase items, and
 *   challenge entry forms before they open. Never set it for production.
 *
 * (The earlier NEXT_PUBLIC_FORM_CONTRACT switch is gone: the forms now always send the V1 requests in
 * docs/BACKEND-API.md, which need the V1 backend and the migrated sheets.)
 */
export const BACKEND_ENV: "test" | "production" = process.env.NEXT_PUBLIC_BACKEND_ENV === "test" ? "test" : "production";

export const REVIEW_PREVIEW = process.env.NEXT_PUBLIC_REVIEW_PREVIEW === "1";
