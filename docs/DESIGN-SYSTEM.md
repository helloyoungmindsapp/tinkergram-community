# TinkerGram design system: "the idea zine" (December 2026)

A Neo-Brutalist zine made by students: bold black outlines, hard shadows, stickers, tape, graph paper and
drawings. It should feel like a place where ideas get made and sold, not a robotics course, a coding
academy or a startup-coaching site. The audience is students aged 8–19 (registration stays open to 6–19).

## Foundations

- **Colour** (all in `src/app/globals.css` `@theme`):
  - Brand: indigo `#3F408C` (`brand`) and yellow `#FED700` (`sun`).
  - Structure: ink `#111111`, paper `#FFFDF5`.
  - Accents (small areas only): tomato `#FF5A36`, mint `#6EE7B7`, sky `#7CC4FF`, lilac `#DADBF5`, kraft `#E8C39A`.
  - The old token names (`brand-night`, `brand-ink`, `brand-soft`) are remapped to the new palette so older
    markup still renders on-system.
- **Type:** Archivo (variable width, `h-display` is weight 900 at 116% width) for headings; Nunito for body
  text at 17px (18px from `lg`). Both are self-hosted at build time by `next/font`. `tag` is the small
  uppercase label style.
- **Lines and shadows:** 3px ink borders; hard offset shadows of 4–6px (10px on desktop for the main object
  on a page). No blur, no gradients, no glow.
- **Surfaces:** `bg-grid` (graph paper), `bg-dots`, `bg-lines` (ruled card), `blueprint` (indigo + dots),
  sun, ink. Sections alternate surfaces; `<Edge kind="torn|zig">` joins two of them.
- **Highlight:** `hl` (sun block with an ink ring) for one or two words in a heading, at most once per heading.

## Components (`src/components/ui/Kit.tsx`, `Section.tsx`)

| Part | Use |
|---|---|
| `Sticker` | Short labels (tilted, toned). Never for body text. |
| `TapeStrip` | The moving tape banner between sections. |
| `Window` | A "file window" frame with a coloured title bar for drawings, covers and scenes. |
| `Tape`, `CropMarks` | Pinning a card or framing a drawing. |
| `PageHero` | Inner-page header (`tone` sun / indigo / paper / ink, torn `edge`). |
| `SectionHeading`, `EmptyState`, `ArrowLink` | Section titles, honest empty states, inline links. |
| Buttons | `btn-primary` (sun), `btn-secondary` (white), `btn-indigo`, `btn-dark`, `btn-light`, `btn-ghost`. They lift on hover and press flat; `--btn-shadow` sets the shadow colour (use ink on yellow). |

## Motion

Tape strip (28s loop), hero path steps (one lit every 2s), the mascot walking along the hero floor, the
prototype's wheels, sticker wobble on hover. All of it stops under `prefers-reduced-motion`.

## Accessibility rules

- Focus: 3px ink outline with a 7px yellow ring on every interactive element.
- Touch targets at least 48px (44px for inline links in a list).
- Text on yellow is always ink. White text only on indigo or ink.
- No horizontal overflow at 360, 375, 390, 414 and 430px (checked for every page before release).
- Decorative drawings are `aria-hidden`; meaningful ones have a text alternative.

## Content and privacy

- Student work is shown without names. Photos only with `PHOTO_PERMISSION_CONFIRMED`.
- Where there is no approved public content yet, show an empty state; never invent events or projects.
