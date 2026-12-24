# Rayan Taj portfolio: project map

A static, bilingual personal site for Rayan Taj, a senior iOS engineer (per README). English at `/`, Arabic RTL at `/ar`.
Stack: Astro (^7.4.14 in package.json), @astrojs/sitemap, Fontsource fonts (Fraunces, Outfit, Cairo). Output is static in `dist/`. Minimum OS: not applicable (web).

## Where things live
- `src/pages/index.astro`: English route; renders `HomePage` with locale en.
- `src/pages/ar.astro`: Arabic route (RTL).
- `src/pages/404.astro`, `src/pages/robots.txt.ts`: 404 page and robots.txt.
- `src/components/HomePage.astro`: the page body, shared by both locales.
- `src/components/Device.astro`: device frame used in the app showcase.
- `src/components/LinkedInLink.astro`: LinkedIn link.
- `src/layouts/Base.astro`: HTML shell.
- `src/data/content.ts`: all copy, links (LinkedIn, App Store developer page), the contact email and the mailto helper, in EN and AR.
- `src/scripts/site.ts`: client script for theme, scroll reveals and pointer tilt; motion stops when reduced motion is requested.
- `src/styles/global.css`: all styles.
- `public/`: favicon, `media/`, og.png, og-ar.png.
- `astro.config.mjs`: site from `SITE_URL` (default https://rayantaj.github.io), base `/`, trailingSlash never, sitemap.
- `vercel.json`: security headers and `/media` cache. Present, but the README says GitHub Pages.
- `.github/workflows/deploy.yml`: deploy workflow (per README; contents not opened).
- `docs/`: this memory (context.md, decisions.md).

## How it is checked
- Build: `npm run build` (runs `astro build`). This is the runner check.
- Dev: `npm run dev`. Preview: `npm run preview`.
- Visual checks need a browser; the text-only researcher could not screenshot.

## Rules
- The phone number is not published (README). Email remains the existing contact option.
- Orange is a known preference but fails as text on cream; see decisions.
- Redesign work is report-only until Ray approves a direction.

## Known debt and gaps
- Redesign concept images are not produced (T-224 criterion 2 is open; separate artifact task needed).
- Freelance audience is an assumption, not confirmed.
- Tabby dates and the 12-in-12 challenge are unknown; profile URLs are missing.
- Deploy target unclear: GitHub Pages (README, deploy.yml) vs `vercel.json`.
- Exact contrast pairs are hand-computed; not tool-measured.
