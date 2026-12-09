// Rayan's desk: the 3D scene graph (three.js). Shared by the browser prototype
// (index.html + app.js) and the offline preview renderer (tools/softrender.cjs),
// so the previews come from the same geometry, positions, colours and textures.
// Units are roughly decimetres. Desk top is y = 0; +z points at the viewer.
(function (root) {
  function buildDesk(THREE, opts) {
    var lang = opts.lang || "en", ar = lang === "ar", M = ar ? -1 : 1;
    var tex = opts.texture; // tex(path) -> THREE.Texture (browser) or a stub (node)
    var scene = new THREE.Scene();
    var hot = {}; // clickable roots by id
    var DAY = new THREE.Color("#f6ead6"), NIGHT = new THREE.Color("#1c2136");
    scene.background = DAY.clone();

    function mat(color, o) {
      o = o || {};
      var m = new THREE.MeshStandardMaterial({ color: color, roughness: o.rough == null ? 0.82 : o.rough, metalness: 0, transparent: !!o.opacity, opacity: o.opacity || 1 });
      if (o.map) { m.map = tex(o.map); m.color = new THREE.Color("#ffffff"); }
      if (o.side) m.side = o.side;
      if (o.opacity) m.depthWrite = false;
      return m;
    }
    function mesh(geo, m, x, y, z) { var o = new THREE.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); return o; }
    function box(w, h, d, m, x, y, z) { return mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z); }
    // Box whose single face carries a texture: face index 2 = top (+y), 4 = front (+z).
    function labelBox(w, h, d, base, face, path, x, y, z) {
      var mats = []; for (var i = 0; i < 6; i++) mats.push(base);
      mats[face] = mat("#ffffff", { map: path });
      return mesh(new THREE.BoxGeometry(w, h, d), mats, x, y, z);
    }
    function shadow(w, d, x, z, parent) { // soft toy contact shadow
      var s = mesh(new THREE.CircleGeometry(0.5, 28), mat("#3b2a1a", { opacity: 0.22 }), x, 0.012, z);
      s.rotation.x = -Math.PI / 2; s.scale.set(w, d, 1); s.userData.shadow = true; (parent || scene).add(s); return s;
    }
    function place(id, obj, x, z, ry) { obj.position.x = x * M; obj.position.z = z; obj.rotation.y = (ry || 0) * M; obj.userData.id = id; scene.add(obj); if (id) hot[id] = obj; return obj; }

    // --- Room: back wall and the wall note (honesty label, inside the scene too)
    var wall = mesh(new THREE.PlaneGeometry(60, 40, 30, 20), mat("#efd9b8"), 0, 8, -3.6); scene.add(wall);
    var note = labelBox(4.6, 0.9, 0.02, mat("#fffdf7"), 4, "assets/labels/wall-" + lang + ".png", 0, 2.3, -3.55);
    note.rotation.z = 0.015 * M; scene.add(note);
    scene.add(mesh(new THREE.SphereGeometry(0.09, 12, 8), mat("#d23c35", { rough: 0.4 }), 0, 2.68, -3.5));

    // --- Desk
    var wood = mat("#d39a62"), woodDark = mat("#b97f4a");
    scene.add(box(10.6, 0.5, 6.4, wood, 0, -0.25, 0));
    scene.add(box(10.6, 0.08, 0.08, woodDark, 0, -0.04, 3.2));
    [[-4.8, 2.7], [4.8, 2.7], [-4.8, -2.7], [4.8, -2.7]].forEach(function (p) { scene.add(box(0.5, 6, 0.5, woodDark, p[0], -3.5, p[1])); });
    var deskMat = box(7.0, 0.04, 3.9, mat("#3f6f5a"), -0.2 * M, 0.02, 0.55); scene.add(deskMat);

    // --- Phone on a wooden stand (apps)
    var phone = new THREE.Group();
    var stand = new THREE.Group();
    stand.add(box(1.9, 0.22, 1.3, woodDark, 0, 0.11, 0));
    var back = box(1.7, 1.5, 0.18, woodDark, 0, 0.8, -0.38); back.rotation.x = -0.35; stand.add(back);
    phone.add(stand);
    var body = new THREE.Group(); body.position.set(0, 1.55, -0.12); body.rotation.x = -0.35;
    var shape = new THREE.Shape(), w = 1.42, h = 2.86, r = 0.24;
    shape.moveTo(-w / 2 + r, -h / 2); shape.lineTo(w / 2 - r, -h / 2); shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    shape.lineTo(w / 2, h / 2 - r); shape.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); shape.lineTo(-w / 2 + r, h / 2);
    shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); shape.lineTo(-w / 2, -h / 2 + r); shape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    var shell = mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 6 }), mat("#ff6b4a", { rough: 0.55 }), 0, 0, -0.06);
    body.add(shell);
    var screenMat = mat("#ffffff", { map: "assets/labels/home-" + lang + ".png", rough: 0.35 });
    var screen = mesh(new THREE.PlaneGeometry(1.26, 2.66), screenMat, 0, 0, 0.096); body.add(screen);
    phone.add(body);
    shadow(2.3, 1.7, 0, 0.05, phone);
    place("phone", phone, -2.55, 0.35, 0.18);

    // --- Book (project stories); the cover is hinged at the spine
    var book = new THREE.Group();
    var cloth = mat("#c4472f"), clothDark = mat("#a5371f");
    book.add(box(2.42, 0.06, 3.0, cloth, 0, 0.03, 0));
    var pages = box(2.28, 0.36, 2.86, mat("#f4ead4"), 0.04 * M, 0.24, 0); book.add(pages);
    for (var i = 0; i < 5; i++) book.add(box(0.012, 0.3, 2.8, mat("#e2d4b6"), (1.12 - i * 0.012) * M, 0.24, 0));
    book.add(box(0.14, 0.48, 3.0, clothDark, -1.2 * M, 0.24, 0)); // spine
    var hinge = new THREE.Group(); hinge.position.set(-1.2 * M, 0.45, 0);
    var cover = labelBox(2.42, 0.06, 3.0, cloth, 2, "assets/labels/book-cover-" + lang + ".png", 1.21 * M, 0, 0);
    hinge.add(cover); book.add(hinge);
    var ribbon = box(0.12, 0.02, 0.5, mat("#f3c64b"), 0.6 * M, 0.42, 1.62); ribbon.rotation.x = 0.5; book.add(ribbon);
    shadow(3.0, 3.5, 0, 0, book);
    place("book", book, 1.75, 0.6, -0.12);

    // --- Envelope in a letter holder (contact)
    var env = new THREE.Group();
    env.add(box(2.1, 0.34, 0.62, woodDark, 0, 0.17, 0));
    var envCard = labelBox(1.92, 1.2, 0.04, mat("#fbf5ea"), 4, "assets/labels/envelope-" + lang + ".png", 0, 0.88, 0.0);
    envCard.rotation.x = -0.12; env.add(envCard);
    var flag = new THREE.Group(); flag.position.set(1.0, 0.34, 0.1);
    flag.add(box(0.06, 0.9, 0.06, mat("#555"), 0, 0.45, 0));
    flag.add(box(0.36, 0.24, 0.04, mat("#d23c35", { rough: 0.5 }), 0.2, 0.78, 0));
    env.add(flag);
    shadow(2.6, 1.1, 0, 0.05, env);
    place("envelope", env, 3.45, 2.05, -0.32);

    // --- Badges (day jobs), fanned flat on the desk
    var badges = new THREE.Group();
    var spots = [[-0.95, 0.05, 0.22], [-0.25, -0.12, 0.05], [0.45, 0.02, -0.1], [1.15, -0.1, -0.24]];
    var straps = ["#2f7d6d", "#3a3a46", "#6b3fa0", "#c0703a"];
    for (var b = 0; b < 4; b++) {
      var n = ar ? b : b; var s = spots[b];
      var card = labelBox(0.66, 0.03, 0.92, mat("#fdfaf3"), 2, "assets/labels/badge-" + (n + 1) + "-" + lang + ".png", s[0] * M, 0.03 + b * 0.012, s[1]);
      card.rotation.y = s[2] * M; badges.add(card);
      var strap = box(0.1, 0.015, 1.1, mat(straps[b]), s[0] * M + Math.sin(s[2] * M) * -0.95, 0.02, s[1] - 0.95); strap.rotation.y = s[2] * M; badges.add(strap);
    }
    place("badges", badges, -3.05, 2.05, 0);

    // --- Lamp (the surprise: after-hours mode)
    var lamp = new THREE.Group(); var blue = mat("#2f6fb3", { rough: 0.5 });
    lamp.add(mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.2, 28), blue, 0, 0.1, 0));
    var a1 = mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.1, 12), blue, 0.35, 1.1, 0); a1.rotation.z = -0.35; lamp.add(a1);
    lamp.add(mesh(new THREE.SphereGeometry(0.14, 16, 10), mat("#f3c64b"), 0.7, 2.08, 0));
    var a2 = mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 12), blue, 0.05, 2.4, 0.2); a2.rotation.z = 1.15; lamp.add(a2);
    var head = new THREE.Group(); head.position.set(-0.65, 2.55, 0.35); head.rotation.z = 0.55; head.rotation.x = 0.25;
    head.add(mesh(new THREE.ConeGeometry(0.62, 0.8, 28, 1, true), mat("#2f6fb3", { rough: 0.5, side: THREE.DoubleSide }), 0, 0, 0));
    var bulb = mesh(new THREE.SphereGeometry(0.22, 16, 12), new THREE.MeshStandardMaterial({ color: "#fff3c4", emissive: "#000000", roughness: 0.3 }), 0, -0.32, 0);
    head.add(bulb); lamp.add(head);
    shadow(1.5, 1.4, 0, 0, lamp);
    lamp.scale.x = M; // mirror so the arm leans over the desk in both languages
    place("lamp", lamp, 3.75, -1.75, 0);
    lamp.rotation.y = 0;

    // --- Props: mug, duck, cactus, sticky note, pencil (fictional set dressing)
    var mug = new THREE.Group();
    mug.add(mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.9, 28), mat("#f7f4ee", { rough: 0.4 }), 0, 0.45, 0));
    mug.add(mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.18, 28), mat("#3a8fd8", { rough: 0.4 }), 0, 0.55, 0));
    var coffee = mesh(new THREE.CircleGeometry(0.36, 24), mat("#5a3520", { rough: 0.2 }), 0, 0.8, 0); coffee.rotation.x = -Math.PI / 2; mug.add(coffee);
    var handle = mesh(new THREE.TorusGeometry(0.22, 0.06, 10, 18), mat("#f7f4ee", { rough: 0.4 }), 0.45, 0.46, 0); mug.add(handle);
    shadow(1.1, 1.1, 0, 0, mug);
    place("", mug, 0.15, -1.75, 0.4);

    var duck = new THREE.Group(); var yellow = mat("#ffd23f", { rough: 0.45 });
    var dBody = mesh(new THREE.SphereGeometry(0.42, 20, 14), yellow, 0, 0.32, 0); dBody.scale.set(1.15, 0.8, 0.95); duck.add(dBody);
    duck.add(mesh(new THREE.SphereGeometry(0.27, 18, 12), yellow, 0.3, 0.78, 0));
    var beak = mesh(new THREE.ConeGeometry(0.1, 0.26, 12), mat("#ff8a1f", { rough: 0.5 }), 0.6, 0.74, 0); beak.rotation.z = -Math.PI / 2; duck.add(beak);
    duck.add(mesh(new THREE.SphereGeometry(0.045, 8, 6), mat("#111"), 0.48, 0.86, 0.15));
    duck.add(mesh(new THREE.SphereGeometry(0.045, 8, 6), mat("#111"), 0.48, 0.86, -0.15));
    var tail = mesh(new THREE.ConeGeometry(0.12, 0.3, 10), yellow, -0.5, 0.48, 0); tail.rotation.z = 1.0; duck.add(tail);
    shadow(1.1, 0.9, 0, 0, duck);
    duck.scale.x = M;
    place("duck", duck, -0.45, 1.7, 0.5); duck.rotation.y = 0.5 * M;

    var cactus = new THREE.Group();
    cactus.add(mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.6, 20), mat("#c8653a"), 0, 0.3, 0));
    cactus.add(mesh(new THREE.CapsuleGeometry(0.22, 0.7, 6, 14), mat("#4d9a5a", { rough: 0.7 }), 0, 1.05, 0));
    var arm = mesh(new THREE.CapsuleGeometry(0.1, 0.3, 4, 10), mat("#4d9a5a", { rough: 0.7 }), 0.28, 1.05, 0); arm.rotation.z = -0.6; cactus.add(arm);
    cactus.add(mesh(new THREE.SphereGeometry(0.08, 8, 6), mat("#ff5c8a"), 0, 1.65, 0));
    shadow(0.9, 0.9, 0, 0, cactus);
    place("", cactus, -4.4, -1.9, 0);

    var sticky = labelBox(1.0, 0.012, 1.0, mat("#ffe066"), 2, "assets/labels/sticky-" + lang + ".png", 0, 0.05, 0);
    place("", sticky, -0.55, -0.45, 0.12);
    var pencil = new THREE.Group();
    var pb = mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 6), mat("#f3c64b", { rough: 0.6 }), 0, 0, 0); pencil.add(pb);
    var tip = mesh(new THREE.ConeGeometry(0.06, 0.2, 6), mat("#e8c9a0"), 0, 0.8, 0); pencil.add(tip);
    pencil.rotation.z = Math.PI / 2; pencil.position.y = 0.07;
    var pw = new THREE.Group(); pw.add(pencil); place("", pw, 1.45, 2.35, 0.5);

    // --- Lights
    var hemi = new THREE.HemisphereLight("#fff6e6", "#9c7a5c", 1.7); scene.add(hemi);
    var sun = new THREE.DirectionalLight("#ffffff", 2.0); sun.position.set(-4 * M, 9, 6); scene.add(sun);
    var lampLight = new THREE.PointLight("#ffd28a", 0, 9, 1.3);
    scene.add(lampLight);
    function setLamp(on) {
      scene.updateMatrixWorld(true);
      bulb.getWorldPosition(lampLight.position); lampLight.position.y -= 0.25;
      lampLight.intensity = on ? 30 : 0;
      hemi.intensity = on ? 0.32 : 1.7; sun.intensity = on ? 0.18 : 2.0;
      bulb.material.emissive.set(on ? "#ffd27a" : "#000000"); bulb.material.emissiveIntensity = on ? 2 : 0;
      scene.background.copy(on ? NIGHT : DAY); wall.material.color.set(on ? "#3a3550" : "#efd9b8");
    }
    function setBook(t) { hinge.rotation.z = t * Math.PI * 0.94 * M; }
    var homePath = "assets/labels/home-" + lang + ".png";
    function setScreen(path) { screenMat.map = tex(path || homePath); screenMat.needsUpdate = true; }

    // Camera presets. dir = offset from target. Mobile/portrait uses a steeper view.
    var presets = {
      overview: { t: [0, 0.5, 0.25], d: [0, 8.6, 10.6], dp: [0, 17, 5.0], fit: 5.7, fitp: 4.1, tp: [0, 0.5, -0.7] },
      phone: { t: [-2.55 * M, 1.45, 0.3], d: [0.5 * M, 1.9, 6.9], dp: [0.4 * M, 2.0, 7.4] },
      book: { t: [0.6 * M, 0.4, 0.7], d: [0, 7.6, 5.0], dp: [0, 9.6, 5.4] },
      envelope: { t: [3.45 * M, 0.85, 2.05], d: [-0.9 * M, 1.6, 4.2], dp: [-0.8 * M, 1.8, 4.6] },
      badges: { t: [-3.05 * M, 0.1, 2.0], d: [0, 4.6, 2.7], dp: [0, 5.2, 3.0] }
    };
    return { scene: scene, hot: hot, presets: presets, setLamp: setLamp, setBook: setBook, setScreen: setScreen, ids: ["phone", "book", "envelope", "badges", "lamp", "duck"], parts: { duck: duck, bulb: bulb } };
  }
  root.buildDesk = buildDesk;
  if (typeof module !== "undefined") module.exports = buildDesk;
})(typeof window !== "undefined" ? window : globalThis);
// Camera position for a preset at a given aspect ratio (shared by browser and previews).
(function (root) {
  root.deskView = function (THREE, p, aspect) {
    var portrait = aspect < 1;
    var d = new THREE.Vector3().fromArray(portrait ? p.dp : p.d), tgt = new THREE.Vector3().fromArray(portrait && p.tp ? p.tp : p.t);
    var fit = portrait && p.fitp ? p.fitp : p.fit;
    if (fit) { var hf = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(17)) * aspect); d.setLength(Math.max(d.length(), fit / Math.tan(hf / 2) * 1.08)); }
    else if (portrait) { d.multiplyScalar(1.25); }
    return { pos: tgt.clone().add(d), tgt: tgt };
  };
})(typeof window !== "undefined" ? window : globalThis);
