Rayan Taj portfolio: a static, bilingual (English and Arabic RTL) site showing Rayan's iOS apps, work and contact.
Live pages: / (English) and /ar (Arabic). Live site changes need a manual merge by Ray.

Stack: Astro 7 (static output), TypeScript, three.js 0.187, Fontsource (Space Grotesk, IBM Plex Sans Arabic), @astrojs/sitemap.
Minimum OS: none (static website for modern browsers).

Where things live:
- src/pages/index.astro: English page. src/pages/ar.astro: Arabic page (RTL).
- src/pages/404.astro, src/pages/robots.txt.ts: error page and crawl rules.
- src/pages/concepts/: concept pages (town, control, rayos). Linkage from the live site not verified.
- src/layouts/Base.astro: HTML shell with lang and dir.
- src/components/SeoHead.astro: meta, Open Graph and sitemap tags.
- src/components/DeskPage.astro: 3D desk scene component (842 lines, untracked; see Known debt).
- src/data/content.ts: all copy in English and Arabic, the app list, email and URLs. Edit copy here.
- src/scripts/site.ts: client script.
- src/styles/global.css: global styles.
- public/media/<app>/: app icons and screenshots (webp), agenthq assets. Served as-is.
- public/og.png, og-ar.png, favicon.svg, .nojekyll: static files.
- .github/workflows/deploy.yml: deploy workflow (not read in detail). vercel.json also present.
- dist/: generated build output. Do not edit.

Concept work (T-224, T-225): drawn boards, prototypes and videos live in the assigned marketing artifact folder on the T-225 branch, not in src/. Rounds 1 to 4 are rejected history; the 3D desk is an exploration only, not production approval.

How it's checked: npm run build (astro build). No test files were found in the listing.

Rules:
- Keep English and Arabic copy in step in content.ts.
- Contact is the existing email, opened only by an explicit click. No forms or booking services without Ray's approval.
- Do not invent metrics, testimonials, dates, profile URLs or permission to publish employer imagery.
- Freelance clients are a working assumption, not a confirmed fact.
- Concept previews are drawn illustrations unless a real browser capture exists.

Known debt:
- Concept boards and the 3D desk have not been checked in a real browser (T-225).
- src/components/DeskPage.astro is untracked; its origin and status are unverified.
- src/pages/concepts/ linkage to the live site is unverified.
