# TinkerGram website redesign: Phase 1

The journey every page supports: **Discover → Explore → Participate → Create → Share**.

> **V1 (Stage 1, December 2026) supersedes the structure and homepage order below.** Current structure:
> - Navigation: Home · Activities · Join Community (yellow button). Submit an Idea stays in the footer, the phone menu and on the homepage.
> - `/activities/` holds challenges (`#challenges`), workshops (`#workshops`) and events (`#events`).
> - Build Room (formerly Tinkering Series) and Startup IRL are two compact cards on the homepage (`/#build-room`, `/#startup-irl`), with no pages of their own.
> - Homepage: hero → 01 What's happening now → 02 community spaces → workshop photos (only with guardian permission) → 03 your own "what if…" → 04 join.
> - The idea gallery, the experience strip and the separate experience pages were removed.
> - Moved addresses still work: `/challenges/`, `/whats-happening/`, `/workshops/`, `/tinkering-series/`, `/startup-irl/`, `/ideas/` and `/join/`, plus V1's `*.html` names, are small no-index pages that forward at once (`components/layout/Redirect.tsx`, `public/*.html`).
> - Challenge pages (`/challenges/<slug>/`) and event pages are unchanged.

## Audit summary (before the redesign)

| Area | What existed |
| --- | --- |
| Pages | `/` (hero + two challenge cards), `/register`, `/submit-idea`, `/privacy`, `/terms`, 404 |
| Navigation | Home, Challenges (an anchor on the homepage), Submit an Idea, Become a Member |
| Content | Two challenges (title, theme, intro, three step labels, illustrated SVG cover), the motto, tagline, Instagram handle. No events, photos or student work exist yet. |
| Challenge links | "Explore Challenge" went to an optional external URL from an env variable, or showed "opens soon" |
| Forms | Membership and idea forms, as popups and as full pages, posting to the Apps Script backend (`src/lib/backend`) |
| Build | Next.js 16 static export, GitHub Pages via `.github/workflows/deploy.yml` on the `site` branch, CSP in a `<meta>` tag |

## Site structure

```
/                         Home: a map of the community, not everything at once
/challenges/              Active · Upcoming · Completed
/challenges/[slug]/       One page per challenge, permanent and shareable (mission challenges get a full page)
/ideas/                   Ideas from the community: approved work only, else an empty state
/whats-happening/         Events, workshops, announcements, achievements, exhibitions
/whats-happening/[slug]/  One page per item, permanent and shareable
/submit-idea/             Full-page idea form (also a popup everywhere)
/register/                Full-page membership form (also a popup everywhere)
/privacy/, /terms/        Unchanged
```

Header: **Home · What's Happening · Submit an Idea · [Become a Member]** (yellow CTA). Challenges is reached from the
homepage, What's Happening, the footer and every "Explore Challenges" button after a form is sent.

## Homepage order (update 5: experience-first, December 2026)

See `docs/EXPERIENCES.md` for the audit and the reasoning, and `docs/DESIGN-SYSTEM.md` for the visual system.

1. Hero: headline, tagline, quick links to the four experiences, actions, and the students-making-a-prototype scene.
2. Four ways in: a slowly moving, swipeable strip of the four experiences (pauses on hover, focus or touch).
3. Current challenge.
4. See what others are making (pinboard).
5. Coming up: activities and workshops (What's Happening) and Instagram.
6. Startup IRL: the peer community.
7. Become a member.

Experience pages: /tinkering-series/, /workshops/, /startup-irl/ (Weekly Challenges is /challenges/).
Header: Home · What's Happening · Explore Challenges · Submit an Idea · [Become a Member]. The experiences
are in the hero, the mobile menu ("Ways in") and the footer.

## Build flags

- `NEXT_PUBLIC_FORM_CONTRACT=2`: switches the forms to the new backend fields (see `docs/BACKEND-CHANGES.md`).
  Unset (production today) = contract 1, the exact requests the live Apps Script accepts.
- `NEXT_PUBLIC_REVIEW_PREVIEW=1`: review builds only. Shows draft news, labelled demo showcase cards and the
  Christmas form before it opens. Never set it for the live site.
- Challenge status is derived from `opens`/`closes` dates and updates in the browser, so no rebuild is needed when a
  challenge opens or closes.

## Content model (add content without touching the design)

- `src/content/challenges.ts`: one object per challenge. Required: slug, title, theme, intro, status, cover. Required for
  live status: opens, closes. Optional and shown only when filled in: age group, difficulty, missions, formats, reward, the problem/opportunity, tasks, extra rules, an
  external resources URL, cover image.
- `src/content/showcase.ts`: approved community work only (first names only, with guardian permission).
- `src/content/happenings.ts`: one object per item. Required: slug, title, category, status, summary, body. Optional:
  date, location, cover image, `draft: true` (hidden on the live site until approved).
- Covers: put real photos in `public/images/...` and set `image`; without one, a branded illustrated cover is drawn.
- Each new entry automatically gets its listing card, its own page, its sitemap entry and its share links.

## Design system

- Colours: Indigo `#3F408C`, Yellow `#FED700`, White, plus the existing tints (`globals.css`). Yellow marks the main
  action on each screen; indigo carries structure.
- Type: Fredoka (display), Nunito (text), both self-hosted. Sizes step down on mobile.
- Shapes: rounded cards, pill buttons with a pressed edge (no glows or gradients), the graph-paper dot grid.
- Motion: only the existing short entrance and hover lifts; everything stops with "reduce motion".
- Shared parts: `PageHero`, `SectionHeading`, `StatusBadge`, `ChallengeCard`, `HappeningCard`, `Cover`, `ShareBar`,
  `JourneyStrip`, `EmptyState`.

## Phase 2 hooks (not built)

Challenge pages are public. The "Explore Challenge" and "Submit your idea" buttons go through one place
(`src/content/challenges.ts` → `challengeHref`, and the challenge page's action area), so a future membership check can
be added there without changing every card.


## Homepage order (update 6, December 2026)
1. Hero: "Got an idea? Make something happen." with the "ideas can become anything" illustration and the mascot carrying FREE TO JOIN
2. Find your way to make something happen: the four experiences (moving strip)
3. Current challenge
4. Ideas that started with a "what if…" (real student ideas, moving strip)
5. Offline too: real workshop photos (Startup IRL band until photo permission)
6. Coming up
7. Join

See docs/COMMUNITY.md for the photo permission switch.
