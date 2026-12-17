import { REVIEW_PREVIEW } from "@/config/flags";

/**
 * Real photographs from TinkerGram's offline Silly Idea workshops.
 *
 * PRIVACY: these show children's faces. They appear on the public site ONLY once a parent or guardian
 * of every child in them has agreed to public website use. Until then:
 *  - PHOTO_PERMISSION_CONFIRMED stays false, so production builds use the illustrated hero instead;
 *  - local review builds (NEXT_PUBLIC_REVIEW_PREVIEW=1) show them so the layout can be reviewed;
 *  - the files in /public/community are git-ignored, so pushing the branch never uploads them.
 * When permission is confirmed: set the flag to true and remove "/public/community/" from .gitignore.
 */
export const PHOTO_PERMISSION_CONFIRMED = false;

export const showCommunityPhotos = PHOTO_PERMISSION_CONFIRMED || REVIEW_PREVIEW;

export type CommunityPhoto = {
  /** Files are /community/<name>-<width>.webp */
  name: string;
  widths: number[];
  /** width / height of the crop */
  ratio: number;
  alt: string;
};

export const communityPhotos = {
  table: {
    name: "workshop-table",
    widths: [560, 960],
    ratio: 1125 / 1406,
    alt: "Students around a long workshop table covered in kraft paper, markers, paper plates and building blocks, making things together.",
  },
  build: {
    name: "workshop-build",
    widths: [480, 800],
    ratio: 825 / 500,
    alt: "Three students build a tower of coloured blocks while another holds a marker.",
  },
  group: {
    name: "workshop-group",
    widths: [640, 1200],
    ratio: 1500 / 1125,
    alt: "A group of students at a Silly Idea workshop, holding up scissors, tape and cardboard.",
  },
  desk: {
    name: "workshop-desk",
    widths: [640, 1100],
    ratio: 1125 / 520,
    alt: "",
  },
} satisfies Record<string, CommunityPhoto>;

/**
 * The homepage hero photograph: shown full-cover with a caption. Like every photo with children in it,
 * it appears publicly only when PHOTO_PERMISSION_CONFIRMED is true (review builds show it for layout);
 * otherwise the hero keeps its illustration. To use a different approved photo, change `photo`.
 */
export const heroPhoto = {
  photo: communityPhotos.group,
  caption: "Scissors, tape and a lot of ideas at a TinkerGram Silly Idea workshop.",
};
