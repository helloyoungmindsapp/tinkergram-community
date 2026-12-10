/**
 * What's Happening: events, workshops, community activities, announcements, student achievements and exhibitions.
 * Add an item by adding one object here: it gets its card on /whats-happening, its own page at
 * /whats-happening/<slug>/, a sitemap entry and share links.
 *
 * Only publish real, confirmed items. Student names, photos or work appear only with a parent or guardian's
 * permission (see the Privacy Policy), and never contact details.
 */
export type HappeningCategory = "event" | "workshop" | "community" | "announcement" | "achievement" | "exhibition";
export type HappeningStatus = "upcoming" | "ongoing" | "past";

export type Happening = {
  /** Permanent URL part: never change it once an item has been shared. */
  slug: string;
  title: string;
  category: HappeningCategory;
  status: HappeningStatus;
  /** One or two sentences for the card. */
  summary: string;
  /** The full story, one paragraph per item. */
  body: string[];
  /** ISO date (YYYY-MM-DD), when there is a confirmed one. */
  date?: string;
  /** Optional end date for multi-day items. */
  endDate?: string;
  /** "Online", or a town/venue name. Never a home or school address. */
  location?: string;
  /** Optional photo in /public, e.g. "/images/happenings/launch.jpg". Without one, a branded cover is drawn. */
  image?: string;
  /** Optional button on the item's page, e.g. to a challenge (internal path) or registration. */
  action?: { label: string; href: string };
};

export const happenings: Happening[] = [
  {
    slug: "tinkergram-community-is-open",
    title: "TinkerGram Community is open",
    category: "announcement",
    status: "ongoing",
    date: "2026-12-10",
    summary:
      "The TinkerGram Community website is live: membership is free, two challenges are open, and every student can share a silly idea.",
    body: [
      "TinkerGram is an open innovation and entrepreneurship community for school students, created by YoungMinds.app. The community's new home on the web is now live at tinkergram.org.",
      "Two challenges are open: Christmas in 2050, which asks how families might celebrate in the future, and The 2027 Upgrade, which asks for one fix to a school, street or city.",
      "Membership is free, and a parent or guardian registers the student. Any student can also share an idea at any time with Submit an Idea, with a drawing, photo or document attached.",
    ],
    action: { label: "Explore the challenges", href: "/challenges/" },
  },
];

export const CATEGORY_LABEL: Record<HappeningCategory, string> = {
  event: "Event",
  workshop: "Workshop",
  community: "Community activity",
  announcement: "Announcement",
  achievement: "Student achievement",
  exhibition: "Exhibition",
};

export const HAPPENING_STATUS_LABEL: Record<HappeningStatus, string> = {
  upcoming: "Coming up",
  ongoing: "Happening now",
  past: "Past",
};

export function happeningHref(slug: string): string {
  return `/whats-happening/${slug}/`;
}

export function getHappening(slug: string): Happening | undefined {
  return happenings.find((h) => h.slug === slug);
}

/** Newest first; items without a date go last. */
export function sortedHappenings(list: Happening[] = happenings): Happening[] {
  return [...list].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}

export function formatDate(iso: string, endIso?: string): string {
  const fmt = (s: string) =>
    new Date(`${s}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return endIso && endIso !== iso ? `${fmt(iso)} – ${fmt(endIso)}` : fmt(iso);
}
