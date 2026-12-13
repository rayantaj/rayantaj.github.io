// Offline preview renderer for the 3D desk. There is no GPU/browser in the
// delivery sandbox, so this rasterises the SAME three.js scene graph built by
// scene.js (same meshes, transforms, camera maths, colours, textures, lights)
// with a CPU z-buffer: Lambert diffuse + hemisphere/directional/point lights,
// no specular, no real shadows (the scene uses blob shadows anyway).
// It is a faithful-but-simpler stand-in for WebGL, not a browser screenshot.
//
// Usage: node tools/softrender.cjs <jobs.json> <outdir>
//   jobs.json: [{name, lang, w, h, ss, view, offset:[ox,oy], book, lamp, screen}]
//   view: preset id or {pos:[x,y,z], target:[x,y,z]}
// Writes <name>.png and <name>.json (hotspot screen positions for overlays).
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
global.window = global;
require(path.join(ROOT, "vendor/three-r186.iife.js"));
const T = window.THREE;
eval(fs.readFileSync(path.join(ROOT, "copy.js"), "utf8"));
require(path.join(ROOT, "scene.js"));

const imgCache = {};
function loadImg(src) {
  if (imgCache[src]) return imgCache[src];
  const file = path.join(ROOT, src);
  const [w, h] = execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=width,height", "-of", "csv=p=0", file]).toString().trim().split(",").map(Number);
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-f", "rawvideo", "-pix_fmt", "rgba", "-"], { maxBuffer: 1 << 28 });
  const lin = new Float32Array(w * h * 4);
  for (let i = 0; i < w * h * 4; i += 4) { for (let k = 0; k < 3; k++) { const c = raw[i + k] / 255; lin[i + k] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); } lin[i + 3] = raw[i + 3] / 255; }
  return (imgCache[src] = { w, h, px: lin });
}
const texStub = (src) => ({ isTexture: true, userData: { src } });
function sample(img, u, v) {
  u = u - Math.floor(u); v = v - Math.floor(v);
  const x = Math.min(img.w - 1, Math.max(0, u * img.w | 0)), y = Math.min(img.h - 1, Math.max(0, (1 - v) * img.h | 0));
  const i = (y * img.w + x) * 4; return [img.px[i], img.px[i + 1], img.px[i + 2], img.px[i + 3]];
}

function render(job) {
  const W = job.w * job.ss, H = job.h * job.ss;
  const desk = window.buildDesk(T, { lang: job.lang, texture: texStub });
  const { scene } = desk;
  desk.setBook(job.book || 0); desk.setLamp(!!job.lamp);
  if (job.screen) desk.setScreen(job.screen);
  if (job.duckHop) desk.parts.duck.position.y = job.duckHop;
  scene.updateMatrixWorld(true);
  const cam = new T.PerspectiveCamera(34, job.w / job.h, 0.1, 200);
  let pos, tgt;
  if (typeof job.view === "string") {
    const p = desk.presets[job.view];
    const v = window.deskView(T, p, job.w / job.h); pos = v.pos; tgt = v.tgt;
  } else { pos = new T.Vector3(...job.view.pos); tgt = new T.Vector3(...job.view.target); }
  cam.position.copy(pos); cam.lookAt(tgt);
  if (job.offset) cam.setViewOffset(job.w, job.h, job.offset[0], job.offset[1], job.w, job.h);
  cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
  const VP = new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);

  // lights
  const L = { hemi: [], dir: [], point: [] };
  scene.traverse((o) => {
    if (o.isHemisphereLight) L.hemi.push({ sky: o.color, ground: o.groundColor, i: o.intensity });
    else if (o.isDirectionalLight) L.dir.push({ c: o.color, i: o.intensity, d: o.position.clone().sub(o.target.position).normalize() });
    else if (o.isPointLight && o.intensity > 0) L.point.push({ c: o.color, i: o.intensity, p: o.position.clone(), dist: o.distance, decay: o.decay });
  });
  const bg = scene.background;
  const col = new Float32Array(W * H * 3), depth = new Float32Array(W * H).fill(Infinity);
  for (let i = 0; i < W * H; i++) { col[i * 3] = bg.r; col[i * 3 + 1] = bg.g; col[i * 3 + 2] = bg.b; }

  function shade(m, n, wp, uv) {
    let r = m.color.r, g = m.color.g, b = m.color.b, a = m.opacity;
    if (m.map && m.map.userData) { const t = sample(loadImg(m.map.userData.src), uv[0], uv[1]); r *= t[0]; g *= t[1]; b *= t[2]; a *= t[3]; }
    let lr = 0, lg = 0, lb = 0;
    for (const h of L.hemi) { const k = 0.5 * n.y + 0.5; lr += (h.ground.r + (h.sky.r - h.ground.r) * k) * h.i; lg += (h.ground.g + (h.sky.g - h.ground.g) * k) * h.i; lb += (h.ground.b + (h.sky.b - h.ground.b) * k) * h.i; }
    for (const d of L.dir) { const nl = Math.max(0, n.x * d.d.x + n.y * d.d.y + n.z * d.d.z) * d.i; lr += d.c.r * nl; lg += d.c.g * nl; lb += d.c.b * nl; }
    for (const p of L.point) {
      const dx = p.p.x - wp.x, dy = p.p.y - wp.y, dz = p.p.z - wp.z, dl = Math.hypot(dx, dy, dz) || 1e-4;
      const nl = Math.max(0, (n.x * dx + n.y * dy + n.z * dz) / dl);
      let att = 1 / Math.max(Math.pow(dl, p.decay), 0.01); if (p.dist > 0) att *= Math.pow(Math.max(0, Math.min(1, 1 - Math.pow(dl / p.dist, 4))), 2);
      const k = nl * att * p.i; lr += p.c.r * k; lg += p.c.g * k; lb += p.c.b * k;
    }
    const inv = 1 / Math.PI;
    let er = 0, eg = 0, eb = 0;
    if (m.emissive && m.emissiveIntensity) { er = m.emissive.r * m.emissiveIntensity; eg = m.emissive.g * m.emissiveIntensity; eb = m.emissive.b * m.emissiveIntensity; }
    return [r * lr * inv + er, g * lg * inv + eg, b * lb * inv + eb, a];
  }

  const meshes = []; scene.traverse((o) => { if (o.isMesh && o.visible) meshes.push(o); });
  const opaque = meshes.filter((o) => !(Array.isArray(o.material) ? o.material[0] : o.material).transparent);
  const trans = meshes.filter((o) => !opaque.includes(o)).sort((a, b) => b.getWorldPosition(new T.Vector3()).distanceTo(pos) - a.getWorldPosition(new T.Vector3()).distanceTo(pos));
  const v4 = new T.Vector4(), nm = new T.Matrix3();
  for (const pass of [opaque, trans]) for (const o of pass) {
    const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, UV = g.attributes.uv, idx = g.index;
    nm.getNormalMatrix(o.matrixWorld);
    const n = P.count, sx = new Float32Array(n), sy = new Float32Array(n), sz = new Float32Array(n), sw = new Float32Array(n), wpos = [], wn = [];
    for (let i = 0; i < n; i++) {
      const wv = new T.Vector3(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(o.matrixWorld); wpos.push(wv);
      wn.push(N ? new T.Vector3(N.getX(i), N.getY(i), N.getZ(i)).applyMatrix3(nm).normalize() : new T.Vector3(0, 1, 0));
      v4.set(wv.x, wv.y, wv.z, 1).applyMatrix4(VP);
      sw[i] = v4.w; sx[i] = (v4.x / v4.w * 0.5 + 0.5) * W; sy[i] = (1 - (v4.y / v4.w * 0.5 + 0.5)) * H; sz[i] = v4.z / v4.w;
    }
    const groups = g.groups.length ? g.groups : [{ start: 0, count: idx ? idx.count : n, materialIndex: 0 }];
    for (const gr of groups) {
      const m = Array.isArray(o.material) ? o.material[gr.materialIndex] : o.material;
      for (let t = gr.start; t < gr.start + gr.count; t += 3) {
        const a = idx ? idx.getX(t) : t, b = idx ? idx.getX(t + 1) : t + 1, c = idx ? idx.getX(t + 2) : t + 2;
        if (sw[a] < 0.05 || sw[b] < 0.05 || sw[c] < 0.05) continue;
        const area = (sx[b] - sx[a]) * (sy[c] - sy[a]) - (sx[c] - sx[a]) * (sy[b] - sy[a]);
        if (Math.abs(area) < 1e-9) continue;
        // face normal toward camera (double-sided, handles mirrored groups)
        const fn = new T.Vector3().subVectors(wpos[b], wpos[a]).cross(new T.Vector3().subVectors(wpos[c], wpos[a])).normalize();
        const toCam = new T.Vector3().subVectors(pos, wpos[a]);
        const flip = (wn[a].dot(toCam) < 0 && fn.dot(toCam) < 0) ? -1 : 1;
        const x0 = Math.max(0, Math.floor(Math.min(sx[a], sx[b], sx[c]))), x1 = Math.min(W - 1, Math.ceil(Math.max(sx[a], sx[b], sx[c])));
        const y0 = Math.max(0, Math.floor(Math.min(sy[a], sy[b], sy[c]))), y1 = Math.min(H - 1, Math.ceil(Math.max(sy[a], sy[b], sy[c])));
        // Flat-ish shading per triangle when untextured (toy look, fast); per-pixel UV when textured.
        const iw = [1 / sw[a], 1 / sw[b], 1 / sw[c]];
        const avgN = new T.Vector3().add(wn[a]).add(wn[b]).add(wn[c]).normalize().multiplyScalar(flip);
        const cen = new T.Vector3().add(wpos[a]).add(wpos[b]).add(wpos[c]).multiplyScalar(1 / 3);
        const flat = m.map ? null : shade(m, avgN, cen, [0, 0]);
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          let w0 = ((sx[b] - px) * (sy[c] - py) - (sx[c] - px) * (sy[b] - py)) / area;
          let w1 = ((sx[c] - px) * (sy[a] - py) - (sx[a] - px) * (sy[c] - py)) / area;
          let w2 = 1 - w0 - w1;
          if (w0 < 0 || w1 < 0 || w2 < 0) continue;
          const z = w0 * sz[a] + w1 * sz[b] + w2 * sz[c], k = y * W + x;
          if (z >= depth[k] || z < -1) continue;
          let s = flat;
          if (!s) {
            const q0 = w0 * iw[0], q1 = w1 * iw[1], q2 = w2 * iw[2], qs = q0 + q1 + q2;
            const u = (q0 * UV.getX(a) + q1 * UV.getX(b) + q2 * UV.getX(c)) / qs, v = (q0 * UV.getY(a) + q1 * UV.getY(b) + q2 * UV.getY(c)) / qs;
            s = shade(m, avgN, cen, [u, v]);
          }
          const al = s[3];
          if (al < 0.02) continue;
          if (pass === opaque && al > 0.5) depth[k] = z;
          const ka = k * 3, aa = m.transparent ? al : 1;
          col[ka] = col[ka] * (1 - aa) + s[0] * aa; col[ka + 1] = col[ka + 1] * (1 - aa) + s[1] * aa; col[ka + 2] = col[ka + 2] * (1 - aa) + s[2] * aa;
        }
      }
    }
  }
  const out = Buffer.alloc(W * H * 3);
  for (let i = 0; i < W * H * 3; i++) { const c = Math.max(0, Math.min(1, col[i])); out[i] = Math.round(255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)); }
  // hotspot positions (centre of each clickable object's bounding box)
  const spots = {};
  for (const id of desk.ids) { const o = desk.hot[id]; if (!o) continue; const bb = new T.Box3().setFromObject(o); const c = bb.getCenter(new T.Vector3()); if (id !== "lamp") c.y = bb.max.y; c.project(cam); spots[id] = [(c.x * 0.5 + 0.5) * job.w, (1 - (c.y * 0.5 + 0.5)) * job.h]; }
  return { out, W, H, spots };
}

const [jobsFile, outDir] = process.argv.slice(2);
const jobs = JSON.parse(fs.readFileSync(jobsFile, "utf8"));
fs.mkdirSync(outDir, { recursive: true });
for (const job of jobs) {
  const t0 = Date.now();
  const { out, W, H, spots } = render(job);
  const png = path.join(outDir, job.name + ".png");
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${W}x${H}`, "-i", "-", "-vf", `scale=${job.w}:${job.h}:flags=area`, png], { input: out, maxBuffer: 1 << 28 });
  fs.writeFileSync(path.join(outDir, job.name + ".json"), JSON.stringify({ job, spots }, null, 1));
  console.log(job.name, `${job.w}x${job.h}`, (Date.now() - t0) + "ms");
}
