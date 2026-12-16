/**
 * The four TinkerGram experiences. TinkerGram is the umbrella community; these are the ways to take part.
 * Keep the text short: one line each. Never add dates, venues or results that are not confirmed.
 *
 * Photos and videos: put real files in /public/experiences/<slug>/ and list them in `media`. Only real
 * TinkerGram activity, and only students whose parent or guardian has agreed. A video needs a poster image.
 * Sessions: add a What's Happening item with `experience: "<slug>"` and it appears on that page.
 */
export type ExperienceSlug = "build-room" | "weekly-challenges" | "workshops" | "startup-irl";

export type ExperienceMedia =
  | { kind: "photo"; src: string; alt: string; caption?: string }
  | { kind: "video"; src: string; poster: string; alt: string; caption?: string };

export type Experience = {
  slug: ExperienceSlug;
  /** Who it is for (community spaces only), shown as a small label. */
  audience?: string;
  /** Two-sentence description for the homepage space cards. */
  blurb?: string;
  /** Short tags for the space cards. */
  tags?: string[];
  /** Page address. Spaces live on the homepage; challenges and workshops on Activities. */
  href: string;
  name: string;
  /** Short name for small spaces (menu chips). */
  short: string;
  /** One line. */
  line: string;
  /** Three short moments: what you actually do there. */
  moments: [string, string, string];
  /** Optional plain note shown under the moments. */
  note?: string;
  media: ExperienceMedia[];
};

export const experiences: Experience[] = [
  {
    slug: "build-room",
    href: "/#build-room",
    name: "Build Room",
    short: "Build Room",
    audience: "Makers & tinkerers",
    line: "Experiment, explore and build things.",
    blurb: "A place to experiment, make things, share projects and learn alongside other curious students. You don't need a finished project to take part.",
    tags: ["Make", "Experiment", "Share"],
    moments: ["Get hands-on with real tech", "Experiment, break it, fix it", "Build something that works"],
    media: [],
  },
  {
    slug: "weekly-challenges",
    href: "/activities/#challenges",
    name: "Weekly Challenges",
    short: "Challenges",
    line: "Open creative challenges. Solve them your way.",
    moments: ["Pick a challenge", "Make your answer: draw, build, code", "Show what you made"],
    media: [],
  },
  {
    slug: "workshops",
    href: "/activities/#workshops",
    name: "Silly Idea → Startup",
    short: "Workshops",
    line: "Offline workshops: see how odd ideas can become businesses.",
    moments: ["Bring your silliest idea", "Spot the opportunity hiding in it", "See how a startup could begin"],
    note: "In person and hands-on. You do the thinking, not the listening.",
    media: [],
  },
  {
    slug: "startup-irl",
    href: "/#startup-irl",
    name: "Startup IRL",
    short: "Startup IRL",
    audience: "Young founders",
    blurb: "For students with a startup idea, a project in progress or the curiosity to build something of their own.",
    tags: ["Connect", "Get feedback", "Build together"],
    line: "Meet, talk, share ideas and explore startups together.",
    moments: ["Share your startup idea", "Swap feedback and fixes", "Show your progress, learn from others"],
    note: "Not a course. Not a competition. Just students building things, together.",
    media: [],
  },
];

export function getExperience(slug: ExperienceSlug): Experience {
  const e = experiences.find((x) => x.slug === slug);
  if (!e) throw new Error(`Unknown experience: ${slug}`);
  return e;
}
