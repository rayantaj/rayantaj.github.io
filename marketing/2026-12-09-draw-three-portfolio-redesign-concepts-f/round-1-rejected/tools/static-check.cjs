const fs=require("fs"),path=require("path"),vm=require("vm");
const root=process.argv[2];const out=[];
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,"concepts/content.js"),"utf8"),ctx);
const js=ctx.window.PORTFOLIO, json=JSON.parse(fs.readFileSync(path.join(root,"tools/content.json"),"utf8"));
const src=fs.readFileSync(path.join(root,"../../src/data/content.ts"),"utf8");
// every user-visible string in content.js apps/jobs should appear in live source
const strings=[];(function walk(o,k){if(typeof o==="string"){if(o.length>3&&!/^https?:/.test(o))strings.push(o)}else if(o&&typeof o==="object")for(const [kk,v] of Object.entries(o))walk(v,kk)})({apps:js.apps,jobs:js.jobs});
const missing=strings.filter(s=>!src.includes(s));
out.push(["content.js strings not found verbatim in live src/data/content.ts",missing.length,missing.slice(0,15)]);
out.push(["content.js apps/jobs == tools/content.json (board source)",JSON.stringify(js.apps)===JSON.stringify(json.apps)&&JSON.stringify(js.jobs)===JSON.stringify(json.jobs)]);
out.push(["email preserved",js.email, src.includes(js.email)]);
for(const c of ["a-signal","b-ledger","c-shelf"]){
  const h=fs.readFileSync(path.join(root,"concepts",c+".html"),"utf8");
  const refs=[...h.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1]).filter(u=>!/^(https?:|mailto:|#|\?)/.test(u));
  const tmpl=[...h.matchAll(/["'`](\.\.\/assets\/[^"'`$]*)/g)].map(m=>m[1]);
  const broken=refs.filter(r=>!fs.existsSync(path.join(root,"concepts",r.split("?")[0])));
  const fonts=[...h.matchAll(/(\d+(?:\.\d+)?)px\/|font-size:\s*(\d+(?:\.\d+)?)px|font:\s*(?:\d+\s+)?(\d+(?:\.\d+)?)px/g)].map(m=>+(m[1]||m[2]||m[3])).filter(n=>n<40);
  out.push([c,{localRefs:refs,brokenRefs:broken,assetPathsInScript:tmpl.length,absPaths:(h.match(/file:\/\/|\/Users\//g)||[]).length,
    minFontPx:Math.min(...fonts),proposalLabel:h.includes("tag-proposal"),mailto:/mailto:/.test(h)||/mailto:/.test(fs.readFileSync(path.join(root,"concepts/content.js"),"utf8")),
    setsDirRtl:/dir\s*=\s*["'`]?rtl|\.dir\s*=|"rtl"/.test(h),mediaQueries:(h.match(/@media/g)||[]).length,overflowGuard:/overflow-x:\s*clip|overflow-wrap|minmax\(0/.test(h)}]);
}
const used=new Set();for(const a of js.apps){for(const f of fs.readdirSync(path.join(root,"assets",a.id)))used.add(a.id+"/"+f)}
out.push(["asset files (bytes>0)",[...used].map(u=>u+":"+fs.statSync(path.join(root,"assets",u)).size)]);
console.log(JSON.stringify(out,null,1));
