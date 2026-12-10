import { configuredUrl } from "@/config/site";

/**
 * TinkerGram challenges. Add a new challenge by adding one object here: it gets its card on /challenges,
 * its own page at /challenges/<slug>/, a sitemap entry and share links, with no design changes.
 *
 * Only fill in what is real. Every optional field is hidden when it is empty: never invent a deadline,
 * age group, difficulty, prize or rule just to fill a space.
 */
export type ChallengeStatus = "active" | "upcoming" | "completed";

export type Challenge = {
  /** Permanent URL part: never change it once a challenge has been shared. */
  slug: string;
  title: string;
  /** Short theme label, e.g. "Future thinking". */
  theme: string;
  /** One or two sentences: shown on cards and at the top of the challenge page. */
  intro: string;
  status: ChallengeStatus;
  /** The challenge's own three steps (short labels), shown on the card and page. */
  steps: [string, string, string];
  /** Illustrated cover drawn in code (see components/content/ChallengeCovers.tsx). */
  cover: "christmas-2050" | "upgrade-2027";
  /** Optional photo or artwork in /public, e.g. "/images/challenges/christmas-in-2050.jpg". Replaces the illustration. */
  image?: string;
  accent: "indigo" | "sun";

  // Optional details: shown only when filled in.
  ageGroup?: string;
  difficulty?: "Easy" | "Medium" | "Hard";
  /** ISO date (YYYY-MM-DD) of the last day for entries. */
  deadline?: string;
  /** The problem or opportunity, in a few sentences. */
  opportunity?: string;
  /** What participants need to do, one item per line. */
  tasks?: string[];
  /** Rules specific to this challenge (the community guidelines apply to every challenge anyway). */
  rules?: string[];
  /** External worksheet or resource page for this challenge, from an env variable. Never invent one. */
  resourcesUrl?: string | null;
};

export const challenges: Challenge[] = [
  {
    slug: "christmas-in-2050",
    title: "Christmas in 2050",
    theme: "Future thinking",
    intro:
      "Snow-making drones? Gifts printed at home? Imagine how families will celebrate Christmas in 2050 — and invent one thing that would make it better.",
    status: "active",
    steps: ["Imagine", "Invent", "Share"],
    cover: "christmas-2050",
    accent: "indigo",
    resourcesUrl: configuredUrl(process.env.CHALLENGE_CHRISTMAS_2050_URL),
  },
  {
    slug: "the-2027-upgrade",
    title: "The 2027 Upgrade",
    theme: "Real-world fix",
    intro:
      "If you could ship one upgrade to your school, street or city in 2027, what would it be? Spot a problem, design the fix, and show how it works.",
    status: "active",
    steps: ["Spot", "Design", "Show"],
    cover: "upgrade-2027",
    accent: "sun",
    resourcesUrl: configuredUrl(process.env.CHALLENGE_2027_UPGRADE_URL),
  },
];

export const CHALLENGE_STATUS_LABEL: Record<ChallengeStatus, string> = {
  active: "Open now",
  upcoming: "Coming soon",
  completed: "Completed",
};

/**
 * The one place a challenge link is built. Phase 2 (membership access) can route members and visitors
 * differently here without touching any card or page.
 */
export function challengeHref(slug: string): string {
  return `/challenges/${slug}/`;
}

export function getChallenge(slug: string): Challenge | undefined {
  return challenges.find((c) => c.slug === slug);
}

export function challengesByStatus(status: ChallengeStatus): Challenge[] {
  return challenges.filter((c) => c.status === status);
}
