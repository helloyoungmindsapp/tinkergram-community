# Add a challenge, or announce a winner

All challenges are in one file: **`src/content/challenges.ts`**. Each one gets its card on `/challenges/`, its own page at
`/challenges/<slug>/`, a sitemap entry and share links. Pictures go in `public/events/`.

On GitHub, open the file on the `redesign/neo-brutalist` branch, choose the pencil (Edit), make the change and commit.
Check it before it goes to `site`.

## Where a challenge appears

You don't set this by hand. With `opens` and `closes` filled in, a challenge moves by itself:
**Upcoming → Active → Past Challenges** (newest first) when the deadline passes. The homepage and What's Happening show
active and upcoming challenges only.

## Add a challenge

Copy a whole block, from `{` to `},`. For one with steps, copy `the-2027-upgrade`. For one that has already finished, copy
`mandan-idea-challenge`. Leave out anything that isn't confirmed: it is not shown.

| To change | Field |
|---|---|
| Web address | `slug` (lowercase with hyphens; never change it once shared) |
| Title, tagline | `title`, `question` |
| Card description, page description | `intro`, `welcome` |
| Category | `eyebrow`, like `"TinkerGram Build Room"` |
| Start, deadline | `opens`, `closes`, like `"2026-12-24T23:59:59+05:30"` |
| Deadline as shown | `deadlineLabel` |
| Prize | `reward: { headline: "Win ₹1,000", text: "…" }` |
| Age group, tools, how to send | `ageGroup`, `tools`, `mode` |
| Picture | `artwork` (`src`, `srcSet`, real `width` and `height`, `alt`). Add `fit: "contain"` for a poster that must not be cropped |
| Already finished | `status: "completed"` |

## Announce a winner

Add `winner` to the challenge. It shows after the deadline, on that challenge's page. Every part except `message` is optional.

```ts
winner: {
  message: ["Congratulations!", "One more short line."],
  name: "…",                                    // only with permission
  poster: { src: "/events/my-challenge-winner.webp", width: 1100, height: 1375, alt: "Winner announcement poster" }, // only with permission
  creation: { title: "Winning design", src: "/events/my-challenge-design.webp", width: 800, height: 800, alt: "…" },
  idea: { title: "…", problem: "…", text: ["…"] },
},
```

## Permission comes first

This repository is public, and its history keeps old files. Before a student's name, photograph or a poster showing them goes
**anywhere** here (including comments and file names), a parent or guardian must agree. Without `name`, the page says
"A TinkerGram young creator".

Website text and artwork are in English, without emojis. Keep original posters that contain Malayalam outside the repository.
