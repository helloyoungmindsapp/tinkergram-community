/**
 * The three TinkerGram weekly programmes, shown on What's Happening:
 *
 *   Tech Tuesday       > Tinkering Series > Young Mentor and Tinker Masters
 *   What If Wednesday  > weekly creative activities and challenges
 *   Founder Friday     > founder and entrepreneurship sessions
 *
 * The Tinkering Series is part of Tech Tuesday, never a programme of its own.
 */
export type WeeklyProgrammeId = "tech-tuesday" | "what-if-wednesday" | "founder-friday";

export type WeeklyProgramme = {
  id: WeeklyProgrammeId;
  name: string;
  category: string;
  description: string;
  includes: string[];
  cta: string;
  /** Null: the page of the activity that is open now, else the next one (see WeeklyProgrammes). */
  href: string | null;
};

export const WEEKLY_PROGRAMMES: WeeklyProgramme[] = [
  {
    id: "tech-tuesday",
    name: "Tech Tuesday",
    category: "Technology & Tinkering",
    description: "Hands-on technology sessions where students explore new skills, experiment with tools and build practical projects.",
    includes: ["Tinkering Series, with Young Mentor and Tinker Masters sessions"],
    cta: "Explore Tech Tuesday",
    href: "/tinkering-series/#formats",
  },
  {
    id: "what-if-wednesday",
    name: "What If Wednesday",
    category: "Creative Thinking",
    description: "Interesting weekly activities that encourage students to question possibilities, imagine unusual ideas and think creatively.",
    includes: ["Weekly What If activities", "Creative challenges", "Online idea submissions"],
    cta: "Explore Activities",
    href: null,
  },
  {
    id: "founder-friday",
    name: "Founder Friday",
    category: "Entrepreneurship & Innovation",
    description: "Sessions that introduce students to entrepreneurship, real-world problems, business ideas and the journeys of people who build things.",
    includes: ["Founder-led sessions", "Entrepreneurship learning", "Startup stories and experiences"],
    cta: "Explore Sessions",
    // Its own section on What's Happening. Never Startup IRL, which is a separate community.
    href: "#founder-friday",
  },
];
