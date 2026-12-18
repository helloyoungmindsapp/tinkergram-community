/**
 * The four TinkerGram experiences. TinkerGram is the umbrella community; these are the ways to take part.
 * Keep the text short: one line each. Never add dates, venues or results that are not confirmed.
 *
 * Photos and videos: put real files in /public/experiences/<slug>/ and list them in `media`. Only real
 * TinkerGram activity, and only students whose parent or guardian has agreed. A video needs a poster image.
 * Sessions: add a What's Happening item with `experience: "<slug>"` and it appears on that page.
 */
export type ExperienceSlug = "build-room" | "tinkering-series" | "weekly-challenges" | "workshops" | "startup-irl";

export type ExperienceMedia =
  | { kind: "photo"; src: string; alt: string; caption?: string }
  | { kind: "video"; src: string; poster: string; alt: string; caption?: string };

export type Experience = {
  slug: ExperienceSlug;
  /** Page address. Weekly Challenges uses the existing challenges page. */
  href: string;
  name: string;
  /** Short name for small spaces (menu chips). */
  short: string;
  /** The one-line promise shown on the homepage collage. */
  tagline: string;
  /** One line. */
  line: string;
  /** Three short moments: what you actually do there. */
  moments: [string, string, string];
  /** Optional plain note shown under the moments. */
  note?: string;
  media: ExperienceMedia[];
  /** One line for the "Four ways in" collage on What's Happening (the four programmes only). */
  waysLine?: string;
  /** The homepage pair (Build Room and Startup IRL only): description, three activity labels, button. */
  pair?: { description: string; labels: [string, string, string]; cta: string };
};

export const experiences: Experience[] = [
  {
    slug: "build-room",
    href: "/build-room/",
    name: "Build Room",
    short: "Build Room",
    tagline: "Make. Experiment. Share.",
    line: "A place to experiment, make things, share projects and learn alongside other curious students.",
    moments: ["Make things", "Experiment and test", "Share your projects"],
    note: "Christmas in 2050 is a Build Room challenge. The Tinkering Series is where hands-on sessions happen.",
    media: [],
    pair: {
      description: "A place to experiment, make things, share projects and learn alongside other curious students.",
      labels: ["Make", "Experiment", "Share"],
      cta: "Explore Build Room",
    },
  },
  {
    slug: "tinkering-series",
    href: "/tinkering-series/",
    name: "Tinkering Series",
    short: "Tinkering",
    tagline: "Explore. Experiment. Make.",
    line: "Experiment, explore and build things.",
    moments: ["Get hands-on with real tech", "Experiment, break it, fix it", "Build something that works"],
    media: [],
    waysLine: "Hands-on exploration, experimenting and making.",
  },
  {
    slug: "weekly-challenges",
    href: "/challenges/",
    name: "Weekly Challenges",
    short: "Challenges",
    tagline: "A new challenge. A new possibility.",
    line: "Open creative challenges. Solve them your way.",
    moments: ["Pick a challenge", "Make your answer: draw, build, code", "Show what you made"],
    media: [],
    waysLine: "Regular creative challenges that encourage students to identify problems and develop solutions.",
  },
  {
    slug: "workshops",
    href: "/workshops/",
    name: "Silly Idea → Startup",
    short: "Workshops",
    tagline: "What if your silliest idea became something real?",
    line: "Offline workshops: see how odd ideas can become businesses.",
    moments: ["Bring your silliest idea", "Spot the opportunity hiding in it", "See how a startup could begin"],
    note: "In person and hands-on. You do the thinking, not the listening.",
    media: [],
    waysLine: "Offline workshops where students explore unusual ideas and learn how those ideas could become real startup opportunities.",
  },
  {
    slug: "startup-irl",
    href: "/startup-irl/",
    name: "Startup IRL",
    short: "Startup IRL",
    tagline: "A peer group for student founders.",
    line: "Meet, talk, share ideas and explore startups together.",
    moments: ["Share your startup idea", "Swap feedback and fixes", "Show your progress, learn from others"],
    note: "Not a course. Not a competition. Just students building things, together.",
    media: [],
    waysLine: "A space for students who want to explore entrepreneurship, develop ideas and build something of their own.",
    pair: {
      description: "For students with a startup idea, a project in progress or the curiosity to build something of their own.",
      labels: ["Connect", "Get feedback", "Build together"],
      cta: "Explore Startup IRL",
    },
  },
];

export function getExperience(slug: ExperienceSlug): Experience {
  const e = experiences.find((x) => x.slug === slug);
  if (!e) throw new Error(`Unknown experience: ${slug}`);
  return e;
}
