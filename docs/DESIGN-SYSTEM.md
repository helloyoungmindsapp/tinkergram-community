# TinkerGram design system: "the workshop blueprint"

> **V1 note:** the idea gallery (`WhatIfGallery`), the moving experience strip (`Marquee`/`ExperienceShowcase`) and the experience pages were removed in V1 Stage 1, and Tinkering Series is now **Build Room**. See `docs/REDESIGN.md`. Sections below that describe them are kept for history.

The site should feel like walking into a busy maker space: ideas pinned up, drawings marked with notes,
things being tested. It should not look like a school website or a set of promotional cards.

## Audit of the previous UI (December 2026)

| Weakness | Where | What replaced it |
|---|---|---|
| Everything was a rounded card (24–32px corners) on a lavender page | every page | Full-width sections; hairline dividers and spec-sheet rows; 6–12px corners |
| Every inner page used the same template: pale hero, yellow arc, cards, an indigo rounded call-to-action card | Challenges, What's Happening, forms, legal pages | A blueprint header band with a ruler edge; each page then gets its own layout (brief and spec sheet, news index, pinboard, form sheet) |
| Yellow used as large backgrounds | membership band, paths, "Looking for challenges" band, reward | Yellow is the highlighter, the action colour and small accents only |
| Floating, tilted card collage in the hero | homepage | One composed drawing: an annotated blueprint of a silly invention |
| Journey and themes were repeated icon-card grids | homepage | The journey follows one example question through the five stages; the themes are a numbered index |
| Muted grey-violet body text, small labels | everywhere | Higher-contrast ink, a monospace annotation style for labels |
| Soft blurred shadows and hover lifts | cards, buttons | A firm offset shadow that presses flat when clicked |
| Plain white header and light footer | layout | Header with a 2px indigo rule and yellow current-page marker; a night-blue footer with the motto |

## Foundations

- **Colour:** Indigo `#3F408C` (brand), Yellow `#FED700` (sun), White, plus tints and shades of
  these: night `#1D1E4A`, ink `#24255A`, line `#DCDEEF`, paper `#F6F7FC`. No gradients and no glow.
- **Surfaces:**
  - **Paper:** white or `paper` with a faint 32px graph grid (`bg-grid`).
  - **Blueprint:** indigo with a white grid (`blueprint`).
  - **Night:** for the featured challenge, the Build Room and the footer.
  - Sections alternate surfaces, so the page has a rhythm without every section looking the same.
- **Type:**
  - Fredoka (display, `h-display`) for headings, tightly tracked.
  - Nunito for body text.
  - The system monospace (`tag`) for annotation labels such as `01 — INSIDE TINKERGRAM`, dates and statuses. No extra web font is loaded.
- **Highlighter:** `hl` puts a slanted yellow block behind one or two key words per heading, at most one per heading.
- **Edges:** 2px indigo rules separate sections and frame the main objects. Corners are 6–12px. Pills are used only for small status dots.
- **Ruler:** the measuring-tick strip (`<Ruler>`) marks the bottom edge of blueprint bands.
- **Crop marks:** printer's corner marks (`<CropMarks>`) frame posters and drawings.

## Components

| Part | Use |
|---|---|
| `btn-primary` | Yellow with an indigo-night border and a 3px offset shadow. Lifts on hover, presses flat on click. The single main action. |
| `btn-secondary` / `btn-indigo` | The same shape in white or indigo. |
| `btn-light` | Outline button for blueprint and night backgrounds. |
| `Tag` | Annotation label with an optional index (`01`, `→`). Page headers show the page name in yellow, without an index. |
| `PageHero` | Blueprint header band for inner pages, with a ruler edge. |
| `SectionHeading` | Tag, display title and intro, with an optional arrow link. |
| `StatusBadge` | Square-cornered monospace status label ("Open now", "Starts 18 Dec"). |
| `ChallengeCard` / `HappeningCard` | Spec-sheet rows: picture on one side, the brief on the other, a yellow offset shadow on hover. |
| `ShowcaseCard` | An approved idea pinned up with a strip of tape. Demo items say so. |
| `FreeToJoin` | A small tinkerer robot, drawn in the same thick-outlined style as the blueprints, holding up a hand-lettered yellow "FREE / TO JOIN" sign and waving. The sign sways and the eyes blink now and then. All motion is off for `prefers-reduced-motion`. Used in the homepage hero, the join band and the Become a Member header. |
| `RewardTag` | The prize line ("WIN ₹500"): monospace capitals on a yellow label, no icon. Solid yellow on light backgrounds, yellow outline and tint on dark ones. |
| Forms | 2px inputs with a yellow offset shadow on focus. Numbered fieldsets with an indigo rule. The form sits on a white sheet with an indigo offset shadow. |

## Page compositions

- **Home:**
  1. Blueprint hero with the invention drawing
  2. Live strip of open challenges
  3. Inside TinkerGram: the five stages, one artifact each
  4. Featured challenge on night
  5. Pinboard of community ideas
  6. Numbered index of skills
  7. The three paths in one ruled panel
  8. News index with an Instagram panel
  9. Join band
- **Challenges:** blueprint hero with a three-step guide, then one spec-sheet row per challenge, grouped by status.
- **Challenge page:** blueprint hero with the poster in crop marks; the brief (numbered sections) beside a sticky "At a glance" spec sheet.
- **Christmas in 2050 (mission challenge):**
  1. Night "Build Room" hero
  2. Brief with a mission index
  3. The missions as alternating spreads with outlined numbers
  4. Formats grid on blueprint
  5. Timeline with the reward certificate
  6. Sticky submit steps beside the form sheet
  7. Night closing band
- **What's Happening:** featured story row, a grid, a challenges strip and the archive. Detail pages use a reading column under a framed cover.
- **Ideas:** a pinboard on graph paper, or empty pinned frames while nothing is approved.
- **Forms:** a short blueprint header; the form sheet overlaps it; notes on the right as ruled sections, with one highlighted note.
- **Footer:** night, with the motto "No idea is a bad idea." in large type, then the link columns.

## Experiences

- Each experience has its own surface and drawing (`ExperienceArt`), so the four never look like one repeated card:
  - Tinkering Series: blueprint indigo, a breadboard;
  - Weekly Challenges: white graph paper, a pinned poster;
  - Silly Idea → Startup: dotted paper, sticky notes;
  - Startup IRL: night, connected chat bubbles.
- Real photos and short clips (`ExperienceMedia`) appear only once real files are listed in `src/content/experiences.ts`.

## Mobile first

- Most students arrive from Instagram or WhatsApp on a phone. Pages are planned at 390px first.
- Sections use `section-y` (56px top and bottom on phones, 112px on desktop).
- Long rows of cards swipe sideways on phones (`SWIPE_ROW`): the next card peeks in and the page itself never scrolls sideways.
- Copy: short headlines, one short line of intro at most, everyday words. Important instructions, safety and privacy notes stay in full.

## Motion

- Hover lift and press only, plus the Free-to-join character's sway, wave and blink.
- Everything stops for `prefers-reduced-motion`.
