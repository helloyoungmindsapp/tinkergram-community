"use client";

import { useEffect, useState } from "react";
import { REVIEW_CLOCK } from "@/config/flags";
import { statusAt, statusLine, type Challenge } from "@/content/challenges";
import { StatusBadge, challengeTone } from "./StatusBadge";

/**
 * The visitor's clock. Local review builds only: ?now=2027-01-07 shows that one page as on that day. It is never
 * saved, so every other page keeps showing today. Never part of the live site.
 */
function clock(): Date {
  if (REVIEW_CLOCK) {
    const day = new URLSearchParams(window.location.search).get("now") ?? "";
    const t = Date.parse(day.length === 10 ? `${day}T12:00:00+05:30` : day);
    if (Number.isFinite(t)) return new Date(t);
  }
  return new Date();
}

/**
 * The current time, for date-based statuses on a static site. The first render uses the build time
 * (`initialIso`) so the browser's markup matches the exported HTML; then it switches to the real
 * time and refreshes every minute.
 */
export function useNow(initialIso: string): Date {
  const [now, setNow] = useState(() => new Date(initialIso));
  useEffect(() => {
    setNow(clock());
    const t = window.setInterval(() => setNow(clock()), 60_000);
    return () => window.clearInterval(t);
  }, []);
  return now;
}

/** Status pill that follows the challenge's dates: "Starts 18 Dec", "3 days left", "Completed". */
export function ChallengeStatusPill({ challenge, builtAt, className }: { challenge: Challenge; builtAt: string; className?: string }) {
  const now = useNow(builtAt);
  return (
    <StatusBadge tone={challengeTone[statusAt(challenge, now)]} className={className}>
      {statusLine(challenge, now)}
    </StatusBadge>
  );
}

/** Renders children only while the challenge has one of the given statuses (by the visitor's clock). */
export function WhenStatus({
  challenge,
  builtAt,
  is,
  children,
}: {
  challenge: Challenge;
  builtAt: string;
  is: ReturnType<typeof statusAt>[];
  children: React.ReactNode;
}) {
  const now = useNow(builtAt);
  return is.includes(statusAt(challenge, now)) ? <>{children}</> : null;
}
