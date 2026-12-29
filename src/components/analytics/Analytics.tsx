"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { ANALYTICS_ENABLED, CONSENT_EVENT, pageLocation, readConsent, saveConsent, startAnalytics, stopAnalytics, track, type AnalyticsEvent, type Consent } from "@/lib/analytics";

const subscribe = (cb: () => void) => {
  window.addEventListener(CONSENT_EVENT, cb);
  return () => window.removeEventListener(CONSENT_EVENT, cb);
};

/** "loading" in the static HTML, so the notice never flashes for someone who has already chosen. */
const useConsent = () => useSyncExternalStore<Consent | "loading">(subscribe, readConsent, () => "loading");

/** Mounted once for all pages. Renders nothing at all unless the site is built with a GTM container ID. */
export function Analytics() {
  return ANALYTICS_ENABLED ? <Active /> : null;
}

const labelOf = (el: Element) => el.getAttribute("data-cta") ?? (el.textContent ?? "").replace(/\s+/g, " ").replace(/\(opens in a new tab\)/, "").trim();

/** One listener for every link and button, so pages need no analytics code of their own. */
function onClick(e: MouseEvent) {
  const el = (e.target as Element | null)?.closest?.("a,button");
  if (!el) return;
  const where = el.closest("header.sticky") ? "header" : el.closest("footer") ? "footer" : el.closest('[role="dialog"]') ? "popup" : (el.closest("section[aria-labelledby]")?.getAttribute("aria-labelledby") ?? "page");
  const tagged = el.closest<HTMLElement>("[data-track]")?.dataset;
  if (tagged?.track) return track(tagged.track as AnalyticsEvent, { cta_name: tagged.cta, cta_location: where, session_category: tagged.session });
  if (el.tagName !== "A") return;
  const href = (el as HTMLAnchorElement).href;
  if (/^https:\/\/(www\.)?instagram\.com\//.test(href)) return track("instagram_click", { cta_location: where });
  if (/^https:\/\/(wa\.me|chat\.whatsapp\.com)\//.test(href)) return track("whatsapp_click", { cta_location: where });
  if (where === "header" || where === "footer") track("nav_click", { cta_name: labelOf(el), cta_location: where });
  else if (/\bbtn-/.test(el.className)) track("cta_click", { cta_name: labelOf(el), cta_location: where });
}

/** Session cards: `toggle` doesn't bubble, so it is caught on the way down. */
function onToggle(e: Event) {
  const d = e.target as HTMLDetailsElement;
  const card = d.closest<HTMLElement>("[data-programme]");
  if (!d.open || !card) return;
  const p = { session_category: card.dataset.session, cta_name: card.dataset.programme };
  track("session_details_expand", p);
  if (d.querySelector("img")) track("poster_view", p);
}

function Active() {
  const consent = useConsent();
  const pathname = usePathname();
  const last = useRef("");

  useEffect(() => {
    if (consent === "granted") startAnalytics();
    else if (consent !== "loading") stopAnalytics();
  }, [consent]);

  // One page_view for each page, sent from here only (the GA4 tag's own page view is switched off).
  useEffect(() => {
    if (consent !== "granted" || last.current === pathname) return;
    last.current = pathname;
    // A moment later, so the new page's title is in place.
    const t = setTimeout(() => {
      track("page_view", {}, { page_location: pageLocation(window.location.href), page_title: document.title });
      if (/\/register\/?$/.test(pathname)) track("membership_page_view", { form_type: "membership" });
      if (/\/tinkering-series\/?$/.test(pathname)) track("tinkering_series_view");
    }, 150);
    const seen = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          seen.unobserve(en.target);
          track((en.target as HTMLElement).dataset.trackView as AnalyticsEvent, { session_category: (en.target as HTMLElement).dataset.session });
        }),
      { threshold: 0.6 },
    );
    document.querySelectorAll("[data-track-view]").forEach((el) => seen.observe(el));
    // The timer is left to run if consent state re-renders; the observer goes with the page.
    return () => {
      clearTimeout(t);
      seen.disconnect();
    };
  }, [consent, pathname]);

  useEffect(() => {
    document.addEventListener("click", onClick, true);
    document.addEventListener("toggle", onToggle, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("toggle", onToggle, true);
    };
  }, []);

  if (consent !== null) return null;
  return (
    <section aria-label="Analytics choice" className="fixed inset-x-0 bottom-0 z-30 border-t-[3px] border-ink bg-white p-4">
      <div className="container-page flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-[15px] leading-snug font-semibold">
          May we count visits with Google Analytics? It shows us which pages help. No names or form answers are included, and there are no ads. Under 18? Ask your
          parent or guardian to choose.{" "}
          <Link href="/privacy/" className="link">
            Privacy Policy
          </Link>
        </p>
        <div className="flex shrink-0 gap-3">
          <button type="button" className="btn-secondary min-h-11 flex-1 px-5 text-[15px]" onClick={() => saveConsent("denied")}>
            No thanks
          </button>
          <button type="button" className="btn-secondary min-h-11 flex-1 px-5 text-[15px]" onClick={() => saveConsent("granted")}>
            Allow
          </button>
        </div>
      </div>
    </section>
  );
}

/** On the Privacy Policy: change the choice at any time. */
export function AnalyticsChoice() {
  const consent = useConsent();
  if (!ANALYTICS_ENABLED) return null;
  return (
    <p>
      Your choice in this browser: <strong>{consent === "granted" ? "allowed" : consent === "denied" ? "not allowed" : "not chosen yet"}</strong>.{" "}
      {(consent === "granted" || consent === "denied") && (
        <button type="button" className="link" onClick={() => saveConsent(consent === "granted" ? "denied" : "granted")}>
          {consent === "granted" ? "Turn analytics off" : "Allow analytics"}
        </button>
      )}
    </p>
  );
}
