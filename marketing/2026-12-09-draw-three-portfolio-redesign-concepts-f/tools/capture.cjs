// Captures every concept page at real viewports and runs layout checks.
// Usage: NODE_PATH=<dir with playwright-core> node tools/capture.cjs <folder>
const { chromium } = require("playwright-core");
const path = require("path");
const fs = require("fs");

const root = path.resolve(process.argv[2]);
const exe = process.env.CHROME_EXE;
const concepts = ["a-signal", "b-ledger", "c-shelf"];
const views = [
  { id: "desktop-en", w: 1440, h: 900, lang: "en" },
  { id: "mobile-en", w: 390, h: 844, lang: "en", mobile: true },
  { id: "desktop-ar", w: 1440, h: 900, lang: "ar" },
  { id: "mobile-ar", w: 390, h: 844, lang: "ar", mobile: true },
];

(async () => {
  const browser = await chromium.launch({ executablePath: exe, args: ["--allow-file-access-from-files"] });
  const report = [];
  for (const c of concepts) {
    for (const v of views) {
      const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: v.mobile ? 2 : 1, isMobile: !!v.mobile, hasTouch: !!v.mobile });
      const page = await ctx.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      page.on("requestfailed", (r) => errors.push("failed: " + r.url()));
      await page.goto("file://" + path.join(root, "concepts", c + ".html") + "?lang=" + v.lang);
      await page.waitForLoadState("load");
      await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => null))));
      const r = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const out = { dir: document.documentElement.dir, pageOverflowX: document.documentElement.scrollWidth - vw };
        out.brokenImages = [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute("src"));
        const scrollers = (el) => { for (let p = el.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p).overflowX; if (s === "auto" || s === "scroll") return true; } return false; };
        out.offscreen = [];
        out.tinyText = [];
        out.clipped = [];
        for (const el of document.querySelectorAll("body *")) {
          const rect = el.getBoundingClientRect();
          if (!rect.width) continue;
          if ((rect.right > vw + 1 || rect.left < -1) && !scrollers(el)) out.offscreen.push(el.tagName + "." + el.className + " " + Math.round(rect.left) + "→" + Math.round(rect.right));
          const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
          if (hasText) {
            const fs = parseFloat(getComputedStyle(el).fontSize);
            if (fs < 12) out.tinyText.push(el.tagName + " " + fs + "px");
            if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== "visible" && el.clientWidth) out.clipped.push(el.tagName + "." + el.className);
          }
        }
        out.offscreen = out.offscreen.slice(0, 8);
        out.height = document.documentElement.scrollHeight;
        out.mailto = !!document.querySelector('a[href^="mailto:rayantaj2016@gmail.com"]');
        out.proposalLabel = !!document.querySelector(".tag-proposal");
        return out;
      });
      r.errors = errors;
      const file = path.join(root, "previews", `${c}--${v.id}.png`);
      await page.screenshot({ path: file, fullPage: true });
      report.push({ concept: c, view: v.id, file: path.relative(root, file), ...r });
      await ctx.close();
    }
  }
  // Boards (HTML composed of the captures) → board previews
  for (const c of concepts) {
    const f = path.join(root, "boards", c + ".html");
    if (!fs.existsSync(f)) continue;
    const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
    const page = await ctx.newPage();
    await page.goto("file://" + f);
    await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => null))));
    const broken = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.getAttribute("src")));
    await page.screenshot({ path: path.join(root, "previews", `board-${c}.png`), fullPage: true });
    report.push({ board: c, brokenImages: broken });
    await ctx.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(root, "previews", "checks.json"), JSON.stringify(report, null, 2));
  for (const r of report) console.log(JSON.stringify(r));
})();
