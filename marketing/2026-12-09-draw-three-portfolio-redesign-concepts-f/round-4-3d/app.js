// Rayan's desk: browser behaviour. Calm by default: the scene renders only when
// something changes (no idle animation, no scroll hijacking). Every 3D object
// has a real <button> pin, a Back button and Esc close panels, and the plain
// list works without WebGL or motion.
(function () {
  var C = window.DESK_COPY, q = new URLSearchParams(location.search);
  var lang = q.get("lang") === "ar" ? "ar" : "en", U = C.ui[lang], ar = lang === "ar";
  document.documentElement.lang = lang; document.documentElement.dir = ar ? "rtl" : "ltr";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var mailto = "mailto:" + C.email + "?subject=" + encodeURIComponent(C.mailSubject[lang]);

  document.querySelectorAll("[data-t]").forEach(function (el) { el.textContent = U[el.dataset.t]; });
  document.title = U.title + " · " + (ar ? "مقترح ثلاثي الأبعاد" : "3D proposal");
  $("#skip").textContent = U.plain; $("#skip").onclick = function (e) { e.preventDefault(); if (gl) setPlain(true); };
  $("#write").textContent = "✉ " + U.spots.envelope;
  $("#plainToggle").textContent = U.plain;
  $("#back").textContent = (ar ? "→ " : "← ") + U.back;
  var lt = $("#langToggle"); lt.textContent = U.lang; lt.href = "?lang=" + (ar ? "en" : "ar"); lt.lang = ar ? "en" : "ar";

  // ---------- Plain list (always built; shown on request or if WebGL fails)
  function plainHTML() {
    var h = '<h2>' + esc(U.listApps) + '</h2>';
    C.apps.forEach(function (a) {
      h += '<article><img src="assets/' + a.id + '/icon.webp" alt=""><div><h3 lang="' + (a.id === "planner" ? "ar" : "en") + '">' + esc(a.name) + '</h3><p class="meta">' + a.year + ' · ' + esc(a.tags.join(" · ")) + '</p><p>' + esc(a.summary[lang]) + '</p><a href="' + a.url + '" target="_blank" rel="noopener">' + esc(U.open) + '</a></div></article>';
    });
    h += '<h2>' + esc(U.listJobs) + '</h2>';
    C.jobs.forEach(function (j) { h += '<p><b>' + esc(j.org[lang]) + '</b> · ' + esc(j.role[lang]) + (j.when ? ' · ' + esc(j.when[lang]) : '') + (j.what ? '<br>' + esc(j.what[lang]) : '') + '</p>'; });
    h += '<h2>' + esc(U.listMail) + '</h2><p class="addr">' + esc(C.email) + '</p><p><a class="btn primary" href="' + mailto + '">' + esc(U.mailOpen) + '</a> <a class="btn" href="' + C.linkedin + '" target="_blank" rel="noopener">LinkedIn</a></p>';
    return h;
  }
  $("#plain").innerHTML = plainHTML();
  function setPlain(on, msg) {
    document.body.classList.toggle("plain", on); $("#plainToggle").setAttribute("aria-pressed", on);
    $("#plainToggle").textContent = on ? U.desk : U.plain;
    if (msg) $("#plain").insertAdjacentHTML("afterbegin", '<p class="badge">' + esc(msg) + '</p>');
    if (on) { closePanel(true); $("#plain").focus(); } else requestRender();
  }
  $("#plainToggle").onclick = function () { if (!gl) return; setPlain(!document.body.classList.contains("plain")); };

  // ---------- Three.js
  var T = window.THREE, gl = null, renderer;
  try { renderer = new T.WebGLRenderer({ canvas: $("#stage"), antialias: true }); gl = renderer.getContext(); } catch (e) { gl = null; }
  if (!gl) { setPlain(true, U.noGL); $("#plainToggle").hidden = true; return; }
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  var loader = new T.TextureLoader(), texCache = {};
  function texture(path) {
    if (texCache[path]) return texCache[path];
    var t = loader.load((window.DESK_TEX && window.DESK_TEX[path]) || path, requestRender);
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return (texCache[path] = t);
  }
  var desk = window.buildDesk(T, { lang: lang, texture: texture });
  var scene = desk.scene, cam = new T.PerspectiveCamera(34, 1, 0.1, 200);
  var view = { pos: new T.Vector3(), tgt: new T.Vector3(), ox: 0, oy: 0 }, state = "overview", lampOn = false, bookT = 0, appIdx = 0, pageIdx = 0;

  function goal(id) {
    var W = innerWidth, H = innerHeight, v = window.deskView(T, desk.presets[id] || desk.presets.overview, W / H);
    var ox = 0, oy = 0;
    if (id !== "overview") { if (W > 760) ox = (ar ? -1 : 1) * Math.min(440, W * 0.44) / 2; else oy = H * 0.31; }
    return { pos: v.pos, tgt: v.tgt, ox: ox, oy: oy };
  }
  function applyView() {
    var W = innerWidth, H = innerHeight;
    cam.aspect = W / H; cam.position.copy(view.pos); cam.lookAt(view.tgt);
    if (view.ox || view.oy) cam.setViewOffset(W, H, view.ox, view.oy, W, H); else cam.clearViewOffset();
    cam.updateProjectionMatrix();
  }
  var pending = false, anim = null;
  function requestRender() { if (!pending) { pending = true; requestAnimationFrame(frame); } }
  function frame(now) {
    pending = false;
    if (anim) { var k = Math.min(1, (now - anim.t0) / anim.dur); anim.step(k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2); if (k < 1) requestRender(); else anim = null; }
    applyView(); renderer.render(scene, cam); placePins();
  }
  function animate(dur, step) { if (reduce) { step(1); requestRender(); return; } anim = { t0: performance.now(), dur: dur, step: step }; requestRender(); }
  function flyTo(id, extra) {
    var g = goal(id), p0 = view.pos.clone(), t0 = view.tgt.clone(), ox = view.ox, oy = view.oy;
    animate(extra ? 1100 : 900, function (k) { view.pos.lerpVectors(p0, g.pos, k); view.tgt.lerpVectors(t0, g.tgt, k); view.ox = ox + (g.ox - ox) * k; view.oy = oy + (g.oy - oy) * k; if (extra) extra(k); });
  }
  function resize() { renderer.setSize(innerWidth, innerHeight, false); var g = goal(state); view.pos.copy(g.pos); view.tgt.copy(g.tgt); view.ox = g.ox; view.oy = g.oy; requestRender(); }
  addEventListener("resize", resize);

  // ---------- Pins (buttons over objects)
  var pinIds = ["phone", "book", "envelope", "badges", "lamp"], pins = {};
  pinIds.forEach(function (id) {
    var b = document.createElement("button"); b.type = "button"; b.className = "pin"; b.dataset.id = id; b.textContent = U.spots[id];
    b.onclick = function () { activate(id, b); }; $("#pins").appendChild(b); pins[id] = b;
    var d = document.createElement("button"); d.type = "button"; d.dataset.id = id; d.textContent = U.names[id];
    d.onclick = function () { activate(id, d); }; $("#dock").appendChild(d);
  });
  var tmpBox = new T.Box3(), tmpV = new T.Vector3();
  function placePins() {
    if (state !== "overview") return;
    pinIds.forEach(function (id) {
      tmpBox.setFromObject(desk.hot[id]); tmpBox.getCenter(tmpV); if (id !== "lamp") tmpV.y = tmpBox.max.y; tmpV.project(cam);
      pins[id].style.left = ((tmpV.x * 0.5 + 0.5) * innerWidth) + "px"; pins[id].style.top = ((1 - (tmpV.y * 0.5 + 0.5)) * innerHeight) + "px";
    });
  }

  // ---------- Picking on the canvas
  var ray = new T.Raycaster(), ptr = new T.Vector2(), downAt = null;
  function pick(e) {
    ptr.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ptr, cam);
    var hits = ray.intersectObjects(scene.children, true);
    for (var i = 0; i < hits.length; i++) { var o = hits[i].object; while (o) { if (o.userData.id) return o.userData.id; o = o.parent; } }
    return null;
  }
  var cv = $("#stage");
  cv.addEventListener("pointerdown", function (e) { downAt = [e.clientX, e.clientY]; });
  cv.addEventListener("pointerup", function (e) { if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 8) return; var id = pick(e); if (id) activate(id); });
  cv.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") cv.style.cursor = pick(e) ? "pointer" : "default"; });

  // ---------- Panels
  var opener = null;
  function toast(msg) { var t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove("on"); }, 2600); }
  function activate(id, from) {
    if (id === "lamp") { lampOn = !lampOn; desk.setLamp(lampOn); document.body.classList.toggle("night", lampOn); toast(lampOn ? U.lampOn : U.lampOff); requestRender(); return; }
    if (id === "duck") { var d = desk.parts.duck, y0 = d.position.y; toast(U.duck); animate(500, function (k) { d.position.y = y0 + Math.sin(k * Math.PI) * 0.5; }); return; }
    opener = from || document.activeElement; state = id; document.body.classList.add("focused");
    $("#panelTitle").textContent = U.names[id]; renderPanel();
    flyTo(id, id === "book" ? function (k) { bookT = k; desk.setBook(k); } : null);
    $("#back").focus();
  }
  function closePanel(silent) {
    if (!renderer || !gl || state === "overview") return;
    var b0 = bookT, closeBook = b0 > 0 ? function (k) { bookT = b0 * (1 - k); desk.setBook(bookT); } : null;
    if (state === "phone") desk.setScreen(null);
    state = "overview"; document.body.classList.remove("focused");
    if (silent && closeBook) closeBook(1);
    if (!silent) { flyTo("overview", closeBook); setTimeout(function () { (opener && opener.isConnected && opener.offsetParent !== null ? opener : (innerWidth > 760 ? pins.phone : $("#dock").firstChild)).focus(); }, 0); } else resize();
  }
  $("#back").onclick = function () { closePanel(); };
  addEventListener("keydown", function (e) {
    if (e.key === "Escape") closePanel();
    if (state === "phone" && (e.key === "ArrowRight" || e.key === "ArrowLeft") && e.target.closest && e.target.closest("#panel")) { showApp(appIdx + ((e.key === "ArrowRight") !== ar ? 1 : -1)); }
  });
  $("#write").onclick = function () { setPlain(false); activate("envelope", $("#write")); };

  function showApp(i) { appIdx = (i + C.apps.length) % C.apps.length; desk.setScreen("assets/" + C.apps[appIdx].id + "/1.webp"); renderPanel(); requestRender(); }
  function showPage(i) { pageIdx = (i + C.apps.length) % C.apps.length; renderPanel(); }
  function renderPanel() {
    var b = $("#panelBody"), h = "";
    if (state === "phone") {
      var a = C.apps[appIdx];
      h += '<h3 class="sr">' + esc(U.phoneTitle) + '</h3><div class="icons" role="group" aria-label="' + esc(U.phoneTitle) + '">';
      C.apps.forEach(function (x, i) { h += '<button type="button" data-app="' + i + '" aria-current="' + (i === appIdx) + '" aria-label="' + esc(x.name) + '"><img src="assets/' + x.id + '/icon.webp" alt=""></button>'; });
      h += '</div><img class="shot" src="assets/' + a.id + '/1.webp" alt="' + esc(a.name) + ' screenshot"><p class="app-name">' + esc(a.name) + '</p><p class="meta">' + a.year + '</p><p>' + esc(a.summary[lang]) + '</p><ul class="tags">' + a.tags.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + '</ul>';
      h += '<a class="btn primary" href="' + a.url + '" target="_blank" rel="noopener">' + esc(U.open) + '</a><div class="row"><button class="btn" type="button" data-step="-1">' + esc(U.prevApp) + '</button><button class="btn" type="button" data-step="1">' + esc(U.nextApp) + '</button></div>';
      h += '<p><a href="' + C.developer + '" target="_blank" rel="noopener">' + esc(U.allApps) + '</a></p>';
    } else if (state === "book") {
      var p = C.apps[pageIdx];
      h += '<div class="page"><p class="meta">' + esc(U.chapter) + ' ' + (pageIdx + 1) + ' ' + esc(U.of) + ' ' + C.apps.length + ' · ' + p.year + '</p><h3>' + esc(p.name) + '</h3><dl><dt>' + esc(U.itch) + '</dt><dd>' + esc(p.itch[lang]) + '</dd><dt>' + esc(U.shipped) + '</dt><dd>' + esc(p.summary[lang]) + '</dd>';
      if (p.more) h += '<dt>' + esc(U.inside) + '</dt><dd><ul>' + p.more[lang].map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + '</ul></dd>';
      h += '<dt>' + esc(U.with) + '</dt><dd>' + esc(p.tags.join(" · ")) + '</dd></dl></div><p><a href="' + p.url + '" target="_blank" rel="noopener">' + esc(U.open) + '</a></p>';
      h += '<div class="row"><button class="btn" type="button" data-page="-1">' + esc(U.prevPage) + '</button><button class="btn" type="button" data-page="1">' + esc(U.nextPage) + '</button></div>';
    } else if (state === "envelope") {
      h += '<p style="font-size:20px;font-weight:800;margin:0">' + esc(U.mailTitle) + '</p><p>' + esc(U.mailBody) + '</p><p class="addr">' + esc(C.email) + '</p>';
      h += '<p class="row" style="justify-content:flex-start;flex-wrap:wrap"><a class="btn primary" href="' + mailto + '">' + esc(U.mailOpen) + '</a><button class="btn" type="button" id="copy">' + esc(U.mailCopy) + '</button><a class="btn" href="' + C.linkedin + '" target="_blank" rel="noopener">LinkedIn</a></p><p class="meta">' + esc(U.mailNote) + '</p>';
    } else if (state === "badges") {
      h += '<p>' + esc(U.jobsBody) + '</p>';
      C.jobs.forEach(function (j) { h += '<div class="badge" style="border-inline-start-color:' + j.color + '"><b>' + esc(j.org[lang]) + '</b>' + esc(j.role[lang]) + (j.when ? ' · ' + esc(j.when[lang]) : '') + (j.what ? '<br><span class="meta">' + esc(j.what[lang]) + '</span>' : '') + '</div>'; });
    }
    b.innerHTML = h; b.scrollTop = 0;
    b.querySelectorAll("[data-app]").forEach(function (x) { x.onclick = function () { showApp(+x.dataset.app); $('[data-app="' + appIdx + '"]').focus(); }; });
    b.querySelectorAll("[data-step]").forEach(function (x) { x.onclick = function () { showApp(appIdx + +x.dataset.step); $('[data-step="' + x.dataset.step + '"]').focus(); }; });
    b.querySelectorAll("[data-page]").forEach(function (x) { x.onclick = function () { showPage(pageIdx + +x.dataset.page); $('[data-page="' + x.dataset.page + '"]').focus(); }; });
    var cp = $("#copy"); if (cp) cp.onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(C.email) : Promise.reject()).then(function () { cp.textContent = U.mailCopied; }, function () {}); };
  }

  resize();
  if (q.get("view") && desk.presets[q.get("view")]) activate(q.get("view"));
})();
