# TinkerGram website redesign: Phase 1

The journey every page supports: **Discover → Explore → Participate → Create → Share**.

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

## Homepage order (update 4: mobile-first content pass, December 2026)

See `docs/DESIGN-SYSTEM.md` for the visual system and the audit.

1. Hero: headline, tagline, "Got an idea? Let's build it!", actions, the blueprint drawing with the Free-to-join character.
2. Live strip: every open or upcoming challenge, with its status.
3. Inside TinkerGram: Discover → Explore → Experiment → Create → Share, one idea's journey (swipe on phones).
4. Featured challenge (with its missions), plus any other open challenge.
5. See what others are making: the pinboard (swipe on phones; approved work only, labelled demo cards in review builds).
6. Which one sounds like you? Tap Explorer, Creator or Builder.
7. Skills you'll pick up: six tiles.
8. What's new and Instagram.
9. Become a member.

Header: Home · What's Happening · Explore Challenges · Submit an Idea · [Become a Member] (yellow).
The logo also links home. The Ideas page stays at /ideas/, linked from the homepage and the footer.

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
