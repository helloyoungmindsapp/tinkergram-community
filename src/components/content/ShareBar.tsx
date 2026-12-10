"use client";

import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import { withBase } from "@/lib/base-path";
import { Check, Copy, Share, WhatsApp } from "@/components/ui/glyphs";

/**
 * Share a challenge or update: WhatsApp, copy the link (for Instagram and anywhere else), and the phone's own
 * share sheet where the browser has one. Plain links only: no third-party scripts, tracking or counters.
 */
export function ShareBar({ path, title, light = false }: { path: string; title: string; light?: boolean }) {
  const [url, setUrl] = useState(`${siteConfig.url}${withBase(path)}`);
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    // The address actually in use (www, or a preview), so shared links always open the same page.
    setUrl(`${window.location.origin}${withBase(path)}`);
    setCanShare(typeof navigator.share === "function");
  }, [path]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy this link:", url);
    }
  }

  const text = `${title} — TinkerGram Community`;
  const btn = light ? "btn-light min-h-11 px-4" : "btn min-h-11 border-brand-line bg-white px-4 text-brand hover:border-brand";

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <a className={btn} href={`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`} target="_blank" rel="noopener noreferrer">
        <WhatsApp size={18} />
        WhatsApp
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
      <button type="button" className={btn} onClick={copy}>
        {copied ? <Check size={18} /> : <Copy size={18} />}
        {copied ? "Link copied" : "Copy link"}
      </button>
      {canShare && (
        <button type="button" className={btn} onClick={() => navigator.share({ title: text, url }).catch(() => {})}>
          <Share size={18} />
          More
        </button>
      )}
      <span className="sr-only" role="status" aria-live="polite">{copied ? "Link copied" : ""}</span>
    </div>
  );
}
