import { withBase } from "@/lib/base-path";

/**
 * Central site configuration: every external link lives here and nowhere else.
 *
 * Destinations are read from environment variables at build time, so a link can
 * be assigned (or changed) by editing .env and rebuilding — no code change.
 * A link that is not configured (or is not a valid https URL) is `null`, and the
 * UI shows a "coming soon" state instead of navigating to a broken page.
 * Never invent a destination URL here.
 */

function configuredUrl(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export const siteConfig = {
  name: "TinkerGram Community",
  url: "https://tinkergram.org",
  tagline: "An Open Innovation & Entrepreneurship Community for School Students.",
  description:
    "TinkerGram is an independent community where school students explore technology, share unusual ideas, take on challenges, experiment, collaborate and build innovative thinking.",

  parentOrganisation: { name: "YoungMinds.app", url: "https://youngminds.app" },

  /**
   * Official logo: the original TG symbol file, unmodified (public/brand/tinkergram-logo.svg).
   * The file is an 810 × 1012.5 canvas with the symbol in a 190 × 206 area; `artwork` records
   * where, so the site can frame the symbol with CSS without editing the file.
   */
  logo: {
    src: withBase("/brand/tinkergram-logo.svg"),
    alt: "TinkerGram Community",
    canvas: { width: 810, height: 1012.49997 },
    artwork: { x: 310, y: 403, width: 190, height: 206 },
  },

  contact: {
    email: process.env.CONTACT_EMAIL?.trim() || null,
  },

  /** Official social profiles (handle supplied by the TinkerGram team). */
  social: {
    instagram: { handle: "@tinkergram__community", url: "https://www.instagram.com/tinkergram__community/" },
  },

} as const;

export type Challenge = {
  slug: string;
  title: string;
  intro: string;
  /** Configured destination, or null for "coming soon". */
  url: string | null;
  cover: "christmas-2050" | "upgrade-2027";
  /** Presentation only: short theme label, the three steps shown on the card, and the card's accent. */
  theme: string;
  steps: [string, string, string];
  accent: "indigo" | "sun";
};

/** "This Week in TinkerGram" challenges. Each has its own configurable destination. */
export const weeklyChallenges: Challenge[] = [
  {
    slug: "christmas-in-2050",
    title: "Christmas in 2050",
    intro:
      "Snow-making drones? Gifts printed at home? Imagine how families will celebrate Christmas in 2050 — and invent one thing that would make it better.",
    url: configuredUrl(process.env.CHALLENGE_CHRISTMAS_2050_URL),
    cover: "christmas-2050",
    theme: "Future thinking",
    steps: ["Imagine", "Invent", "Share"],
    accent: "indigo",
  },
  {
    slug: "the-2027-upgrade",
    title: "The 2027 Upgrade",
    intro:
      "If you could ship one upgrade to your school, street or city in 2027, what would it be? Spot a problem, design the fix, and show how it works.",
    url: configuredUrl(process.env.CHALLENGE_2027_UPGRADE_URL),
    cover: "upgrade-2027",
    theme: "Real-world fix",
    steps: ["Spot", "Design", "Show"],
    accent: "sun",
  },
];
