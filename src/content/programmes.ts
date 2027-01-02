/**
 * Completed (and future) Tinkering Series programmes. Shown ONLY on /tinkering-series/: never on the
 * homepage or What's Happening. To add one, copy an object below and edit it (docs/ADD-A-PROGRAMME.md).
 *
 * Only real sessions. Leave out anything that isn't confirmed (date, host): it is simply not shown.
 * This repository is public, so everything written here is public. Never write a student's name, or add a
 * poster showing a student, until their parent or guardian has agreed to it.
 */
export type ProgrammeCategory = "young-makers" | "tinker-master";

export type Programme = {
  /** Unique, lowercase, with hyphens. */
  slug: string;
  title: string;
  category: ProgrammeCategory;
  /** Only for sessions that were originally numbered, e.g. "0001". Never add one afterwards. */
  session?: string;
  /** One or two short sentences. */
  description: string;
  status: "completed" | "upcoming";
  /** YYYY-MM-DD. */
  date?: string;
  /** Host or mentor. Leave `name` out for a student without confirmed permission: only `role` is shown. */
  host?: { name?: string; role?: string };
  /** Shown under View details, in this order. */
  details: { label: string; value: string }[];
  /** The original poster in /public/programmes/, with its real pixel size. Without one, a text tile is shown. */
  poster?: { src: string; width: number; height: number; /** Optional copy 480 px wide, for phones. */ small?: string };
  /** One short word for the text tile. */
  tile: string;
  /** Optional drawing on the text tile. */
  art?: "led" | "database";
};

/**
 * The official Tinkering Series logo for the page heading: the supplied transparent file, only trimmed of its empty
 * margins. Never redraw it, and don't use the blue promotional graphic here.
 */
export const TINKERING_LOGO = { src: "/brand/tinkering-series-logo.webp", width: 1286, height: 545 };

/** Tech Tuesday is the weekly programme. Its two formats; the Tinkering Series then has the two categories below. */
export const TECH_TUESDAY = {
  name: "Tech Tuesday",
  line: "Our weekly technology programme, in two formats.",
  formats: {
    sessions: { name: "Tech Sessions", description: "Technology-focused learning sessions that introduce new technologies, tools and practical skills. Led by students, mentors or experts." },
    tinkering: { name: "Tinkering Series", description: "Hands-on sessions for building, experimenting and practical projects." },
  },
} as const;

/** `name` is the category; `badge` labels one session. */
export const PROGRAMME_CATEGORIES: Record<ProgrammeCategory, { name: string; badge: string; line: string; who: string; description: string }> = {
  "young-makers": {
    name: "Young Mentor",
    badge: "Young Mentor",
    line: "By students. For students.",
    who: "Student-led sessions",
    description: "Students share their skills, projects and knowledge with other students.",
  },
  "tinker-master": {
    name: "Tinker Masters",
    badge: "Tinker Master",
    line: "Learn from people who create.",
    who: "Mentor and expert-led sessions",
    description: "Mentors and experts teach practical skills, technologies and tools.",
  },
};

export const programmes: Programme[] = [
  // Young Mentor (called Young Makers until January 2027; the category id stays the same). Hosts are students: a name or poster is added only with a parent or guardian's permission.
  {
    slug: "hello-little-circuit",
    title: "Hello, Little Circuit!",
    category: "young-makers",
    session: "0001",
    description:
      "A student-led session exploring Arduino and Tinkercad, where participants learned to blink LEDs and display emojis on an OLED screen.",
    status: "completed",
    date: "2026-11-07",
    host: { name: "Harikrishnan", role: "Grade 10 Student & TinkerGram Community Member" },
    details: [
      { label: "Duration", value: "1 hour" },
      { label: "Mode", value: "Online" },
    ],
    poster: { src: "/programmes/hello-little-circuit.webp", small: "/programmes/hello-little-circuit-480.webp", width: 960, height: 1184 },
    tile: "LED",
    art: "led",
  },
  {
    slug: "build-your-first-database-using-python",
    title: "Build Your First Database Using Python",
    category: "young-makers",
    session: "0002",
    description:
      "A student-led workshop introducing participants to databases using Python. Students explored how information can be stored, searched and retrieved by creating their own mini database project.",
    status: "completed",
    date: "2026-11-21",
    host: { name: "Nehan", role: "TinkerGram Community Member" },
    details: [
      { label: "Duration", value: "1 hour" },
      { label: "Tools", value: "Python and PyCharm IDE" },
      { label: "Mode", value: "Online" },
      { label: "Participation", value: "Free" },
    ],
    poster: { src: "/programmes/first-database-using-python.webp", small: "/programmes/first-database-using-python-480.webp", width: 960, height: 1200 },
    tile: "DATA",
    art: "database",
  },

  // Tinker Masters.
  {
    slug: "start-an-instagram-business",
    title: "Start an Instagram Business",
    category: "tinker-master",
    description:
      "An interactive session introducing young learners to Instagram-based entrepreneurship. Participants explored identifying a niche, creating engaging content, growing an audience and simple ways to start selling.",
    status: "completed",
    date: "2026-07-07",
    host: { name: "Rushdha Riyas K P", role: "Innovation & AI Expert" },
    details: [
      { label: "Age group", value: "8–15 years" },
      { label: "Mode", value: "Online" },
    ],
    poster: { src: "/programmes/start-an-instagram-business.webp", small: "/programmes/start-an-instagram-business-480.webp", width: 960, height: 1200 },
    tile: "SELL",
  },
  {
    slug: "build-with-me-personal-website-with-ai",
    title: "Build With Me: Your Personal Website with AI",
    category: "tinker-master",
    description:
      "A hands-on session introducing students to AI-powered website creation, where they explored how to build and publish their own personal website without coding.",
    status: "completed",
    date: "2026-07-17",
    host: { name: "Muhammed Anshad V" },
    details: [
      { label: "Age group", value: "11–18 years" },
      { label: "Mode", value: "Online" },
      { label: "Level", value: "Beginner-friendly" },
    ],
    poster: { src: "/programmes/personal-website-with-ai.webp", small: "/programmes/personal-website-with-ai-480.webp", width: 960, height: 1440 },
    tile: "WEB",
  },
  {
    slug: "build-with-me-solo-podcast",
    title: "Build With Me: Start Your Own Solo Podcast",
    category: "tinker-master",
    description:
      "A hands-on session where students explored how to choose a podcast topic, conduct AI-powered research, prepare a script and record their own podcast episode.",
    status: "completed",
    date: "2026-07-25",
    host: { name: "Muhammed Anshad V" },
    details: [
      { label: "Age group", value: "11–18 years" },
      { label: "Mode", value: "Online" },
      { label: "Level", value: "Beginner-friendly" },
    ],
    poster: { src: "/programmes/solo-podcast.webp", small: "/programmes/solo-podcast-480.webp", width: 960, height: 1200 },
    tile: "TALK",
  },
  {
    slug: "build-with-me-marketing-campaign-with-ai",
    title: "Build With Me: Create a Marketing Campaign with AI",
    category: "tinker-master",
    description:
      "A practical session introducing students to AI-powered marketing, covering social media poster creation, brand kit development and product photography using AI tools.",
    status: "completed",
    date: "2026-08-03",
    host: { name: "Muhammed Anshad V" },
    details: [
      { label: "Age group", value: "13–18 years" },
      { label: "Mode", value: "Online" },
      { label: "Participation", value: "Free" },
    ],
    poster: { src: "/programmes/marketing-campaign-with-ai.webp", small: "/programmes/marketing-campaign-with-ai-480.webp", width: 960, height: 1200 },
    tile: "BRAND",
  },
  {
    slug: "tinkercad-3d-designing-workshop",
    title: "Tinkercad 3D Designing Workshop",
    category: "tinker-master",
    description:
      "A three-day beginner-friendly workshop where students explored the fundamentals of 3D designing and learned to create digital 3D models and creative projects using Tinkercad.",
    status: "completed",
    details: [
      { label: "Eligibility", value: "Grades 3–12" },
      { label: "Duration", value: "3 days" },
      { label: "Level", value: "Beginner-friendly" },
      { label: "Mode", value: "Online" },
    ],
    poster: { src: "/programmes/tinkercad-3d-workshop.webp", small: "/programmes/tinkercad-3d-workshop-480.webp", width: 960, height: 960 },
    tile: "3D",
  },
  {
    slug: "gestureplay-build-your-own-game",
    title: "GesturePlay – Build Your Own Game!",
    category: "tinker-master",
    session: "0001",
    description:
      "A hands-on workshop where students explored game development using PictoBlox and learned to control their own games through AI-powered hand gestures.",
    status: "completed",
    date: "2026-11-14",
    host: { name: "Abhanya K", role: "Innovation Mentor" },
    details: [
      { label: "Eligibility", value: "Grades 4–9" },
      { label: "Duration", value: "1 hour" },
      { label: "Mode", value: "Online" },
    ],
    poster: { src: "/programmes/gestureplay.webp", small: "/programmes/gestureplay-480.webp", width: 960, height: 1200 },
    tile: "PLAY",
  },
];

export function programmesIn(category: ProgrammeCategory): Programme[] {
  return programmes.filter((p) => p.category === category);
}

/** Official "Host a Session" application form for Young Mentors. Opened after the member check. */
export const YOUNG_MAKER_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSdUAduz-2OJOkzqS2qP1X7tmaDsq4jjb5I2SVConOMW4fhNvw/viewform?usp=sharing";
