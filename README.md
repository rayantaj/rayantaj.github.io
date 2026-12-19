# Rayan Taj — portfolio

[rayantaj.github.io](https://rayantaj.github.io/) opens on a Home Screen with two ways to explore Rayan's work.

- [Portfolio](https://rayantaj.github.io/#portfolio) includes apps, websites, open source, experience, and About.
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

- Edit `cashier` for the name, job title, city, introduction and email. Write an exact project or employer name in square brackets in the introduction to make it clickable. Enter social handles without @ in `social`.
- Edit `apps` for six fridge slots and `experience` for three cans. Keep the app IDs stable. Use an Apple App Store URL for `store`, or `null` for a private project. Store images in `portfolio/media`.
- Edit `sections.web` and `sections.source` for websites and repositories. Matching titles connect the entries. Open source entries can include a short `code` example with a file path in `info`.
- The magazine, experiments and discount shelf include sample content. Keep the `demo` flag on sample items. Edit `cats` and `groceries` for the store scenery.

[portfolio/build.mjs](portfolio/build.mjs) assembles the Home Screen, Index and store at build time. Reload after editing the catalog or templates. The browser starts the 3D renderer only when a visitor enters the shop.

## Deployment

GitHub Actions builds the static Astro site into `dist/` and deploys it to GitHub Pages on pushes to `main`. The [workflow](.github/workflows/deploy.yml) sets `SITE_URL` to `https://rayantaj.github.io`. Pages uses GitHub Actions as its publishing source.

The bundled Three.js runtime is covered by its [MIT license](portfolio/THREE-LICENSE.txt). Product reference links are in [packaging/sources.json](portfolio/packaging/sources.json).
