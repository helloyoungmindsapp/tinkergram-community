"use client";

import { useEffect } from "react";
import { ContactLine } from "@/components/ui/ContactLine";

const KEY = "tg-auto-reload";
const RETURN_KEY = "tg-return-to";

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

/**
 * Same address, freshly downloaded. Browsers put a reloaded page back at its old scroll position (here, the top of
 * the error screen), so remember the #section and go to it once the new page is there.
 */
function reloadPage() {
  const { hash, pathname } = window.location;
  if (hash) {
    window.history.scrollRestoration = "manual";
    try {
      window.sessionStorage.setItem(RETURN_KEY, pathname + hash);
    } catch {
      // no storage: the page still reloads, with the browser choosing the position
    }
  }
  window.location.reload();
}

/** Runs once per page load (this file is part of every page). Does nothing unless reloadPage() just ran. */
function returnToSection() {
  try {
    const target = window.sessionStorage.getItem(RETURN_KEY);
    if (!target) return;
    window.sessionStorage.removeItem(RETURN_KEY);
    const { hash, pathname } = window.location;
    if (target !== pathname + hash) return;
    const id = decodeURIComponent(hash.slice(1));
    // Fonts and images can still move the page, so line up again when they are in, unless the visitor has taken over.
    let visitorMoved = false;
    const stop = () => (visitorMoved = true);
    for (const type of ["wheel", "touchstart", "pointerdown", "keydown"]) window.addEventListener(type, stop, { once: true, passive: true });
    const go = () => {
      if (!visitorMoved) document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    };
    go();
    document.fonts?.ready.then(go);
    if (document.readyState !== "complete") window.addEventListener("load", () => document.fonts?.ready.then(go), { once: true });
  } catch {
    // no storage, or an address that cannot be decoded: leave the page where it is
  }
}

if (typeof window !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", returnToSection, { once: true });
  else returnToSection();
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
