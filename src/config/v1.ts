/**
 * V1 form options shared with the Apps Script backend (apps-script/Config.js holds the same values;
 * tests/apps-script-v1.test.ts fails if they drift apart). No secrets.
 */

/** From this age a student may register themselves. Under it, a parent or legal guardian registers them. */
export const ADULT_AGE = 18;

export const SCHOOL_MAX = 120;

export const INTERESTS = [
  { value: "making", label: "Making things" },
  { value: "technology", label: "Technology" },
  { value: "design", label: "Design" },
  { value: "innovation", label: "Innovation" },
  { value: "entrepreneurship", label: "Entrepreneurship" },
  { value: "exploring", label: "Still exploring" },
] as const;

/** Hidden "where did this registration come from" values. */
export const REGISTRATION_SOURCES = [
  "direct", "home", "activities", "challenge", "event", "workshop", "space", "idea",
  "instagram", "whatsapp", "school", "referral",
] as const;

/** V1 idea text: "What did you notice?" and "What if…?" */
export const IDEA_PART = { min: 10, max: 1500 } as const;

/** Up to three files per idea, 10 MB in total. */
export const MAX_FILES = 3;
export const MAX_TOTAL_UPLOAD_BYTES = 10 * 1024 * 1024;
