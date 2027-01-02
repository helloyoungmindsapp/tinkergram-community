# Brand assets

The official TinkerGram Community logo, supplied as a PDF in January 2027. Do not edit, redraw or recolour it.
The shapes and colours are taken straight from the PDF's vector artwork; only the empty page around the logo is cropped.

- `tinkergram-community.svg`: symbol and name, for light backgrounds (PDF page 3). Used in the header.
- `tinkergram-community-light.svg`: white version for dark backgrounds (PDF page 4, without the page's indigo
  background and the matching hairline around the symbol). Used in the footer and on the 404 page.
- `tinkergram-logo.svg`: the symbol alone (PDF page 1). Used for search engines.

`src/config/site.ts` (`logo`) records the files and sizes; `src/components/ui/Logo.tsx` shows them.

Favicons (in `src/app/`), all made from the symbol: `icon.svg` (the same file), `icon1.png` (96 x 96) and
`apple-icon.png` (180 x 180, on white, since iOS fills transparency with black).
