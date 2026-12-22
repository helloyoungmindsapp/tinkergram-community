# TinkerGram Community — website

The public website of **TinkerGram Community**, an open innovation and entrepreneurship community for school
students, by [YoungMinds.app](https://youngminds.app).

It is a static site (Next.js static export) hosted on GitHub Pages. It has two forms:

- **Become a Member** — sent to the TinkerGram Google Apps Script web app, which stores registrations in a private
  Google Sheet.
- **Submit a Silly Idea** — sent to the same web app; an optional attachment (JPG, PNG, WEBP, PDF or Word, up to
  10 MB) is stored in a private Google Drive folder.

The site holds no passwords, keys or personal data. Everything visitors submit goes straight to the Apps Script
backend, which validates it again before saving.

## Develop

Requires Node.js 22.12+.

```bash
npm ci
cp .env.example .env.local      # set NEXT_PUBLIC_APPS_SCRIPT_URL
npm run dev                     # http://localhost:3000
npm run build                   # static site in out/
```

## Deploy

Pushing to the `site` branch runs `.github/workflows/deploy.yml`, which builds the site and publishes `out/` to GitHub Pages.

One-time repository settings:

1. **Settings → Pages → Source: GitHub Actions.** The workflow deploys from the `site` branch, so also allow `site`
   under **Settings → Environments → github-pages → Deployment branches**.
2. **Settings → Secrets and variables → Actions → Variables:** `APPS_SCRIPT_URL` (the web app `/exec` URL; required —
   the build fails without it), and optionally `CHALLENGE_CHRISTMAS_2050_URL`, `CHALLENGE_2027_UPGRADE_URL`.
   These are public values, so use *variables*, not secrets.
3. Custom domain (optional): **Settings → Pages → Custom domain**, then the DNS records GitHub shows. The workflow
   switches the site from `/tinkergram-community/` to the domain root automatically on the next deployment.

## Licence

© TinkerGram Community / YoungMinds.app. All rights reserved. The TinkerGram name and logo may not be reused.

## Updating content on GitHub

- Challenges and winners: `src/content/challenges.ts` ([guide](docs/ADD-A-CHALLENGE.md))
- Tinkering Series programmes: `src/content/programmes.ts` ([guide](docs/ADD-A-PROGRAMME.md))
