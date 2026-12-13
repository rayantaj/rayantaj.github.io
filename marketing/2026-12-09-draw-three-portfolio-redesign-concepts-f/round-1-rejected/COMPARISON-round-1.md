# T-225 · Three portfolio redesign concepts. Comparison

**These are proposals.** None of this is the live site, and nothing here changes it. This is the visual companion to the T-224 research record. Rayan picks a direction.

- Video: [`concepts-comparison.mp4`](concepts-comparison.mp4): 27 s, 1920×1080, silent. Intro, then A, B and C, then the recommendation.
- HTML concepts: [`concepts/a-signal.html`](concepts/a-signal.html), [`b-ledger.html`](concepts/b-ledger.html), [`c-shelf.html`](concepts/c-shelf.html). Add `?lang=ar` to see Arabic RTL. Each page has a language toggle.
- Boards (desktop EN, desktop AR, mobile EN, mobile AR side by side): [`previews/board-a-signal.png`](previews/board-a-signal.png), [`board-b-ledger.png`](previews/board-b-ledger.png), [`board-c-shelf.png`](previews/board-c-shelf.png)
- Single previews: `previews/<concept>--{desktop,mobile}-{en,ar}.png` (12 files, full page).

> **Important: the PNGs are drawn, not browser screenshots.** No browser engine can start in the delivery sandbox. Headless Chromium dies on a Mach-port permission check, and WebKit's web-content process is refused too. So every PNG was drawn by `tools/draw.swift` (AppKit/CoreText) from `tools/content.json`, which holds the same content as `concepts/content.js` (the check confirms they match). The previews follow the HTML layouts closely, but they are not pixel-identical to what Safari or Chrome will show. Open the HTML files to see the real thing. `tools/capture.cjs` is the browser capture and check script. It is ready, but it could not run here.

## What exists today (observed, repo commit 7a83471)

- Astro static site on GitHub Pages: `/` is English and `/ar` is Arabic with a full RTL layout. The README says it is "built to win freelance iOS work."
- The palette is plum and cream, in dark (`#16111e`) and light (`#fff6ee`) themes, with an orange accent (`#ff7a2f`).
- Content: hero, five indie apps with App Store screenshots, three employers (Tawakkalna/SDAIA, STC Bank, Tabby), and a contact block. Contact is email (`mailto:` with the subject "iOS project" or "مشروع iOS") and LinkedIn. The live copy also names Mostaql and Upwork, but without links.

All copy in the concepts is taken word for word from `src/data/content.ts`. A script checks this: 0 strings in the concepts are missing from the source. The only new text is the "Design proposal: not the live site" labels and the layout headings. The app images in `assets/` are byte-identical copies of `public/media/`. There are no employer logos or employer imagery.

## The three directions (proposals)

| | **A · Signal** | **B · Ledger** | **C · Shelf** |
|---|---|---|---|
| Look | Near-black, one restrained orange accent, mono labels | Warm paper, deep green ink, serif display type | Light grey, iOS-style cards, blue accent |
| Leads with | The hero line, then an "Experience" panel (Tawakkalna, STC Bank, Tabby) above the fold | Name as a masthead, with experience in a side column | A row of app icons, then a shelf of App Store screenshots |
| Project proof | One deep story (Run4Milk: phone screen plus "what I shipped" steps), then the other four apps as small cards | Numbered case-study rows (01–05): icon, summary, genre and year on each row, plus store links | Screenshot carousel of all 5 apps, then a Run4Milk feature card |
| Contact | Large email address, orange "Hire me", LinkedIn | Email set in serif, green button, LinkedIn | Rounded card: button, LinkedIn, email link |
| Arabic RTL | Fully mirrored. Mono labels switch to Geeza Pro. The email stays LTR | Mirrored. Serif switches to an Arabic face (Al Nile in the drawn previews). The hero column swaps sides | Mirrored. The carousel starts from the right, and the icon order reverses |
| Best for | Hiring managers and senior or contract roles. Reads as "engineer first" | Readers who want a CV with substance. Calm and editorial | Indie or consumer app clients who judge by screenshots |
| Risk | The dark look is close to the current dark theme, so it is a smaller visual change. The other apps get less space | Dense on mobile (the longest page: about 4.8k CSS px tall in English). The screenshots get small | Looks like an App Store page. Weakest on the senior-engineering message, and the employer section sits low |

## Recommendation

**A · Signal, borrowing C's screenshot row for the "other apps" section.**

Why: the site's stated goal is freelance iOS work (working assumption: the clients are freelance clients, as the README says). A puts the strongest true proof first: five years at a national super app, a SAMA-regulated bank and Tabby. It then shows one real app in depth. Swapping A's four small app cards for C's real screenshots fixes A's main weakness without inventing anything. It also keeps the orange accent, so the change feels like an evolution of the current brand rather than a break.

Pick **B** if the site should read more like a CV or résumé for full-time roles. Pick **C** if the site is mainly a home for the indie apps.

## Gaps and things not to invent

- **No metrics or testimonials.** The source has none for employers or apps (no downloads, ratings or revenue), so the concepts show none. Adding them needs real numbers from Rayan.
- **Employer dates:** the source gives dates for STC Bank only ("2022 – Jun 2025"). The others have none, and none were added.
- **No employer logos or imagery**, because permission to publish them is not verified. Employers appear as plain text only.
- **Only 5 apps** exist in the source, even though the copy mentions a "12 Apps in 12 Months challenge". C's "12 apps in 12 months" heading quotes the challenge name. It does not claim 12 shipped apps. Reword it if that could mislead.
- **Contact:** the email `mailto:` with its subject line is kept as it is. A contact form or booking link would be an *optional future proposal*. Nothing is configured. Mostaql and Upwork profile URLs are not in the source, so they are not linked.
- **Fonts:** the concepts use system fonts (SF and Geeza Pro on Apple devices). On Windows or Android, Arabic falls back to the default fonts, so check it before building.

## Checks done and still open

| Check | Status | How |
|---|---|---|
| Copy is verified and taken word for word | ✅ Pass | `node tools/static-check.cjs .` → `previews/static-checks.json` (0 missing strings) |
| Assets are self-contained, with no broken or absolute paths | ✅ Pass | All asset refs resolve under `assets/` (12 files, all byte-equal to `public/media`). 0 `file://` or `/Users/` paths |
| Proposal label on every page and in every PNG | ✅ Pass | The `.tag-proposal` banner, plus "PROPOSAL" on boards and video stills |
| Email contact kept | ✅ Pass | `mailto:rayantaj2016@gmail.com?subject=…` is built the same way as the live `mailto()` |
| RTL wiring | ✅ Pass (code) | `content.js` sets `<html dir="rtl" lang="ar">`. The CSS uses logical properties (`margin-inline`, `padding-inline`). The email is forced to `direction: ltr` |
| Smallest font | ✅ 12 px (CSS), 13–14 px in Arabic | Static scan of the CSS |
| Clipping and legibility in the drawn previews | ✅ Inspected by eye | I looked at the hero, project and contact sections of all 12 previews. I found no clipped text, the mirroring is correct and the email reads LTR. Minor: mixed Arabic/Latin runs, such as "(STC Pay سابقًا)" and "Coordinators/Mediator", wrap in an order that reads a bit oddly. A browser may handle this differently |
| **Real browser rendering of the HTML, including mobile horizontal overflow** | ⚠️ **Not verified** | Chromium and WebKit are both blocked in this sandbox. Run `CHROME_EXE=<chrome> NODE_PATH=<dir with playwright-core> node tools/capture.cjs .` outside the sandbox. It screenshots all 12 views and writes overflow, clipping, tiny-text and broken-image results to `previews/checks.json` |
| HyperFrames lint and render | ⚠️ Not run | The composition source is `video/index.html` (same timeline). The CLI could not be fetched (npm registry blocked) and needs Chrome anyway, so the MP4 was rendered with ffmpeg from `video/stills/` |
| Video is playable and under 30 s | ✅ Pass | `ffprobe`: h264, 1920×1080, 30 fps, 810 frames, 27.0 s. `ffmpeg -f null` decodes it with no errors |
| Live site unchanged | ✅ Pass | `git status` shows only `marketing/` as new |
