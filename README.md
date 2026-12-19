# Rayan Taj — portfolio

[rayantaj.github.io](https://rayantaj.github.io/) opens on a Home Screen with two ways to explore Rayan's work.

- [Portfolio](https://rayantaj.github.io/#portfolio) includes Apps, Websites, Open source, Experience, Writings and About.
- [Baqala](https://rayantaj.github.io/#baqala) is a walkable Three.js store. Use the shortcuts or All aisles to jump to a section. Browsers without WebGL get a text directory.
- [Arabic portfolio](https://rayantaj.github.io/ar/) uses the existing Arabic layout and content.

## Local development

Use Node 24 and run the following commands from the repository root.

```sh
npm ci
npm run dev
```

Before publishing, run `npm test` for the shop and catalog checks, then `npm run build` and `npm run preview` for a local production preview. The smoke test uses a stub renderer. Check visual changes in a browser too.

## Editing the site

The two English views share [portfolio/shop-config.json](portfolio/shop-config.json). The Arabic page has its own copy in [src/data/content.ts](src/data/content.ts).

- Edit `cashier` for the name, job title, city, introduction and email. Put an exact section, app or employer name in square brackets to make it clickable. For example, `[Apps]` opens the full app list. Enter social handles without @ in `social`.
- Add up to six entries to `apps` and three to `experience`. Keep the app IDs stable. Use an Apple App Store URL for `store`, or `null` for a private project. Store images in `portfolio/media`.
- For published apps, `public/media/<id>/icon.webp` holds the original artwork. The Apps list, detail view and Baqala share a 192px copy in `portfolio/media/<id>-icon.webp` with the original colors and transparency.
- Experience entries can set `logo` to a filename in `portfolio/media`. Set `wordmark` to `true` for a horizontal logo. The build embeds the marks from [Tawakkalna](https://ta.sdaia.gov.sa/assets/img/TWKLogoNew.svg), [Tabby](https://tabby.ai/icon-v2.svg) and [STC Bank](https://stcbank.com.sa/o/stc-theme/images/logos/stc-colored.svg).
- [Writings](https://rayantaj.github.io/#portfolio/writings) shares `sections.mag.items` with the Substack rack. Use `url` for the post link. Without a URL, readers can open the profile in `social.substack`. The Index hides entries marked `demo`.
- Add up to three websites to `sections.web.items`. Set `isPortfolio` only for this site. Other sites use `url` for the live page and an optional `repository` for GitHub.
- Each entry gets one item in the Baqala. Set `apps`, `experience` or any `sections.<key>.items` list to `[]` to show “Under maintenance” there and on the corresponding Index tab, where available. About takes one profile at most. The other `sections` lists each take up to three items. The cashier is a single contact card. Snacks, Drinks and Pantry keep their full grocery rows.
- Edit `sections.source` for open source projects. Use `subtitle` for a short description and `code` for an example with a file path in `info`. Matching website and project titles still connect the entries.
- Add experiments to `sections.lab.items` and shelved projects to `sections.deals.items`. Edit `cats` and `groceries` for the store scenery.

[portfolio/build.mjs](portfolio/build.mjs) assembles the Home Screen, Index and store at build time. Reload after editing the catalog or templates. The browser starts the 3D renderer only when a visitor enters the shop.

## Deployment

GitHub Actions builds the static Astro site into `dist/` and deploys it to GitHub Pages on pushes to `main`. The [workflow](.github/workflows/deploy.yml) sets `SITE_URL` to `https://rayantaj.github.io`. Pages uses GitHub Actions as its publishing source.

The bundled Three.js runtime is covered by its [MIT license](portfolio/THREE-LICENSE.txt). Product reference links are in [packaging/sources.json](portfolio/packaging/sources.json).
