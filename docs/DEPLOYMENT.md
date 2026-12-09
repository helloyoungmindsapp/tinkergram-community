# Deployment — Cloudflare Pages (static site)

The site is a static export (`next build` → `out/`). There is no server to run: Cloudflare Pages serves the files and
the forms post straight to the Google Apps Script web app (see GOOGLE_APPS_SCRIPT.md).

```
Visitor ──HTTPS──▶ Cloudflare Pages (tinkergram.org, static files + _headers)
   │
   └──form POST (JSON)──▶ Apps Script web app (runs as YoungMinds) ──▶ Google Sheets + private Drive folder
```

**Nothing below has been done yet.** Each step that creates an account, costs money or changes DNS needs approval.

## 1. GitHub

Push this branch to a private repository (any account the team controls). CI (`.github/workflows/ci.yml`) runs
typecheck, lint, the offline tests and the static build.

## 2. Cloudflare Pages project (free plan is enough)

Workers & Pages → Create → Pages → Connect to Git → the repository, then:

| Setting | Value |
| --- | --- |
| Production branch | the branch you choose to publish (e.g. `apps-script-static`, or `main` after merging) |
| Framework preset | None |
| Build command | `npm run build` |
| Build output directory | `out` |
| Environment variables (Production and Preview) | `NODE_VERSION=22`, `NEXT_PUBLIC_APPS_SCRIPT_URL=<web app /exec URL>`, `CHALLENGE_CHRISTMAS_2050_URL`, `CHALLENGE_2027_UPGRADE_URL`, `CONTACT_EMAIL` |

The build fails on Cloudflare if `NEXT_PUBLIC_APPS_SCRIPT_URL` is missing or not an Apps Script `/exec` URL, so a
site with broken forms cannot be published by accident. Values are read at build time: change → **Retry deployment**.

Check the `*.pages.dev` address first: both forms, the security headers (`curl -I`), a 404 page, a phone.

## 3. Domain (GoDaddy) — needs approval

Cloudflare Pages can serve the bare domain `tinkergram.org` only if the domain's DNS is hosted by Cloudflare. So:

- **Recommended — move DNS to Cloudflare (free; the domain stays registered at GoDaddy):** add `tinkergram.org` to
  Cloudflare, check that every existing record (especially any email `MX`/`TXT`) was copied, then replace the two
  nameservers at GoDaddy with Cloudflare's. Then add `tinkergram.org` and `www.tinkergram.org` in Pages → Custom domains.
- **Alternative — keep DNS at GoDaddy:** only `www.tinkergram.org` can point to Pages (a `CNAME` to
  `<project>.pages.dev`); the bare domain would use GoDaddy's forwarding to `https://www.tinkergram.org`.

Before changing anything, export the current GoDaddy DNS records so they can be restored.

## Rollback

Pages → Deployments → any earlier deployment → **Rollback to this deployment** (instant). The Apps Script has its own
versions: Manage deployments → edit → choose an earlier version.

## Local check of the exported site

```
npm run build            # with NEXT_PUBLIC_APPS_SCRIPT_URL set
npm run preview:static   # serves out/ on http://localhost:4173 with the _headers rules
```
