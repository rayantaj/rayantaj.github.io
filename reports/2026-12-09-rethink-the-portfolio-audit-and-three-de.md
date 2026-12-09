# Rethink the portfolio: audit and three design directions

2026-12-09 · Deep · 14 sources

**Answer:** The site is cleanly built but mixes a challenge board, CV, services and skills, and its playful style undersells the national-scale work [1][2]. I recommend Direction A, "Signal": dark, one orange accent, the Tawakkalna, STC Bank and Tabby record first, and email as the main contact [1][3].

## What I checked
- I read the live English and Arabic page text and the repository's CSS. I took no screenshots, so layout at desktop and mobile widths, screen-reader output and RTL on a device are unverified [1][2].

## Audit: facts from text and code
- The hero is the name, a long value line and an email button [1][2].
- The board lists 5 live apps and 7 empty "+" slots; the newest app is from April 2026 [1].
- Contact names Mostaql and Upwork without links. Email and LinkedIn work [1][2].
- The code sets `lang` and `dir`, flips arrows in RTL and stops animation under reduced motion [1][9][11].

## Audit: exact color pairs
Hand-computed from the CSS hex values with the WCAG formula, not measured on rendered pages [1][8].
- Orange #FF7A2F on cream #FFF6EE: about 2.4:1, below even the 3:1 large-text minimum. It's used there for focus rings and list markers [1][8].
- That orange on dark #16111E: about 7.1:1. Badge text #24182F on orange: about 6.5:1. Both pass [1][8].
- Faint grey #7A7086 on cream: about 4.4:1, just under 4.5:1, on small metadata text [1][8].

## Audit: my judgments
- Seven empty slots read as a stalled challenge [1][4].
- The super app and SAMA-regulated bank sit below indie apps; NN/g notes reviewers skim [1][3].
- The Arabic hero mixes Saudi dialect ("تحس إنها جاهزة") with formal Arabic [2].

## Three directions
- A · Signal (orange). Near-black #14110F, orange #FF6A13 buttons, Inter with IBM Plex Sans Arabic. Hero, employer strip, three project stories, email. Arabic mirrors the grid and wraps Latin names in `<bdi>` [1][9][10].
- A's hero: "iOS apps that work in Arabic and English from day one." / "تطبيقات iOS تعمل بالعربية والإنجليزية من أول يوم." [1][2]
- B · Ledger (no orange). Paper #F6F3EE, green ink, Noto Naskh Arabic. One row per case study: problem, role, what shipped. Email first, optional Cal.com call [3][14].
- B's hero: "I build iOS software for banking, government, and people who read right to left." [1]
- C · Shelf. Light grey, system blue, Readex Pro. App screens lead in a sideways shelf, like Sindre Sorhus's site. Email plus linked Mostaql and Upwork [5][6].
- C's hero: "Apps I designed, built and shipped to the App Store." [1]

## Recommendation: A
- It leads with proof few freelancers have [1][2].
- Tradeoffs: dark pages tire the eye on long reads. On #14110F, #FF6A13 is about 6.6:1; cream text on that orange is only about 2.7:1 [8].
- B needs employer screens you may not be allowed to show [3]. C rests on small indie apps [5][7].

## Gaps
- The freelance audience comes from the README and is an assumption [1][4].
- Unknown: Tabby dates, shareable employer visuals, profile URLs, a photo, availability, and the challenge's future. I added no metrics [1][3].

## Implementation outline (Astro + GitHub Pages)
- Keep the static `/` and `/ar` routes, which Astro i18n supports [12][13].
- Order: tokens, logical CSS layout, hero, project pages, contact, then RTL, contrast and motion checks [8][10][11].
- Desktop, mobile and RTL concepts are pending, so acceptance criterion 2 isn't met [1].

## Sources
[1] Rayan Taj portfolio (English) and repository source, rayantaj.github.io, seen 2026-12-09. https://rayantaj.github.io/
[2] Rayan Taj portfolio (Arabic), rayantaj.github.io, seen 2026-12-09. https://rayantaj.github.io/ar
[3] UX Design Portfolios, Nielsen Norman Group, 2019-08-04 (old). https://www.nngroup.com/articles/ux-design-portfolios/
[4] Interviewing a mobile app developer, Freelancer.com, 2020-02-14 (old). https://www.freelancer.com/articles/mobile-app-development/interviewing-a-mobile-app-developer
[5] Sindre Sorhus, sindresorhus.com, undated, seen 2026-12-09. https://sindresorhus.com
[6] Luke Roberts, lukeroberts.co, undated, seen 2026-12-09. https://www.lukeroberts.co
[7] Christian Selig, christianselig.com, updated 2026-11-17. https://christianselig.com
[8] Understanding SC 1.4.3 Contrast (Minimum), W3C, 2026-11-16. https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
[9] Structural markup and right-to-left text in HTML, W3C, undated, seen 2026-12-09. https://www.w3.org/International/questions/qa-html-dir
[10] CSS logical properties and values, MDN, 2025-11-18. https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_logical_properties_and_values
[11] prefers-reduced-motion, MDN, 2026-06-10. https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
[12] Internationalization, Astro Docs, undated, seen 2026-12-09. https://docs.astro.build/en/guides/internationalization/
[13] Deploy to GitHub Pages, Astro Docs, undated, seen 2026-12-09. https://docs.astro.build/en/guides/deploy/github/
[14] Pricing, Cal.com, undated, seen 2026-12-09. https://cal.com/pricing
