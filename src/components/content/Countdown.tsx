"use client";

import { daysUntil, statusAt, type Challenge } from "@/content/challenges";
import { useNow } from "./LiveStatus";

/** "Opens in 8 days" / "Open: 5 days left" / "Closed", by the visitor's clock. */
export function Countdown({ challenge, builtAt, className = "" }: { challenge: Challenge; builtAt: string; className?: string }) {
  const now = useNow(builtAt);
  const s = statusAt(challenge, now);
  const plural = (n: number) => `${n} day${n === 1 ? "" : "s"}`;
  const text =
    s === "upcoming" && challenge.opens
      ? daysUntil(challenge.opens, now) <= 1
        ? "Opens tomorrow"
        : `Opens in ${plural(daysUntil(challenge.opens, now))}`
      : s === "active" && challenge.closes
        ? daysUntil(challenge.closes, now) <= 1
          ? "Last day to enter!"
          : `Open: ${plural(daysUntil(challenge.closes, now))} left`
        : "Closed";
  return (
    <p className={`tag inline-flex border-[3px] border-ink bg-sun px-3 py-1.5 text-ink shadow-[3px_3px_0_var(--color-ink)] ${className}`} aria-live="polite">
      {text}
    </p>
  );
}
