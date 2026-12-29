import { formatChallengeDate, type Challenge, type ChallengeStatus } from "./challenges";

/**
 * Weekly activities with their own form on this site, such as What If Wednesday. Add one by adding one object:
 * it gets a card on /whats-happening/ and its page at /whats-happening/<slug>/. It moves by itself, by the
 * visitor's clock: hidden before `opens`, under This Week until `closes`, then under Past Activities.
 *
 * The backend decides by its own clock whether an idea is accepted, so the same ID and dates must also be in
 * apps-script/Activities.js (or in the Script Property ACTIVITY_<id>). See docs/ADD-AN-ACTIVITY.md.
 */
export type ActivityCategory = "What If Wednesday";

export type Activity = {
  /** Permanent, e.g. "WIW-001": numbers the submissions. */
  id: string;
  /** Permanent page address. */
  slug: string;
  category: ActivityCategory;
  /** As shown: "#001". */
  edition: string;
  title: string;
  /** One or two sentences for the card. */
  summary: string;
  opens: string;
  /** Last moment ideas are accepted. Leave it out until it is confirmed: the activity then stays open under This Week. */
  closes?: string;
  facts: { label: string; value: string }[];
  /** Optional cover, shown whole at its own proportions. Without one, the page and cards use text only. */
  artwork?: NonNullable<Challenge["artwork"]>;
  story: string[];
  /** `steps` are numbered; `ask` and `prompts` suit an open question with example ideas. */
  challenge: { ask?: string; prompts?: string[]; steps?: string[]; how: string };
  closing: string;
  ideaPlaceholder: string;
};

/** What If Wednesday's picture: on the programme card (when the current activity has no cover) and as the cover of #001. */
export const WHAT_IF_PICTURE: NonNullable<Activity["artwork"]> = {
  src: "/programmes/what-if-wednesday-1200.webp",
  srcSet: "/programmes/what-if-wednesday-640.webp 640w, /programmes/what-if-wednesday-1200.webp 1200w, /programmes/what-if-wednesday.webp 2048w",
  width: 2048,
  height: 1024,
  alt: "Illustration of a classroom of the future: a boy shrugs beside a dog, a teacher writes in the air with light, and glass tubes and domes fill the sky outside.",
  fit: "contain",
};

export const activities: Activity[] = [
  {
    id: "WIW-001",
    slug: "what-if-you-could-redesign-your-school",
    category: "What If Wednesday",
    edition: "#001",
    title: "What if you could redesign your school?",
    summary: "Imagine your school gave you complete freedom to change anything.",
    opens: "2026-12-30T00:00:00+05:30",
    // No `closes` yet: the deadline is not confirmed. Add it here and in the backend together.
    facts: [
      { label: "Focus", value: "Creative Thinking" },
      { label: "Format", value: "Online Activity" },
      { label: "Participation", value: "Free" },
    ],
    artwork: WHAT_IF_PICTURE,
    story: ["Would you change the classrooms? Introduce a new subject? Invent something to make school life easier? Or create a completely different way of learning?"],
    challenge: {
      steps: ["Think of one thing you would change about your school.", "Imagine a creative alternative.", "Tell us what you would change and why."],
      how: "You can explain your idea in words or share a drawing.",
    },
    closing: "There's no right or wrong answer. Let your imagination take over!",
    ideaPlaceholder: "What would you change about your school? How would your idea make it better?",
  },
];

/** Same rule as the challenges and the backend: open from `opens` up to and including `closes`. */
export function activityStatus(a: Pick<Activity, "opens" | "closes">, now: Date): ChallengeStatus {
  if (a.closes && now.getTime() > Date.parse(a.closes)) return "completed";
  return now.getTime() < Date.parse(a.opens) ? "upcoming" : "active";
}

export function getActivity(slug: string): Activity | undefined {
  return activities.find((a) => a.slug === slug);
}

export function activityHref(slug: string): string {
  return `/whats-happening/${slug}/`;
}

/** "30 December 2026" in India time. */
export const activityDate = (iso: string) => formatChallengeDate(iso);
