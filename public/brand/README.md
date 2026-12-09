# Brand assets

`tinkergram-logo.svg` is the **original, unmodified** TinkerGram Community logo (the TG symbol), exactly as supplied
on 9 Dec 2026. Do not edit, redraw or recolour it.

The file is an 810 × 1012.5 canvas with the symbol in a 190 × 206 area at (310, 403). `src/config/site.ts`
(`logo.artwork`) records that area, and `src/components/ui/Logo.tsx` frames it with CSS, so the file itself never
needs editing. If the logo file is replaced, update those numbers.

Favicons (in `src/app/`), all made from the original file:

- `icon.svg`: a copy of the logo file whose opening `<svg>` tag only is changed (`width`, `height`, `viewBox`) to
  a square frame around the symbol. Everything after the opening tag is byte-identical to the original.
- `icon1.png` (96 × 96, transparent) and `apple-icon.png` (180 × 180, on white, since iOS fills transparency with
  black): rendered from `icon.svg` for browsers that do not use SVG favicons.
