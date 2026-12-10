# Real workshop photos, student ideas and the hero mascot

## Workshop photos (`src/content/community.ts`)
The photos show children's faces. They need a **parent or guardian's permission for public website use** for every child in them.
- `PHOTO_PERMISSION_CONFIRMED = false` (now): production builds show the illustrated hero (`HeroScene`) and the Startup IRL band.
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

## Hero (`HeroCollage`, `Mascot`)
- A pinboard of two workshop photos, a real "what if" idea note that links to the gallery, and a FREE TO JOIN tag that slowly fades in and out.
- The robot mascot walks a 22-second loop around the collage. It waves, points at the photos and the note, then walks home.
- Every position is in container units, so the mascot stays inside the collage on every screen and never covers the headline or buttons.
- For reduced motion, nothing moves.

## Moving strips (`src/components/ui/Marquee.tsx`)
Two strips use it:
- "Four ways in" drifts right to left.
- "Ideas that started with a what if…" drifts left to right.

Both pause on hover, keyboard focus, touch or the Pause button. Students can swipe them, and for reduced motion they stay still.
