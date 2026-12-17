import { REGISTRATION_SOURCES } from "@/config/v1";

/**
 * Where a registration started, sent as the hidden `source` and `activityId` fields. Never personal
 * data: a page and, at most, an activity's slug. Links shared on Instagram or WhatsApp can say where
 * they were posted with ?source=instagram (and ?activity=<slug>); anything unknown is stored as "other".
 */
export type RegistrationOrigin = { source: string; activityId: string };

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+){0,8}$/;

export function originFromPage(pathname: string, search = ""): RegistrationOrigin {
  const q = new URLSearchParams(search);
  const fromLink = (q.get("source") ?? "").trim().toLowerCase();
  const linkActivity = (q.get("activity") ?? "").trim().toLowerCase();
  const path = pathname.replace(/\/+$/, "") || "/";
  const challenge = /^\/challenges\/([a-z0-9-]+)$/.exec(path)?.[1] ?? "";

  let source = "direct";
  if (path === "/") source = "home";
  else if (path === "/activities") source = "activities";
  else if (challenge) source = "challenge";
  else if (path === "/submit-idea") source = "idea";
  if (fromLink) source = (REGISTRATION_SOURCES as readonly string[]).includes(fromLink) ? fromLink : "other";

  const activityId = SLUG.test(linkActivity) ? linkActivity : SLUG.test(challenge) ? challenge : "";
  return { source, activityId };
}
