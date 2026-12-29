/**
 * TinkerGram's own analytics (Google Tag Manager → Google Analytics 4). OFF unless the site is built with
 * NEXT_PUBLIC_GTM_ID, and even then nothing is loaded or recorded until the visitor chooses "Allow".
 * Setup, events and privacy rules: docs/ANALYTICS.md.
 *
 * Never send personal details. track() only passes the parameters listed here, and drops any value that looks
 * like an email address, a phone number or a Member ID. Never pass anything typed into a form.
 */
const RAW_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim() ?? "";
export const GTM_ID = /^GTM-[A-Z0-9]{4,12}$/.test(RAW_ID) ? RAW_ID : "";
export const ANALYTICS_ENABLED = GTM_ID !== "";

export type AnalyticsEvent =
  | "page_view"
  | "cta_click"
  | "nav_click"
  | "membership_page_view"
  | "membership_form_start"
  | "membership_registration_success"
  | "tech_session_view"
  | "tinkering_series_view"
  | "session_category_select"
  | "session_details_expand"
  | "poster_view"
  | "young_maker_apply_click"
  | "activity_view"
  | "activity_submission_start"
  | "activity_submission_attempt"
  | "activity_submission_success"
  | "activity_submission_error"
  | "activity_attachment_add"
  | "instagram_click"
  | "whatsapp_click";

const PARAMS = ["activity_id", "activity_category", "session_category", "cta_name", "cta_location", "page_type", "form_type", "submission_status"] as const;
export type AnalyticsParams = Partial<Record<(typeof PARAMS)[number], string>>;

const PERSONAL = /@|\d{6,}|(?:\d[\s()-]*){8,}/;

/** The listed parameters only, short, and nothing that looks personal. Every key is sent, so an old value never lingers in GTM. */
export function cleanParams(params: AnalyticsParams): Record<string, string | undefined> {
  return Object.fromEntries(
    PARAMS.map((k) => {
      const v = params[k];
      return [k, typeof v === "string" && v && !PERSONAL.test(v) ? v.slice(0, 80) : undefined];
    }),
  );
}

type AnalyticsWindow = Window & { dataLayer?: unknown[]; __tgAnalytics?: boolean };

/** Kept in this browser only. */
const CONSENT_KEY = "tg-analytics-consent";
export const CONSENT_EVENT = "tg-analytics-consent-change";
export type Consent = "granted" | "denied" | null;

export function readConsent(): Consent {
  try {
    const v = window.localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

/** Saves the choice; null asks again. */
export function saveConsent(c: Consent) {
  try {
    if (c) window.localStorage.setItem(CONSENT_KEY, c);
    else window.localStorage.removeItem(CONSENT_KEY);
  } catch {
    // No storage: nothing is remembered, so the visitor is asked again next time.
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: c }));
}

/** gtag's calling convention: GTM only understands an `arguments` object here, not an array. */
function gtag(..._args: unknown[]) {
  // eslint-disable-next-line prefer-rest-params
  (window as AnalyticsWindow).dataLayer!.push(arguments);
}

const DENIED = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };

/** Loads the container, once, after consent. Advertising storage always stays denied. */
export function startAnalytics() {
  const w = window as AnalyticsWindow;
  if (!ANALYTICS_ENABLED) return;
  w.dataLayer ??= [];
  if (w.__tgAnalytics === undefined) {
    gtag("consent", "default", { ...DENIED, analytics_storage: "denied" });
    gtag("consent", "update", { analytics_storage: "granted" });
    w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
    document.head.appendChild(s);
  } else if (!w.__tgAnalytics) gtag("consent", "update", { analytics_storage: "granted" });
  w.__tgAnalytics = true;
}

/** Consent withdrawn: stop recording, and remove Google Analytics' cookies from this browser. */
export function stopAnalytics() {
  const w = window as AnalyticsWindow;
  if (!w.__tgAnalytics) return;
  gtag("consent", "update", { analytics_storage: "denied" });
  w.__tgAnalytics = false;
  const domain = location.hostname.split(".").slice(-2).join(".");
  for (const c of document.cookie.split(";")) {
    const name = c.split("=")[0].trim();
    if (/^_ga/.test(name)) for (const d of ["", `;domain=.${domain}`]) document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/${d}`;
  }
}

/** Records one event. Does nothing unless analytics is configured and allowed. */
export function track(event: AnalyticsEvent, params: AnalyticsParams = {}, page?: { page_location: string; page_title: string }) {
  if (typeof window === "undefined" || !(window as AnalyticsWindow).__tgAnalytics) return;
  (window as AnalyticsWindow).dataLayer!.push({ event, ...cleanParams({ page_type: pageType(location.pathname), ...params }), ...page });
}

/** "home", "activity", "challenge", … instead of a full address. */
export function pageType(pathname: string): string {
  const [a, b] = pathname.replace(/^\/tinkergram-community(?=\/|$)/, "").split("/").filter(Boolean);
  if (!a) return "home";
  if (a === "whats-happening") return b ? "activity" : "whats_happening";
  if (a === "challenges") return b ? "challenge" : "challenges";
  return a.replace(/-/g, "_");
}

/** The address without anything but campaign (UTM) parameters. */
export function pageLocation(href: string): string {
  const u = new URL(href);
  const keep = new URLSearchParams([...u.searchParams].filter(([k, v]) => /^utm_(source|medium|campaign|term|content|id)$/.test(k) && !PERSONAL.test(v)));
  const q = keep.toString();
  return `${u.origin}${u.pathname}${q ? `?${q}` : ""}`;
}
