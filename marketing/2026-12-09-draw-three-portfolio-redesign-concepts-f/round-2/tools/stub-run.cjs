// Runs a concept page's inline script against a minimal stub DOM (no browser
// can start in the sandbox). Reports runtime errors and any "undefined"/"null"
// leaking into generated markup. Usage: node tools/stub-run.cjs <page.html> <en|ar>
const fs = require("fs"), path = require("path"), vm = require("vm");
const [file, lang] = process.argv.slice(2);
const dir = path.dirname(path.resolve(file));
const html = fs.readFileSync(file, "utf8");
const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].pop()[1];
const out = [];
function el(tag) {
  const o = { tag, style: {}, dataset: {}, attrs: {}, children: [], _html: "", textContent: "",
    classList: { toggle() { return true; }, remove() {}, add() {} },
    setAttribute(k, v) { this.attrs[k] = v; }, appendChild(c) { this.children.push(c); out.push(c._html); },
    insertAdjacentHTML(_, h) { out.push(h); }, querySelector() { return el("q"); }, focus() {}, scrollIntoView() {} };
  Object.defineProperty(o, "innerHTML", { get() { return this._html; }, set(v) { this._html = v; out.push(v); } });
  Object.defineProperty(o, "firstChild", { get() { return el("first"); } });
  return o;
}
const ids = {};
const document = { documentElement: el("html"), getElementById: (id) => (ids[id] ||= el(id)), createElement: el, querySelectorAll: () => [], querySelector: () => el("q") };
const window = {};
const ctx = { window, document, location: { search: lang === "ar" ? "?lang=ar" : "" }, URLSearchParams, encodeURIComponent, matchMedia: () => ({ matches: false }), setTimeout: (f) => f(), console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(dir, "copy.js"), "utf8"), ctx);
vm.runInContext(script, ctx);
const text = out.join("\n") + Object.values(ids).map((e) => e.textContent).join("\n");
const bad = (text.match(/.{0,40}\b(undefined|null|NaN)\b.{0,20}/g) || []);
const srcs = [...text.matchAll(/src="([^"]+)"/g)].map((m) => m[1]);
const missing = srcs.filter((s) => !fs.existsSync(path.join(dir, s)));
console.log(JSON.stringify({ page: path.basename(file), lang, dir: document.documentElement.dir, htmlLang: document.documentElement.lang, leaks: bad, imageRefs: srcs.length, missingImages: missing, mailto: /mailto:rayantaj2016@gmail\.com/.test(text) }));
