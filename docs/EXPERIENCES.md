# Experience-first information architecture (December 2026)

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
