import { REVIEW_PREVIEW } from "@/config/flags";

/**
 * Ideas from the community. ONLY add a submission here after the student's parent or guardian has said
 * yes to it being shown. Never show surnames, ages, schools, towns, faces or contact details.
 */
export type SketchKey = "umbrella" | "schoolbag" | "bus-stop" | "plant";

export type ShowcaseItem = {
  id: string;
  title: string;
  /** One or two sentences in the student's own words (lightly edited for length). */
  summary: string;
  /** How it was made, e.g. "Drawing", "Handmade model", "3D design". */
  medium: string;
  /** Challenge it answered, if any (slug). */
  challenge?: string;
  /** First name only, and only with permission. */
  creator?: string;
  /** Photo in /public, e.g. "/images/showcase/<id>.jpg". */
  image?: string;
  /** Drawn stand-in, used for demo items. */
  sketch?: SketchKey;
  /** Demonstration content for review builds: never shown on the live site. */
  demo?: boolean;
};

/** Approved, real submissions. Empty until the first parent or guardian approves one. */
const approved: ShowcaseItem[] = [];

/** Made-up examples so the layout can be reviewed. Shown only in local review builds, labelled "Demo". */
const demo: ShowcaseItem[] = [
  { id: "demo-1", demo: true, sketch: "umbrella", medium: "Drawing", title: "The singing umbrella", summary: "Plays a different note for every raindrop, so rainy walks to school sound like music." },
  { id: "demo-2", demo: true, sketch: "bus-stop", medium: "Handmade model", challenge: "the-2027-upgrade", title: "Solar shade for bus stops", summary: "Fold-out sails that keep you cool and charge phones while you wait." },
  { id: "demo-3", demo: true, sketch: "schoolbag", medium: "Digital design", title: "A schoolbag that walks itself home", summary: "Little wheels and a map, so it follows you when your arms are tired." },
  { id: "demo-4", demo: true, sketch: "plant", medium: "3D design", title: "The plant that texts you", summary: "A pot that lights up yellow when the plant is thirsty." },
];

export function showcaseItems(): ShowcaseItem[] {
  return approved.length ? approved : REVIEW_PREVIEW ? demo : [];
}
