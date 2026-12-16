# Real workshop photos, student ideas and the hero mascot

> **V1 note:** the idea gallery (`WhatIfGallery`), the moving experience strip (`Marquee`/`ExperienceShowcase`) and the experience pages were removed in V1 Stage 1, and Tinkering Series is now **Build Room**. See `docs/REDESIGN.md`. Sections below that describe them are kept for history.

## Workshop photos (`src/content/community.ts`)
The photos show children's faces. They need a **parent or guardian's permission for public website use** for every child in them.
- `PHOTO_PERMISSION_CONFIRMED = false` (now): production builds show the Startup IRL band instead of the "Offline too" photo band.
- Local review builds (`NEXT_PUBLIC_REVIEW_PREVIEW=1`) show the photos so the layout can be reviewed.
- `/public/community/` is **git-ignored**. The repository is public, so committing or pushing the photos would publish them even if the site hid them.
- When permission is confirmed for every photo:
  1. Set the flag to `true`.
  2. Remove `/public/community/` from `.gitignore`.
  3. Commit the photos.

Photos were cropped and compressed to WebP at two widths (each under 100 KB), with no filters. To swap one, keep its name pattern `<name>-<width>.webp`.

## Student ideas (`src/content/what-if.ts`)
These are real submissions from Silly Idea workshops:
- No names, ages, schools or contact details.
- Text is shortened from the student's own words.
- Drawings are cropped to the drawing area only, so the participant name on the sheet is never included.
- Add an idea only from a real submission. Never invent one.

## Hero (`HeroWorld`, `HeroIdeaWorld`)
"Ideas can become anything", drawn as one hand-drawn world:
- **Centre:** a student imagines a real workshop idea ("what if tables could roll?").
- **Left:** the making side: pinned sketches (v1 crossed out), a cardboard prototype with bottle-cap wheels, tape, pencils and a paper-plane test.
- **Right:** what it could become: a hand-packaged product, someone happily rolling a table, and an "Idea Shop: made by students" sign.
- **Path:** a dashed "imagine · make · test · share · start" path along the bottom.

The mascot carries its FREE TO JOIN sign along that path in a 24-second loop:
- It hops at the prototype, walks past the student, and leans in to look at the rolling table.
- Then it turns and walks home.
- Its positions are in container units, so it stays inside the drawing at every width and never covers the text.
- For reduced motion, nothing moves.

The workshop photos appear only in the "Offline too" band, once permission is confirmed.

## Moving strips (`src/components/ui/Marquee.tsx`)
Two strips use it:
- "Four ways in" drifts right to left.
- "Ideas that started with a what if…" drifts left to right.

Both pause on hover, keyboard focus, touch or the Pause button. Students can swipe them, and for reduced motion they stay still.
