# TinkerGram website redesign: Phase 1

> **December 2026 idea-zine redesign** (branch `redesign/neo-brutalist`). Sections below this note describe
> earlier iterations and are kept for history. What changed:
>
> - **Header:** Home · What's Happening · **Become a Member** (yellow). No other links. **Footer:** Home, What's
>   Happening, Become a Member, Privacy, Terms, YoungMinds.app, Instagram and contact.
> - **General "Submit an Idea" is retired.** Ideas enter through a challenge: missions on the challenge page
>   (`/challenges/christmas-in-2050/#enter`), other challenges at `/challenges/<slug>/enter/`. `/submit-idea/`
>   stays as a noindex page that points to the challenges, so old links and the deploy check keep working; it
>   is no longer in the sitemap.
> - **Membership email is optional** (always, not through `NEXT_PUBLIC_FORM_CONTRACT`, which now only affects
>   the idea forms). This needs backend `v1-2026-12-18-optional-email` (branch `backend/optional-email`).
>   Against the older backend a blank email gets a field error under the email box.
> - Design tokens, type and components: see `docs/DESIGN-SYSTEM.md`.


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

## Update 10 (18 December 2026): The 2027 Upgrade, Task 3 optional

- The three task cards no longer show dates (the challenge period and deadline are unchanged).
- Task 3 "Design your idea" is optional (`optional: true` in `timeline`), with a yellow OPTIONAL badge; Tasks 1
  and 2 are required.
- Final submission: "Participate and send your creations", steps "Complete Tasks 1 and 2. Task 3 is optional." and
  "Submit your work together through our official Google Form.". Buttons read "Register now to participate"
  (`registerLabel`, `submitTitle` in `challenges.ts`; other challenges keep their wording).
- The drawn 2027 cover has no emojis; nothing to remove there.

## Update 9 (19 December 2026): "ideas in action" hero, live mascot, release switch

- **Hero** (`src/components/home/HeroScene.tsx`): a redesign of the first zine hero (301c943) with the same frame,
  yellow header (`ideas-in-action.zine`), graph paper, numbered circles, arrows, characters and layout. New scenes:
  1 a "what if…?" thought bubble of doodles, 2 testing a cardboard marble run, 3 a friend adding to the idea board
  ("yes, and…"), 4 the student-run Idea Swap. Replaces the "Collaborative Ideas in Motion" picture (removed).
- **Mascot** (`FreeToJoin.tsx`): the live site's artwork again (37cb140), transparent SVG with no background
  shape. In the hero it walks the dashed path with its sign (hop at the marble run, lean at the idea board), never
  mirrored, and stays inside the drawing (cqw). Still for reduced motion.
- **`NEXT_PUBLIC_BACKEND_UPDATED`** (repository variable `BACKEND_UPDATED`, unset by default): until the backend
  update is deployed, the membership form requires the guardian email. Set it to `1` after
  `v1-2026-12-19-intl-phone` is live.
- **Phone field, every country** (later the same day): the 11-country limit is gone. The list is intl-tel-input's
  full set (244 countries and territories, 206 calling codes), India first and preselected. The live V1 backend
  stores numbers only from its first 11 countries until `v1-2026-12-19-intl-phone` is deployed.
- **The 2027 Upgrade** shows the drawn cover again (`Upgrade2027Cover`: 2027, an upgrade arrow, "Upgrading… 73%",
  a skyline), as chosen by the team; the rocket WebP is removed.

## Update 8 (19 December 2026): phone numbers from every country, 2027 Upgrade image

- **Phone field** (`src/components/forms/IntlPhoneInput.tsx`, used by `PhoneField` in every form: membership,
  member check, entry forms): intl-tel-input 29.5.13 (MIT, no dependencies). Searchable list of every country with
  flag, name and calling code; search by name or code ("germ", "971", "+44"); India (+91) first and selected by
  default; formats as you type; checks the number with libphonenumber's precise rules for the chosen country. Its
  code loads only when a form is shown; the number rules (~260 KB) load after it. On phones the list opens full screen.
- The forms still send `countryCode` + `phone` (the national number), so the backend stores `+<code><number>` in the
  same `Phone` column as before; duplicate detection and member verification are unchanged. India keeps its
  10-digit mobile rule. `CALLING_CODES` (206, `src/config/membership.ts`) replaces the 11-code list.
- **Needs the backend update** `v1-2026-12-19-intl-phone` (branch `backend/membership-email`, commit 4b76f6d): the
  live V1 backend accepts only the 11 old codes, so deploy that backend first (TEST, then production, with approval).
- **The 2027 Upgrade image**: WebP copies re-made from the original file (same artwork); shown whole (never cropped)
  on the event card and the challenge page, on its own purple where the frame is wider (`artwork.fit`, `matte`).

## Update 7 (18 December 2026): hero picture, REGISTER NOW, phone layout

- Hero: the picture "Collaborative Ideas in Motion" (`public/hero/`, WebP at 640/960/1536 from the supplied PNG),
  shown whole at 3:2 with a black border and an indigo offset shadow; text left, picture right on desktop, under the
  buttons on phones. The drawn hero scene, its mascot and the path ribbon are gone.
- REGISTER NOW on both event cards and both challenge pages: membership check, then the challenge's official Google
  Form (docs/MEMBERSHIP-GATE.md). The site's own entry form is not offered for these two challenges.
- Phones: tighter section padding (`section-y` starts at 40px), smaller hero and section headings, event cards that fit
  one screen (facts on one line each), Four Ways In without drawings, mission drawings as thumbnails, no badge in the
  join band, two-column footer links.

## Update 6 (18 December 2026): two audiences, members-only entries

Current structure (supersedes the lists below where they differ):

```
/                         Hero (text + collaboration picture) · What's Happening (two event cards, REGISTER NOW)
                          · Build Room and Startup IRL (equal pair) · join band
/whats-happening/         Featured challenges · Four Ways In · workshops and activities · join band
/challenges/[slug]/       Christmas in 2050 (missions page), The 2027 Upgrade (timeline page: tasks, details,
                          final submission, closing line)
/challenges/the-2027-upgrade/enter/   REGISTER NOW (old entry link kept)
/build-room/, /tinkering-series/, /workshops/, /startup-irl/   Programme pages
/register/, /privacy/, /terms/
/ideas/, /submit-idea/    "Moved" pages only (noindex, not in the sitemap). The idea gallery is gone from the site;
                          no backend data was touched.
```

Header: **Home · What's Happening · [Become a Member]**. Footer: logo, one line, Home, What's Happening, Become a
Member, Privacy Policy, Terms and Conditions, www.tinkergram.org.

Event status (Open, n days left, Closed) follows each challenge's `opens` and `closes` in the visitor's browser, so it
changes without a rebuild. Challenge entries are for members: see `docs/MEMBERSHIP-GATE.md`.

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
