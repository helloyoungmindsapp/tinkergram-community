"use client";

import { useEffect } from "react";
import { ContactLine } from "@/components/ui/ContactLine";

const KEY = "tg-auto-reload";

/** The page's code could not be downloaded: a tab left open during a site update, or a dropped connection. */
const isLoadFailure = (e: Error) => e.name === "ChunkLoadError" || /failed to load chunk|loading chunk|dynamically imported module/i.test(e.message);

/** True at most once a minute, so a file that keeps failing can never cause a reload loop. */
function mayAutoReload() {
  try {
    if (Date.now() - Number(window.sessionStorage.getItem(KEY) ?? 0) < 60_000) return false;
    window.sessionStorage.setItem(KEY, String(Date.now()));
    return true;
  } catch {
    return false; // no storage: leave it to the button
  }
}

/** Same address, freshly downloaded. With a #section, go to that section instead of the old scroll position. */
function reloadPage() {
  if (window.location.hash) window.history.scrollRestoration = "manual";
  window.location.reload();
}

export default function ErrorPage({ error }: { error: Error; reset: () => void }) {
  useEffect(() => {
    if (isLoadFailure(error) && navigator.onLine && mayAutoReload()) reloadPage();
  }, [error]);

  return (
    <main id="main" className="container-page flex flex-1 flex-col items-start justify-center gap-4 py-20">
      <h1 className="h-display text-4xl text-brand">Something went wrong</h1>
      <p className="text-lg text-brand-muted">Sorry about that. Please try again in a moment.</p>
      {/* A full reload, not reset(): the browser remembers a failed download, so reset() would fail again. */}
      <button type="button" onClick={reloadPage} className="btn-primary">Try again</button>
      <ContactLine lead="Still stuck?" />
    </main>
  );
}
