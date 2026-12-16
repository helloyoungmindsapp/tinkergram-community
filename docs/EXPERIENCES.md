# Experience-first information architecture (December 2026)

> **V1 note:** the idea gallery (`WhatIfGallery`), the moving experience strip (`Marquee`/`ExperienceShowcase`) and the experience pages were removed in V1 Stage 1, and Tinkering Series is now **Build Room**. See `docs/REDESIGN.md`. Sections below that describe them are kept for history.

TinkerGram is the umbrella community. Students take part through four experiences. The site shows what
they can do, not explanations of innovation or entrepreneurship. Experiences are organised; students are
never sorted into types.

## Audit of the previous homepage

| Section | Decision | Why |
|---|---|---|
| Blueprint hero, Free-to-join character | Keep | Strong and distinctive; now points at the four experiences |
| Live challenge strip | Fold into the Weekly Challenges tile | Same information, one place |
| "From what if to look what I made" (5-step journey) | Remove | Explains the process instead of showing things to do |
| Featured challenge | Keep | "Current challenge" |
| Ideas board | Keep | "Student ideas and creations" |
| Explorer / Creator / Builder picker | Remove | Sorts students into types; the brief asks to organise experiences instead |
| "Every challenge levels you up" skills tiles | Remove | Talks about skills rather than activities |
| What's new + Instagram | Keep, reframe as "Coming up" | "Upcoming activities and workshops" |
| Join band | Keep, simplify | Membership CTA |

## New structure

**Homepage**
1. Hero: headline, the four experiences named as quick links, the two actions.
2. Four ways in: one tile per experience, each with its own look:
   - Tinkering Series: blueprint circuit board;
   - Weekly Challenges: a pinned challenge poster with the live challenges;
   - Silly Idea → Startup Workshops: sticky notes turning into a launch plan;
   - Startup IRL: night sky of connected chat bubbles.
3. Current challenge.
4. Student ideas and creations.
5. Coming up: activities and workshops (What's Happening items), with Instagram.
6. Startup IRL: a community introduction. Not a course and not a competition.
7. Join: free, a parent or guardian signs you up.

**Pages:** each experience gets its own shareable page.
- `/tinkering-series/`
- `/challenges/` (Weekly Challenges, as before)
- `/workshops/` (Silly Idea → Startup)
- `/startup-irl/`

Each experience page has:
- a hero with the experience's illustration and one line;
- three "what you'll do" moments;
- "What's on" (What's Happening items tagged with that experience);
- a photo and video strip that appears once real media is added;
- Become a Member and Instagram.

**Header** (unchanged, as requested): Home · What's Happening · Explore Challenges · Submit an Idea · Become a Member.
The four experiences are linked from the homepage, the mobile menu ("Experiences") and the footer.

## Content rules
- All experience text lives in `src/content/experiences.ts`.
- Media appears only when real files are added to `/public/experiences/<slug>/` and listed there:
  photos (jpg or webp) and short muted video clips (mp4 with a poster).
- No dates, venues or results are shown until they are confirmed. Nothing is invented: an experience with
  no confirmed sessions says "Dates land on What's Happening and Instagram first."
- To list a session on an experience page, add a What's Happening item with `experience: "<slug>"`.

## Update: moving showcase and new hero (December 2026)

- **Four ways in** is now a slowly moving strip, `ExperienceShowcase`:
  - It drifts right to left at 26 px per second and loops seamlessly.
  - It pauses on hover, keyboard focus, touch or the Pause button.
  - It's a real horizontal scroller, so students can swipe it.
  - It stays still for reduced motion.
  - Cards differ in width, surface and composition: blueprint, white grid, kraft paper and night (wide, side by side).
- **Hero** (`HeroScene`): two students building a cardboard rain-catcher bus stop.
  - Around them: their pinned sketch and hand-drawn notes ("cereal-box roof", "what if it also grew plants?", "test #4: no leaks!").
  - The "Free to join" message is a tag hanging on the prototype.
  - It's an illustration, not a photo. Swap in real TinkerGram photos once they exist.
- The flying-lamp blueprint is retired. The robot character now appears only in the join section and on Become a Member.
