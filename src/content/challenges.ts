import { configuredUrl } from "@/config/site";

/**
 * TinkerGram challenges. Add a new challenge by adding one object here: it gets its card on /challenges,
 * its own page at /challenges/<slug>/, a sitemap entry and share links, with no design changes.
 *
 * Only fill in what is real. Every optional field is hidden when it is empty: never invent a deadline,
 * age group, difficulty, prize or rule just to fill a space.
 */
export type ChallengeStatus = "active" | "upcoming" | "completed";

export type MissionArtKey = "decoration" | "gift" | "robot";

export type Mission = {
  /** Short label for cards and form headings, e.g. "Future decoration". */
  short: string;
  title: string;
  /** What the mission is about. */
  text: string;
  /** What to explain or show, one item per line. */
  asks?: string[];
  art: MissionArtKey;
};

export type Challenge = {
  /** Permanent URL part: never change it once a challenge has been shared. */
  slug: string;
  title: string;
  /** Short theme label, e.g. "Future thinking". */
  theme: string;
  /** One or two sentences: shown on cards and at the top of the challenge page. */
  intro: string;
  /**
   * Status when no dates are set. With `opens`/`closes`, the status follows the dates instead
   * (see statusAt), in the visitor's browser, so a static page never shows a stale status.
   */
  status: ChallengeStatus;
  /** First moment entries are accepted, ISO 8601 with time zone, e.g. "2026-12-18T00:00:00+05:30". */
  opens?: string;
  /** Last moment entries are accepted, ISO 8601 with time zone. */
  closes?: string;
  /** Shown first on the homepage. */
  featured?: boolean;
  /** The challenge's own three steps (short labels), shown on the card and page. */
  steps: [string, string, string];
  /** Illustrated cover drawn in code (see components/content/ChallengeCovers.tsx). */
  cover: "christmas-2050" | "upgrade-2027";
  /** Optional photo or artwork in /public, e.g. "/images/challenges/christmas-in-2050.jpg". Replaces the illustration. */
  image?: string;
  accent: "indigo" | "sun";

  // Optional details: shown only when filled in.
  /** Small line above the title on the challenge page. */
  eyebrow?: string;
  /** Big question under the title. */
  question?: string;
  /** Welcome paragraph(s). */
  welcome?: string[];
  ageGroup?: string;
  difficulty?: "Easy" | "Medium" | "Hard";
  /** The problem or opportunity, in a few sentences. */
  opportunity?: string;
  /** Missions: a challenge with missions gets its own entry form, one creation per mission. */
  missions?: Mission[];
  /** Ways students can create their entries. */
  formats?: string[];
  /** Reward, exactly as announced by the team. */
  reward?: { headline: string; text: string };
  /** Submission instructions, one line each. */
  submitSteps?: string[];
  /** Short reminder shown with the submission instructions. */
  submitReminder?: string;
  /** Closing sign-off. */
  closing?: string;
  /** What participants need to do, one item per line. */
  tasks?: string[];
  /** Rules specific to this challenge (the community guidelines apply to every challenge anyway). */
  rules?: string[];
  /** External worksheet or resource page for this challenge, from an env variable. Never invent one. */
  resourcesUrl?: string | null;

  /** The event artwork (WebP in /public/events), used on cards and the challenge page. */
  /**
   * `fit: "contain"` shows the whole picture in any frame (never cropped), on `matte`, the picture's own edge colour,
   * so the frame looks filled. Without it the picture covers its frame.
   */
  artwork?: { src: string; srcSet: string; width: number; height: number; alt: string; fit?: "contain"; matte?: string };
  /** Programme line shown with the title, e.g. "TinkerGram | Startup IRL". */
  programme?: string;
  /** Dated tasks, shown as a numbered timeline on the challenge page. */
  timeline?: { title: string; date: string; text: string[] }[];
  /** A short reassurance box. */
  reassurance?: { title: string; text: string };
  /** Exactly as announced, for the details box. */
  periodLabel?: string;
  deadlineLabel?: string;
  /**
   * The challenge's official Google Form. When it is set, REGISTER NOW checks membership and then opens it,
   * and the site's own entry form is not offered for this challenge (one place for entries). Without it,
   * entries use the site's own form, which posts to the Apps Script backend.
   */
  externalFormUrl?: string | null;
};

/** Only a Google Forms address is accepted as a challenge's external form. */
function googleFormUrl(value: string | undefined): string | null {
  const url = configuredUrl(value);
  if (!url) return null;
  const host = new URL(url).hostname;
  return host === "docs.google.com" || host === "forms.gle" ? url : null;
}

/**
 * The official Google Forms, as the team shared them. The form IDs are unchanged; the share-link extras
 * (usp=sharing and ouid, which identifies the sharer's Google account) are left off. Never swap these two.
 */
const OFFICIAL_FORMS = {
  "christmas-in-2050": "https://docs.google.com/forms/d/e/1FAIpQLSfzH7aJO1XLylgjG0R8y5aRRB7upEEAqjgEg5MpawjqnLkh9A/viewform",
  "the-2027-upgrade": "https://docs.google.com/forms/d/e/1FAIpQLScXBUm5BPH1WIgKCdrDdFmwsVzVCyXcpbmq0FGmjnF_2kd0DQ/viewform",
} as const;

export const challenges: Challenge[] = [
  {
    slug: "christmas-in-2050",
    title: "Christmas in 2050",
    theme: "Future thinking",
    eyebrow: "TinkerGram Build Room",
    question: "What will Christmas look like in 2050?",
    intro:
      "Three creative missions: a future Christmas decoration, a special gift and a Christmas helper robot. Create them your way and share your imagination.",
    welcome: [
      "Welcome, Young Creator!",
      "It's time to bring your imagination to life through three exciting creative missions!",
    ],
    status: "upcoming",
    opens: "2026-12-18T00:00:00+05:30",
    closes: "2026-12-24T23:59:59+05:30",
    featured: true,
    steps: ["Decoration", "Gift", "Helper robot"],
    cover: "christmas-2050",
    accent: "indigo",
    missions: [
      {
        short: "Future decoration",
        title: "Future Christmas decoration",
        text: "Design a futuristic and unique Christmas decoration for your home in 2050.",
        asks: [
          "What does it look like?",
          "What makes it different from today's decorations?",
          "What materials or technology would you use?",
        ],
        art: "decoration",
      },
      {
        short: "Special gift",
        title: "A special Christmas gift",
        text: "Invent a special gift people might exchange in 2050. Show us your invention and explain:",
        asks: ["What is it?", "Who would you give it to?", "What makes it unique?"],
        art: "gift",
      },
      {
        short: "Helper robot",
        title: "Your Christmas helper robot",
        text: "Design a robot that can help people during Christmas celebrations.",
        asks: [
          "Give it a name.",
          "What are its special abilities?",
          "How does it make Christmas easier or more enjoyable?",
        ],
        art: "robot",
      },
    ],
    formats: ["AI tools", "3D designing", "Drawings and sketches", "Handmade models", "Digital designs", "Animations"],
    reward: {
      headline: "Win ₹500",
      text: "One selected young creator will receive ₹500 for their creativity and imagination!",
    },
    submitSteps: [
      "Complete all three creations.",
      "Upload your work.",
      "Write a short explanation of each idea.",
      "Send it through the form before December 24.",
    ],
    externalFormUrl: googleFormUrl(OFFICIAL_FORMS["christmas-in-2050"]),
    submitReminder:
      "We're not looking for perfect designs. We want to see YOUR imagination, YOUR ideas and YOUR creativity!",
    closing: "All the best, Young Creators! Let's discover Christmas in 2050!",
    resourcesUrl: configuredUrl(process.env.CHALLENGE_CHRISTMAS_2050_URL),
    artwork: {
      src: "/events/christmas-in-2050-1280.webp",
      srcSet: "/events/christmas-in-2050-640.webp 640w, /events/christmas-in-2050-1280.webp 1280w",
      width: 1280,
      height: 767,
      alt: "A Christmas tree drawn with yellow lines, a drone carrying a gift and a small yellow robot on green hills under the moon",
    },
    periodLabel: "December 18–24, 2026",
    deadlineLabel: "December 24, 11:59 PM IST",
  },
  {
    slug: "the-2027-upgrade",
    title: "The 2027 Upgrade",
    theme: "Real-world fix",
    eyebrow: "TinkerGram | Startup IRL",
    programme: "TinkerGram | Startup IRL",
    question: "Don't just make a New Year's resolution. Make a solution!",
    intro: "A challenge to identify a real problem, develop a solution and design an idea that could make 2027 better.",
    welcome: [
      "Think about the problems you faced or noticed in 2026. What if one of your ideas could solve a problem and make 2027 better?",
      "Through this challenge, you'll develop your own solution in three simple steps.",
    ],
    status: "upcoming",
    opens: "2026-12-18T00:00:00+05:30",
    closes: "2026-12-24T23:00:00+05:30",
    steps: ["Problem", "Solution", "Design"],
    cover: "upgrade-2027",
    accent: "sun",
    timeline: [
      {
        title: "Identify the problem",
        date: "December 20",
        text: [
          "Find a real problem you experienced or noticed in 2026.",
          "It could be something at school, at home or in your neighbourhood.",
          "Understand who faces it and why it needs a solution.",
        ],
      },
      {
        title: "Find a solution",
        date: "December 21",
        text: ["Think of different ways to solve the problem.", "Choose your best idea and explain how it works and how it could help people."],
      },
      {
        title: "Design your idea",
        date: "December 23",
        text: [
          "Bring your idea to life through a drawing, sketch, digital design or simple model.",
          "Show what your solution looks like and how it works.",
        ],
      },
    ],
    reassurance: {
      title: "You don't need to be an expert!",
      text: "You don't need coding skills, startup experience or a working prototype. A simple idea that solves a real problem is enough!",
    },
    reward: { headline: "Win ₹500", text: "₹500 for the winner." },
    periodLabel: "December 18–24, 2026",
    deadlineLabel: "December 24, 11:00 PM IST",
    submitSteps: ["Complete all three tasks.", "Submit your work together through the official form."],
    closing: "One problem. One idea. One upgrade for 2027.",
    resourcesUrl: configuredUrl(process.env.CHALLENGE_2027_UPGRADE_URL),
    externalFormUrl: googleFormUrl(OFFICIAL_FORMS["the-2027-upgrade"]),
    artwork: {
      src: "/events/the-2027-upgrade-970.webp",
      srcSet: "/events/the-2027-upgrade-480.webp 480w, /events/the-2027-upgrade-970.webp 970w",
      width: 970,
      height: 647,
      alt: "A cream card reading 2027 with a loading bar labelled Upgrade and a rocket taking off",
      // The official challenge image: shown whole, never cropped, on its own purple.
      fit: "contain",
      matte: "#50278B",
    },
  },
];

export const CHALLENGE_STATUS_LABEL: Record<ChallengeStatus, string> = {
  active: "Open now",
  upcoming: "Coming soon",
  completed: "Completed",
};

/** The challenge's status at a moment: dates win over the stored status. */
export function statusAt(c: Challenge, now: Date): ChallengeStatus {
  if (c.closes && now.getTime() > Date.parse(c.closes)) return "completed";
  if (c.opens && now.getTime() < Date.parse(c.opens)) return "upcoming";
  if (c.opens || c.closes) return "active";
  return c.status;
}

/** Whole days from `now` until `iso` (rounded up), never below 0. */
export function daysUntil(iso: string, now: Date): number {
  return Math.max(0, Math.ceil((Date.parse(iso) - now.getTime()) / 86_400_000));
}

/** "18 December 2026" in India time, for dates with a time zone. */
export function formatChallengeDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }): string {
  return new Intl.DateTimeFormat("en-IN", { ...opts, timeZone: "Asia/Kolkata" }).format(new Date(iso));
}

/** Short status line for a challenge at a moment, e.g. "Starts 18 Dec" or "3 days left". */
export function statusLine(c: Challenge, now: Date): string {
  const s = statusAt(c, now);
  if (s === "upcoming" && c.opens) return `Starts ${formatChallengeDate(c.opens, { day: "numeric", month: "short" })}`;
  if (s === "active" && c.closes) {
    const d = daysUntil(c.closes, now);
    return d <= 1 ? "Last day to enter" : `${d} days left`;
  }
  if (s === "completed" && c.closes) return `Closed ${formatChallengeDate(c.closes, { day: "numeric", month: "short" })}`;
  return CHALLENGE_STATUS_LABEL[s];
}

/**
 * The one place a challenge link is built. Phase 2 (membership access) can route members and visitors
 * differently here without touching any card or page.
 */
export function challengeHref(slug: string): string {
  return `/challenges/${slug}/`;
}

/**
 * Full-page entry form for a challenge without missions (the no-JavaScript fallback of the entry popup).
 * Mission challenges take entries on their own page, at #enter.
 */
export function entryHref(c: Pick<Challenge, "slug" | "missions">): string {
  return c.missions ? `${challengeHref(c.slug)}#enter` : `${challengeHref(c.slug)}enter/`;
}

/** Challenges that get a /challenges/<slug>/enter/ page. */
export function entryFormChallenges(): Challenge[] {
  return challenges.filter((c) => !c.missions);
}

export function getChallenge(slug: string): Challenge | undefined {
  return challenges.find((c) => c.slug === slug);
}

export function challengesByStatus(status: ChallengeStatus, now: Date = new Date()): Challenge[] {
  return challenges.filter((c) => statusAt(c, now) === status);
}

/** Challenges a general idea can be entered for: open now and without their own mission form. */
export function ideaFormChallenges(now: Date = new Date()): Challenge[] {
  return challenges.filter((c) => statusAt(c, now) === "active" && !c.missions && !c.externalFormUrl);
}

/** Homepage spotlight: the featured challenge if it isn't finished, else the first open one. */
export function spotlightChallenge(now: Date = new Date()): Challenge | undefined {
  return (
    challenges.find((c) => c.featured && statusAt(c, now) !== "completed") ??
    challenges.find((c) => statusAt(c, now) === "active")
  );
}
