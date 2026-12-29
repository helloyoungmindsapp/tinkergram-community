import type { Challenge } from "./challenges";

/**
 * Founder Friday sessions, listed in the Founder Friday section on What's Happening. Add one object per session.
 *
 * Many founders are students: publish a name, photo or age only with a parent or guardian's permission, exactly as
 * on the approved poster, and never contact details. The meeting link is never put here: it is sent to registered families.
 */
export type FounderSession = {
  id: string;
  founder: string;
  /** e.g. "15 years · Grade 10 · Maharashtra" */
  about: string;
  venture: string;
  tagline: string;
  description: string;
  /** ISO 8601 with +05:30. */
  starts: string;
  ends: string;
  dateLabel: string;
  timeLabel: string;
  place: string;
  /** The official registration form for this session. */
  formUrl: string;
  /** What families should know before registering. */
  note: string;
  /** Shown whole, never cropped. */
  poster: NonNullable<Challenge["artwork"]>;
};

export const founderSessions: FounderSession[] = [
  {
    id: "rishabh-solunke-branlog",
    founder: "Rishabh Solunke",
    about: "15 years · Grade 10 · Maharashtra",
    venture: "Branlog",
    tagline: "Turning everyday essentials into branding opportunities.",
    description: "Meet the 15-year-old founder of Branlog and discover the story behind the business idea.",
    starts: "2027-01-01T17:00:00+05:30",
    ends: "2027-01-01T18:00:00+05:30",
    dateLabel: "Friday, 1 January 2027",
    timeLabel: "5:00 PM to 6:00 PM IST",
    place: "Online",
    formUrl: "https://docs.google.com/forms/d/e/1FAIpQLScd4kKiklLlhDEJagv_w3AOj2KvM_1p_jycDCG3UHSGR-jYNQ/viewform",
    note: "Registration is on Google Forms and needs a parent or guardian's permission. The meeting link is shared on WhatsApp on the day.",
    poster: {
      src: "/founder-friday/rishabh-solunke-branlog.webp",
      srcSet: "/founder-friday/rishabh-solunke-branlog-640.webp 640w, /founder-friday/rishabh-solunke-branlog.webp 1122w",
      width: 1122,
      height: 1402,
      alt: "Founder Friday poster: meet Rishabh Solunke, 15 years, Grade 10, Maharashtra, founder of Branlog. 1 January 2027, online, 5 pm to 6 pm.",
      fit: "contain",
    },
  },
];

export type SessionStatus = "upcoming" | "live" | "finished";

export function sessionStatus(s: Pick<FounderSession, "starts" | "ends">, now: Date): SessionStatus {
  const t = now.getTime();
  return t < Date.parse(s.starts) ? "upcoming" : t <= Date.parse(s.ends) ? "live" : "finished";
}
