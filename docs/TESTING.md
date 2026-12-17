# Testing

> **V1 (Stage 2, December 2026):** `npm test` now runs on Node's built-in test runner (`node:test`, through
> `tests/harness.ts`, which offers the same `describe`/`it`/`expect` as Vitest). Vitest needs a native esbuild binary
> that cannot run on this development machine. The backend suites are `tests/apps-script.test.ts` (the original 60
> tests, unchanged) and `tests/apps-script-v1.test.ts` (70 V1 tests). `npm run dev:backend` and the popup tests live
> on the `apps-script-static` branch and were not carried over.

There are two kinds of backend tests. **Only the first kind has been run so far.**

| Kind | What it proves | How |
| --- | --- | --- |
| **Simulated** (automated, offline) | The real `apps-script/*.js` code: validation, file checks, references, duplicates, rate limits, failure handling, clean-up | `npm test` — runs the code in `tools/apps-script-sim.ts`, an in-memory imitation of Sheets, Drive and the Apps Script services |
| **Real Google** (manual) | That Google accepts it: authorisation, `drive.file` access, real uploads and their size/time limits, mobile networks | Checklist in GOOGLE_APPS_SCRIPT.md §4, after deploying in the YoungMinds account |

The simulation is written from Google's documented behaviour; it cannot prove quotas, timing, request-size limits or
permission behaviour of the real service.

## Commands

```
npm run typecheck
npm run lint
npm test                 # 130 backend tests, offline (Node's built-in runner; no install needed)
npm run build            # static export to out/
npm run preview:static   # serve out/ like Cloudflare Pages (http://localhost:4173)
npm run dev:backend      # SIMULATED Apps Script on http://localhost:8787 (data in .local-data/apps-script-sim)
```

For a local end-to-end check: `.env.local` with `NEXT_PUBLIC_APPS_SCRIPT_URL=http://localhost:8787`, then
`npm run dev:backend` and `npm run dev` (or build + `preview:static`).

## What the automated tests cover

- `tests/apps-script.test.ts` (simulated Google): setup creates and re-uses the storage; membership saved with IST time
  and `Pending` verification; references `TG000001…` and `SI-<year>-00001…`; repeated submission returns the same
  reference; duplicate student / idea refused; honeypot and timing; field errors; formula text stored as text; rate
  limits; no personal data in logs; PNG/PDF/DOCX stored in the private year folder; mismatched, empty, active-content and
  oversize files refused; oversize request body; Drive failure; sheet failure deletes the upload; failed deletion
  recorded in `Cleanup`; public uploads folder refused; a row that saved despite an error still reports success;
  the browser and the backend use the same limits/lists and reject the same inputs.
- `tests/popups.test.tsx` (browser UI, fake network): popups open/close, focus handling, both forms submit the right
  request, loading and success states, server and network errors, retry with the same key, one request per double
  click, file choose/replace/remove and type message, browser-side validation sends nothing when fields are invalid.
