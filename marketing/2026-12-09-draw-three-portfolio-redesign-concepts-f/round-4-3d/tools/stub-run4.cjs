// Smoke test without a browser: runs app.js against a tiny fake DOM and a fake
// WebGL renderer, presses every pin, panel button, Back and the plain-list
// toggle, and reports runtime errors, "undefined" in markup and missing files.
// Usage: node tools/stub-run4.cjs en|ar
const fs = require("fs"), path = require("path"), R = path.resolve(__dirname, "..");
const lang = process.argv[2] || "en"; const all = {}; let errors = 0;
function el(id) {
  const e = { id, dataset: {}, style: {}, children: [], _html: "", textContent: "", hidden: false, isConnected: true,
    classList: { s: new Set(), add(c) { this.s.add(c); }, remove(c) { this.s.delete(c); }, toggle(c, on) { (on ?? !this.s.has(c)) ? this.s.add(c) : this.s.delete(c); }, contains(c) { return this.s.has(c); } },
    setAttribute(k, v) { this[k] = v; }, addEventListener(t, f) { this["on" + t] = f; }, focus() { global.document.activeElement = e; },
    appendChild(c) { this.children.push(c); }, insertAdjacentHTML(p, h) { this._html = h + this._html; }, closest() { return null; },
    querySelectorAll(s) { return parse(this._html, s); }, get innerHTML() { return this._html; }, set innerHTML(h) { this._html = h; } };
  return e;
}
const btns = {};
function parse(html, sel) { // fake buttons for [data-xxx] selectors found in the markup
  const m = sel.match(/^\[data-(\w+)\]$/); if (!m) return [];
  const re = new RegExp("data-" + m[1] + '="([^"]+)"', "g"); const out = []; let r;
  while ((r = re.exec(html))) { const b = el(m[1] + r[1]); b.dataset[m[1]] = r[1]; btns[m[1] + ":" + r[1]] = b; out.push(b); } return out;
}
global.document = { documentElement: {}, title: "", activeElement: null, body: el("body"),
  querySelector: (s) => { const d = s.match(/^\[data-(\w+)="([^"]+)"\]$/); if (d) return btns[d[1] + ":" + d[2]] || el(s); return all[s] || (all[s] = el(s)); },
  querySelectorAll: () => [], createElement: () => el("new") };
global.window = global; global.location = { search: "?lang=" + lang }; global.innerWidth = 1280; global.innerHeight = 800;
global.matchMedia = () => ({ matches: true }); global.addEventListener = (t, f) => { global["on_" + t] = f; };
global.requestAnimationFrame = (f) => f(0); global.performance = { now: () => 0 }; global.setTimeout = (f) => f(); global.clearTimeout = () => {};
global.navigator = {};
require(path.join(R, "vendor/three-r186.iife.js"));
global.THREE = Object.assign({}, THREE);
if (process.env.NOGL) THREE.WebGLRenderer = function () { throw new Error("no webgl"); }; else THREE.WebGLRenderer = function () { return { getContext: () => ({}), setPixelRatio() {}, setSize() {}, render() {}, outputColorSpace: "" }; };
THREE.TextureLoader = function () { return { load: (src) => { if (!src.startsWith("data:")) { console.log("NOT INLINED", src); errors++; } return new THREE.Texture(); } }; };
for (const f of ["textures.js", "copy.js", "scene.js", "app.js"]) eval(fs.readFileSync(path.join(R, f), "utf8"));
const MAIL = "mailto:" + DESK_COPY.email;
const seen = [];
function checkHTML(tag) {
  const h = all["#panelBody"]._html; seen.push(h);
  if (/undefined|NaN|>null</.test(h)) { console.log("BAD markup in", tag); errors++; }
  for (const m of h.matchAll(/src="([^"]+)"/g)) if (!fs.existsSync(path.join(R, m[1]))) { console.log("MISSING", m[1]); errors++; }
}
if (process.env.NOGL) { const ok = document.body.classList.contains("plain") && all["#plain"]._html.includes(MAIL); console.log(lang, "no-WebGL fallback shows plain list with mailto:", ok); process.exit(ok ? 0 : 1); }
const pins = all["#pins"].children;
for (const p of pins) {
  p.onclick(); if (p.dataset.id !== "lamp") checkHTML(p.dataset.id);
  for (const k of Object.keys(btns)) { btns[k].onclick && btns[k].onclick(); checkHTML(k); }
  for (const k in btns) delete btns[k];
  all["#back"].onclick();
}
on_keydown({ key: "Escape" });
all["#plainToggle"].onclick(); const plain = all["#plain"]._html;
if (!plain.includes(MAIL)) { console.log("no mailto in plain list"); errors++; }
for (const m of plain.matchAll(/src="([^"]+)"/g)) if (!fs.existsSync(path.join(R, m[1]))) { console.log("MISSING", m[1]); errors++; }
const env = seen.some((h) => h.includes(MAIL));
console.log(lang, "dir=" + document.documentElement.dir, "pins=" + pins.length, "panel states rendered=" + seen.length, "envelope has mailto=" + env, "night=" + document.body.classList.contains("night"), "errors=" + errors);
process.exit(errors ? 1 : 0);
