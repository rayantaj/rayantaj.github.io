// Static checks for round 2. Usage: node round-2/tools/check2.cjs <round-2 dir>
const fs = require("fs"), path = require("path"), vm = require("vm");
const dir = path.resolve(process.argv[2]);
const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(dir, "copy.js"), "utf8"), ctx); const C = ctx.window.COPY;
const src = fs.readFileSync(path.join(dir, "../../../src/data/content.ts"), "utf8");
const r = {};
const facts = C.apps.flatMap((a) => [a.name, a.url, a.summary.en, a.summary.ar]).concat([C.email, C.linkedin, C.developer]);
r.factsNotInLiveSource = facts.filter((s) => !src.includes(s));
const old = ["feel finished", "Hire me", "Selected apps", "Start a project", "Built to ship", "وظّفني", "أعمال مختارة", "ابدأ مشروعًا", "What I shipped"];
const pages = ["pocket-universe.html", "vending-machine.html", "museum.html"];
const all = pages.map((p) => fs.readFileSync(path.join(dir, p), "utf8")).join("\n") + fs.readFileSync(path.join(dir, "copy.js"), "utf8");
r.oldWordingFound = old.filter((s) => all.includes(s));
r.absolutePaths = (all.match(/file:\/\/|\/Users\//g) || []).length;
r.pages = pages.map((p) => { const h = fs.readFileSync(path.join(dir, p), "utf8");
  const refs = [...h.matchAll(/(?:src|href)="([^"$]+)"/g)].map((m) => m[1]).filter((u) => !/^(https?:|mailto:|#)/.test(u));
  const tpl = [...h.matchAll(/assets\/\$\{[^}]+\}\/(icon|1|2)\.webp/g)].length;
  return { page: p, localRefs: refs, broken: refs.filter((u) => !fs.existsSync(path.join(dir, u))), assetTemplates: tpl,
    proposalLabel: h.includes("tag-proposal"), reducedMotion: /prefers-reduced-motion/.test(h), focusVisible: h.includes(":focus-visible"),
    minFontPx: Math.min(...[...h.matchAll(/font(?:-size)?:[^;]*?(\d+(?:\.\d+)?)px/g)].map((m) => +m[1]).filter((n) => n > 0 && n < 40)),
    rtl: /dir = lang === "ar" \? "rtl"/.test(h), mobileQuery: /@media \(max-width/.test(h), overflowGuard: /overflow-x:\s*clip/.test(h) }; });
r.assetFilesForEveryApp = C.apps.map((a) => [a.id, ["icon.webp", "1.webp"].every((f) => fs.statSync(path.join(dir, "assets", a.id, f)).size > 0)]);
console.log(JSON.stringify(r, null, 1));
