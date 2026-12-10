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
/challenges/[slug]/       One page per challenge, permanent and shareable
/whats-happening/         Events, workshops, announcements, achievements, exhibitions
/whats-happening/[slug]/  One page per item, permanent and shareable
/submit-idea/             Full-page idea form (also a popup everywhere)
/register/                Full-page membership form (also a popup everywhere)
/privacy/, /terms/        Unchanged
```

Header: **Home · What's Happening · Submit an Idea · [Become a Member]** (yellow CTA). Challenges is reached from the
homepage, What's Happening, the footer and every "Explore Challenges" button after a form is sent.

## Homepage order

1. Hero: who it's for, the two main actions, and the five-step journey.
2. What TinkerGram is, with the three age paths (Explorers 8–12, Creators 13–15, Builders 16–19).
3. Featured challenges (active ones), with a link to all challenges.
4. What's Happening: the latest items and Instagram.
5. Student ideas and creations: only approved work is shown; until there is any, an honest invitation.
6. How TinkerGram works: four real steps, from joining to being featured with a guardian's permission.
7. Why join.
8. For parents and guardians: the safeguards that already exist (from the Privacy Policy and Terms).
9. Become a Member call to action.

## Content model (add content without touching the design)

- `src/content/challenges.ts`: one object per challenge. Required: slug, title, theme, intro, status, cover. Optional
  and shown only when filled in: age group, difficulty, deadline, the problem/opportunity, tasks, extra rules, an
  external resources URL, cover image.
- `src/content/happenings.ts`: one object per item. Required: slug, title, category, status, summary, body. Optional:
  date, location, cover image.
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
