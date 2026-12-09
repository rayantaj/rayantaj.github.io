# T-225 · Portfolio redesign, round 2: three strange little worlds

**These are design proposals. None of this is the live site, and nothing here changes it.** Round 1 (Signal, Ledger, Shelf) was rejected as "the same site with different colors". It is kept only as history in [`round-1-rejected/`](round-1-rejected/). Its recommendation no longer applies.

- **Video:** [`portfolio-concepts-round-2.mp4`](portfolio-concepts-round-2.mp4). 24 s, 1920×1080, silent. Intro, the three concepts, a grayscale silhouette comparison, then the recommendation.
- **Clickable prototypes** (open in Safari or Chrome; add `?lang=ar` for Arabic, or use the toggle on each page): [`round-2/pocket-universe.html`](round-2/pocket-universe.html), [`round-2/vending-machine.html`](round-2/vending-machine.html), [`round-2/museum.html`](round-2/museum.html)
- **Boards** (desktop EN, desktop AR, mobile EN, mobile AR): [`round-2/boards/`](round-2/boards/)
- **Single previews:** `round-2/previews/<concept>--{desktop,mobile}-{en,ar}.png` (12 files, full page)

> **The PNGs and video stills are drawn concept illustrations, not browser screenshots.** No browser engine can start in this sandbox. `round-2/tools/draw2.swift` (AppKit/CoreText) draws them from the same `round-2/copy.js` the HTML uses, following the HTML layouts. They are close to the HTML but will not match it pixel for pixel. Every board says this at the top.

## The three concepts

| | **1 · Rayan's Pocket Universe** | **2 · The App Vending Machine** | **3 · The Museum of Things I Couldn't Leave Alone** |
|---|---|---|---|
| Idea | A tiny planet you explore. Each app is a place on it. | Pick a real, small problem and a shipped app drops into the tray. | Each app is a framed exhibit with a wall label and a handwritten note. |
| Shape | A big round planet with map pins, a green "mainland" blob, and a postcard | One solid object: marquee, glass window, keypad, tray, coin slot | A long gallery wall: salon-hung gold frames, a velvet rope, empty plinths, a gift-shop counter |
| Headline | "You've landed on a very small planet." / «نزلت على كوكب صغير… صغير مرّة.» | "Pick a problem. An app drops out." / «اختر مشكلتك، ويطيح لك تطبيق.» | "The Museum of Things I Couldn't Leave Alone" / «متحف الأشياء اللي ما قدرت أخليها في حالها» |
| Navigation | Tap map pins, which fill a "field guide" card. A "Read the planet as a list" button gives a plain list (always shown on mobile) | Keypad buttons labelled with the problem. "Skip the machine: all five apps" lists every app | A floor plan is the menu (four rooms). Each label has "Read the full label" (`<details>`) |
| Day job | "The Mainland": three cities (Tawakkalna/SDAIA, Tabby, STC Bank) | A "Who stocks this machine" sticker on the side | Gallery 2 has three plinths behind a rope, captioned "Photography not permitted". That line is the reason there are no employer images |
| Contact | The Post Office (a pin on the planet, a header button and a postcard), linking to `mailto:` | The coin slot, "Email Rayan your problem" (always in the header) | The gift shop: "We sell nothing. We do read email." |
| Typeface | Rounded sans, chunky offset shadows | Condensed uppercase marquee, LED monospace | Italic serif, handwritten yellow notes |
| Arabic | Pins and the map mirror, and the land stays put | The sticker hangs off the left side and the LED arrow flips | The salon hang mirrors and the notes switch to an Arabic hand font |
| Page length (drawn, desktop / mobile) | ~1.8k / ~2.7k px | ~1.4k / ~2.3k px | ~3.7k / ~6.1k px |
| Risk | The planet is charming but takes half the first screen. Visitors who want facts may find it slow | Narrow: it mostly says "indie apps". The senior-engineer story lives on one sticker | The longest page, mostly on mobile. Its humour depends on the notes landing |

**Silhouette check (grayscale):** I compared the three full desktop pages in grayscale (`round-2/video/stills/silhouettes.png`, also in the video). The planet page is radial with blobs. The machine page is one dark slab. The museum is a tall dark wall of frames. None of them uses round 1's skeleton: a hero line, then an employer strip, an app grid, an experience table and a contact stack. **Headline check:** the three headlines share no words with each other or with the old hero line. A script also confirms that none of the old phrases appear ("feel finished", "Hire me", "Selected apps", "Start a project", "Built to ship" and the Arabic versions).

## Recommendation: 2 · The App Vending Machine

- It matches the site's goal of winning freelance iOS work. The working assumption is that the readers are potential freelance clients. The whole page acts out "bring me a problem, I ship an app", and the contact button is that same action ("Problem not on the menu?"), so contact feels natural, not like a sales pitch.
- It is the shortest and most usable of the three: one object, one action, a plain list fallback, and the email visible from the first screen.
- To fix its weak spot (senior credibility), give the "Who stocks this machine" sticker more room. Or borrow Museum's Gallery 2 plinths as a strip below the machine.

Pick **1 · Pocket Universe** if you want the warmest, most explorable feel. Pick **3 · Museum** if personality matters more than page length. Its marginalia could also be added to either of the other two.

## What is real and what is made up

- **Real** (copied word for word from `src/data/content.ts`; the check finds 0 differences): the 5 app names, App Store URLs, years, summaries (EN and AR) and tags; the email, LinkedIn and App Store developer links; the employers, the roles and the only dates the source gives (Tawakkalna from Feb 2026, STC Bank 2022 – Jun 2025; Tabby has none). Job descriptions are shortened from the source lines. The screenshots and icons in `round-2/assets/` are copies of `public/media/`.
- **Invented, and labelled as such on every page:** the planet, the machine, the museum, the place names ("Milk Run Market", "Penny's Waiting Room"…), the slot codes and the marginalia. Each page's footer says the metaphor is made up and the apps, jobs and email are real.
- **Not added:** no metrics, ratings, prices, testimonials, anecdotes, employer logos or employer imagery. The "12 apps in 12 months" line describes a personal challenge. It does not claim a count. Mostaql and Upwork are not linked, because the source has no URLs for them. No forms or booking services are set up: contact is the existing `mailto:` with the subject line "iOS project" / «مشروع iOS».

## Checks

| Check | Result | How |
|---|---|---|
| Facts match the live source; no old wording; no absolute paths; assets resolve | ✅ Pass | `node round-2/tools/check2.cjs round-2` produces [`round-2/checks.json`](round-2/checks.json) |
| Page scripts run in EN and AR: `dir`/`lang` set, no `undefined` in markup, every image file exists, `mailto:` present | ✅ Pass (stub DOM) | `node round-2/tools/stub-run.cjs round-2/<page>.html en\|ar`, run for all 6 combinations |
| Usability basics in code | ✅ Present | `:focus-visible`, `prefers-reduced-motion` (no orbit spin, no drop animation, no delay before the reveal), 44 px touch targets, real `<button>`/`<a>`/`<details>`, a list fallback for each "game", email always one tap away, smallest font 12–13 px |
| Clipping, missing assets and RTL in the drawn previews | ✅ Inspected by eye, issues fixed | I found and fixed four problems: museum notes colliding with frames, the Pocket mobile header overlapping in Arabic, the post-office stamp overlapping the text, and the LED arrow pointing the wrong way in Arabic. I fixed each in both the HTML and the drawing. Known nit: the Arabic museum title leaves «حالها» alone on its own line |
| **Real browser rendering, mobile horizontal overflow, keyboard focus order, the reduced-motion setting** | ⚠️ **Not verified** | No browser can start in this sandbox. Open the three HTML files in Safari or Chrome (DevTools at 390 px, plus `?lang=ar`) before choosing |
| Video plays and is under 30 s | ✅ Pass | `ffprobe`: h264, 1920×1080, 30 fps, 720 frames, 24.0 s. `ffmpeg -f null` decodes it with no errors |
| HyperFrames render | ⚠️ Not run | The composition is `round-2/video/index.html`. The MP4 was rendered with ffmpeg from the same stills and timeline, because the CLI needs a browser |
| Live site unchanged | ✅ Pass | `git status` shows changes only inside this folder |

Fonts: the pages use only system fonts (SF, Avenir Next, Iowan Old Style, Bradley Hand, Geeza Pro, Al Nile, Farah), so they look as intended on Apple devices. On Windows and Android they fall back to generic fonts. Choose web fonts before building.
