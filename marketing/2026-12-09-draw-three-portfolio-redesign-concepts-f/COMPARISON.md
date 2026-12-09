# T-225 · Portfolio redesign, round 4: Rayan's desk, in 3D

**This is a throwaway design proposal, not the live site, and nothing here changes it.** After round 2 you said the planet, vending machine and book ideas "would be nice in 3D", then agreed to try a 3D desk. This round is one interactive 3D miniature desk instead of three more flat boards. It is a spike to judge, not a plan to build.

## Open it

- **Prototype:** [`round-4-3d/index.html`](round-4-3d/index.html). Open it straight from disk in Safari or Chrome. Add `?lang=ar` for Arabic, or use the عربي / English chip.
- **Video:** [`portfolio-concepts-round-4-3d.mp4`](portfolio-concepts-round-4-3d.mp4). 24.5 s, 1920×1080, silent. It shows the intro, desk overview, phone, book, mobile EN and AR, Arabic badges, the lamp, then how to try it.
- **Previews:** [`round-4-3d/previews/`](round-4-3d/previews/), 10 PNGs:
  - `desktop-en-overview`, `desktop-ar-overview`, `mobile-en-overview`, `mobile-ar-overview`
  - `desktop-en-phone`, `desktop-en-book`, `desktop-ar-badges`, `mobile-ar-envelope`, `mobile-en-book`, `desktop-en-lamp-night`

> **The previews are not browser screenshots.** No browser or GPU can start in this sandbox. `round-4-3d/tools/softrender.cjs` loads the real `scene.js` scene graph (the same meshes, camera, colours, textures and lights) into three.js under Node, then draws it with a simple CPU renderer: flat-ish shading, no specular highlights, no real shadows. `tools/overlay.swift` then draws an approximation of the HTML layer on top: the title card, pins and panels. Every preview has a banner along the bottom that says so. In a real browser the WebGL scene will look a little richer, and the HTML layout may sit a few pixels differently.

## What it is

A toy-sized, handmade-looking desk seen at a calm three-quarter angle. Nothing moves until you touch it, and the page never takes over scrolling. Five objects matter, and each one also has a labelled pin, a button in the bottom dock, and a keyboard stop:

| Object | Tap it and… | Content |
|---|---|---|
| **Phone** on a stand | The camera moves in and an app browser opens: icons, the real screenshot, summary, App Store link | Run4Milk, The Nook, just for meee, PennyTheWise, Planner (real screenshots and icons) |
| **Book**: "Project Stories" | The book opens and a side panel shows one chapter per app: *The itch* / *What shipped* / *Under the hood* | Summaries and bullets from the site's content |
| **Envelope** addressed to Rayan | The panel shows the email, *Open email* (a `mailto:` link, used only on click), *Copy address*, LinkedIn | The current email, unchanged |
| **Lanyard badges** | A list of day jobs | Tawakkalna (SDAIA), Tabby, STC Bank (formerly STC Pay), Tuwaiq Academy, with roles and only the dates the source gives |
| **Lamp** (the surprise) | Night mode: "After hours. The apps still work in the dark." | Just fun, no claims |

Made-up props: the duck ("Hears every bug, judges none"), the cactus, the mug, the pencil and a pinned wall note. That note says outright: *"The desk, the duck and the lamp are made up. The apps, jobs and email are real."* The sticky note repeats a real line from the site: "Part of a personal challenge: 12 apps in 12 months."

**Different from every earlier round:** there is no page to scroll, no hero line, no card grid, and no employer strip or contact stack. The layout is a single 3D object you look at and touch. The headline is just "Rayan's desk" / «مكتب ريان».

## Usability and access (built into the prototype)

- **Touch:** you tap objects; a drag of more than 8 px doesn't count as a tap. On mobile the camera moves in on the chosen object, a sheet slides up from the bottom, and a big **← Back to the desk** button is always visible.
- **Keyboard:** pins and dock buttons can be reached with Tab. Escape goes back. ← and → change the app in the phone panel, and the arrows swap in Arabic. Focus goes back to the object you opened.
- **Reduced motion:** camera moves snap into place with no fly-through, and CSS transitions are turned off.
- **Plain list:** "Skip the desk: plain list" shows every app, job and the email as ordinary HTML. The same list appears automatically when WebGL isn't available.
- **Contact** is in the header on every screen (✉ Envelope · email). It is never hidden behind the scene.
- **Arabic:** the page uses `dir="rtl"`. The desk is mirrored: the phone moves right and the book left. The 3D labels (book cover, badges, envelope, wall note) are separate Arabic textures, and the copy is written in natural Saudi Arabic («تفرّج براحتك», «قل وش في بالك»), not translated word for word.

## Checks run

| Check | Result |
|---|---|
| `node tools/stub-run4.cjs en` / `ar` (fake DOM and fake WebGL; presses every pin, panel button, Back and the plain-list toggle) | `errors=0` in both; 13 panel states each; `dir=rtl` in Arabic; the envelope has a `mailto:`; night mode works |
| `node --check` on app.js, scene.js, copy.js, textures.js | All OK |
| Local asset references (5 app icons and screenshots, all label textures) | 0 missing. No absolute `/Users/` or `file://` paths, and no CDN scripts |
| Facts against `src/data/content.ts` | All 7 URLs (5 App Store apps, developer page, LinkedIn) and the email match exactly. Employers, roles, dates and "12 apps in 12 months" are in the source |
| I looked at all 10 previews and the video frames | Text is readable and panels don't cover the Back button. Arabic text runs right to left. I fixed one problem: the bottom banner was cut off on Arabic mobile, so I shortened it and redrew the previews |

## Not verified (honest gaps)

- **The prototype has never run in a real browser here.** I have not checked how the real WebGL looks, the frame rate, pixel-exact layout, iOS Safari's address bar, or real touch and screen-reader behaviour. First thing to do: open `round-4-3d/index.html` on a phone and a laptop.
- **Mobile overview:** at 390 px the desk is wider than the screen, so the cactus, lamp and envelope are partly cut off at the edges. That's on purpose to keep things big enough to tap, and the dock and header still reach every object. If it feels cramped, pull the camera back further.
- **The page's bottom hint** ("The desk, the duck…") wraps to two lines on mobile, and in the previews the banner covers part of it. That only happens in the previews, but check the real spacing.
- **Weight:** `textures.js` is about 1.1 MB because the textures are inlined, so the page works from `file://`. three.js r186 (a local copy in `vendor/`, MIT licence included) adds about 0.7 MB. A real build would load the images normally and trim three.js down.
- **Freelance clients** are still the assumed audience. The envelope copy («تطبيق جديد، أو نسخة أولى، أو تطبيق قديم يحتاج إنقاذ») speaks to them.
- **No employer imagery** is used, only text on the badges. No metrics, quotes or testimonials anywhere.

## Recommendation

Judge it on a real phone before going further. If the desk feels good to poke, the next step is a small production spike: one scene, images loaded normally, and the plain list as the server-rendered page underneath. That keeps it fast and searchable. If it feels slow or fussy, the strongest parts are the book's three-part chapters (*The itch / What shipped / Under the hood*) and the envelope. Both work without 3D.

## History (rejected, kept for reference)

- **Round 1** (Signal, Ledger, Shelf): [`round-1-rejected/`](round-1-rejected/). Rejected as "the same site with different colors".
- **Round 2** (Pocket Universe, App Vending Machine, Museum): [`round-2/`](round-2/). Not chosen; it led to "would be nice in 3D". Its film, `portfolio-concepts-round-2.mp4`, was replaced by this round's video so the folder keeps exactly one MP4. It is still in git at commit `fd1a2a6`.
- **Round 3** (messy desktop, comic, type playground) was never built. The 3D desk direction replaced it.
