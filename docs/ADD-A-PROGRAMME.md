# Add a Tinkering Series programme

All programmes are in one file: **`src/content/programmes.ts`**. They appear only on `/tinkering-series/`.

1. On GitHub, open `src/content/programmes.ts` and choose the pencil (Edit).
2. Copy one whole block, from `{` to `},`, and paste it below the last one in the same group.
3. Change the values:

| Field | What to write |
|---|---|
| `slug` | A unique short name: lowercase, with hyphens |
| `title` | The original title |
| `category` | `"young-makers"` (student-led) or `"tinker-master"` (mentor or expert) |
| `session` | The number, like `"0003"`. Delete the line if the session has none |
| `description` | One or two short sentences |
| `status` | `"completed"`. (`"upcoming"` sessions are not listed here: add those to `src/content/happenings.ts`) |
| `date` | `"2026-11-21"` (year-month-day). Delete the line if it isn't confirmed |
| `host` | `{ name: "…", role: "…" }`. Leave out what isn't confirmed |
| `details` | Facts for View details, like `{ label: "Mode", value: "Online" }` |
| `poster` | See below. Delete the line to show a text tile |
| `tile` | One short word for the text tile |

4. Commit to the `redesign/neo-brutalist` branch and check it before it goes to `site`.

## Posters

Put the image in `public/programmes/` (WebP, about 1000 px wide, under 200 KB), then add its real size in pixels:

```ts
poster: { src: "/programmes/start-an-instagram-business.webp", width: 960, height: 1200 },
```

An optional `small: "/programmes/<name>-480.webp"` (480 px wide) loads faster on phones.

The poster is shown whole, never cropped, and is not a link.

## Students

This repository is public. Add a student host's `name`, or a poster that names or shows a student, only after a parent or
guardian has agreed. Until then leave them out: the card shows the text tile and the role.

## The "Become a Young Mentor" application form

The section under the Young Mentor sessions opens a Google Form after the member check. To use a different
form, change `YOUNG_MAKER_FORM_URL` at the end of `src/content/programmes.ts`. The wording is in
`src/components/programmes/BecomeYoungMaker.tsx`.
