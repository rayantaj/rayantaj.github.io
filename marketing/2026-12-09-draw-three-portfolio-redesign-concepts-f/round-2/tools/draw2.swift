// Round 2 concept illustrations (CoreText/AppKit). No browser engine can start
// in the delivery sandbox, so these are DRAWN illustrations of the HTML
// prototypes, fed by the same copy.js. They are not browser screenshots.
// Usage: swift tools/draw2.swift <round-2 folder>
import AppKit
let root = CommandLine.arguments[1]
var js = try! String(contentsOfFile: root + "/copy.js", encoding: .utf8)
js = String(js[js.firstIndex(of: "{")!...js.lastIndex(of: "}")!])
let P = try! JSONSerialization.jsonObject(with: js.data(using: .utf8)!) as! [String: Any]
func hex(_ s: String, _ a: CGFloat = 1) -> NSColor {
  var v: UInt64 = 0; Scanner(string: String(s.dropFirst())).scanHexInt64(&v)
  return NSColor(srgbRed: CGFloat((v >> 16) & 255) / 255, green: CGFloat((v >> 8) & 255) / 255, blue: CGFloat(v & 255) / 255, alpha: a)
}
enum Design { case sans, serif, rounded, mono }
var LANG = "en"
var RTL: Bool { LANG == "ar" }
func F(_ size: CGFloat, _ w: NSFont.Weight = .regular, _ d: Design = .sans, italic: Bool = false) -> NSFont {
  var f = NSFont.systemFont(ofSize: size, weight: w)
  let map: [Design: NSFontDescriptor.SystemDesign] = [.serif: .serif, .rounded: .rounded, .mono: .monospaced]
  if let sd = map[d], let desc = f.fontDescriptor.withDesign(sd) { f = NSFont(descriptor: desc, size: size) ?? f }
  if italic && !RTL { f = NSFontManager.shared.convert(f, toHaveTrait: .italicFontMask) }
  if RTL {
    // Latin stays in the system face; Arabic glyphs cascade to an Arabic face.
    let bold = w.rawValue >= NSFont.Weight.semibold.rawValue
    let arName = d == .serif ? (bold ? "AlNile-Bold" : "AlNile") : (bold ? "GeezaPro-Bold" : "GeezaPro")
    let desc = f.fontDescriptor.addingAttributes([.cascadeList: [NSFontDescriptor(name: arName, size: size)]])
    f = NSFont(descriptor: desc, size: size) ?? f
  }
  return f
}

// ---------- canvas ----------
var W: CGFloat = 1440
var DRY = true
enum Al { case start, center, end }
func M(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat) -> NSRect { NSRect(x: RTL ? W - x - w : x, y: y, width: w, height: h) }
func para(_ al: Al, _ lh: CGFloat, ltr: Bool) -> NSMutableParagraphStyle {
  let p = NSMutableParagraphStyle(); p.lineHeightMultiple = lh
  let r = RTL && !ltr
  p.baseWritingDirection = r ? .rightToLeft : .leftToRight
  switch al { case .center: p.alignment = .center; case .start: p.alignment = RTL ? .right : .left; case .end: p.alignment = RTL ? .left : .right }
  return p
}
func astr(_ runs: [(String, NSColor)], _ f: NSFont, _ al: Al, _ lh: CGFloat, ltr: Bool, kern: CGFloat) -> NSAttributedString {
  let s = NSMutableAttributedString()
  for (t, c) in runs { s.append(NSAttributedString(string: t, attributes: [.font: f, .foregroundColor: c, .paragraphStyle: para(al, lh, ltr: ltr), .kern: RTL ? 0 : kern])) }
  return s
}
@discardableResult
func T(_ runs: [(String, NSColor)], _ f: NSFont, x: CGFloat, y: CGFloat, w: CGFloat, al: Al = .start, lh: CGFloat = 1.25, ltr: Bool = false, kern: CGFloat = 0) -> CGFloat {
  let s = astr(runs, f, al, lh, ltr: ltr, kern: kern)
  let h = ceil(s.boundingRect(with: NSSize(width: w, height: 10000), options: [.usesLineFragmentOrigin, .usesFontLeading]).height)
  if !DRY { s.draw(with: M(x, y, w, h + 2), options: [.usesLineFragmentOrigin, .usesFontLeading]) }
  return h
}
@discardableResult
func T(_ s: String, _ f: NSFont, _ c: NSColor, x: CGFloat, y: CGFloat, w: CGFloat, al: Al = .start, lh: CGFloat = 1.25, ltr: Bool = false, kern: CGFloat = 0) -> CGFloat {
  T([(s, c)], f, x: x, y: y, w: w, al: al, lh: lh, ltr: ltr, kern: kern)
}
func tw(_ s: String, _ f: NSFont) -> CGFloat { ceil(NSAttributedString(string: s, attributes: [.font: f]).size().width) }
func rect(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat, _ c: NSColor, r: CGFloat = 0, stroke: NSColor? = nil) {
  if DRY { return }
  let p = NSBezierPath(roundedRect: M(x, y, w, h), xRadius: r, yRadius: r)
  c.setFill(); p.fill()
  if let s = stroke { s.setStroke(); p.lineWidth = 1; p.stroke() }
}
func hline(_ y: CGFloat, _ x: CGFloat, _ w: CGFloat, _ c: NSColor, _ t: CGFloat = 1) { rect(x, y, w, t, c) }
func grad(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat, _ a: NSColor, _ b: NSColor) {
  if DRY { return }
  NSGradient(starting: a, ending: b)!.draw(in: M(x, y, w, h), angle: 70)
}
var imgCache: [String: NSImage] = [:]
func img(_ rel: String, _ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat, r: CGFloat = 0, top: Bool = false) {
  if DRY { return }
  let path = root + "/" + rel
  guard let im = imgCache[path] ?? NSImage(contentsOfFile: path) else { print("MISSING IMAGE", rel); return }
  imgCache[path] = im
  let R = M(x, y, w, h)
  NSGraphicsContext.saveGraphicsState()
  NSBezierPath(roundedRect: R, xRadius: r, yRadius: r).addClip()
  let s = max(w / im.size.width, h / im.size.height)
  let dw = im.size.width * s, dh = im.size.height * s
  let d = NSRect(x: R.midX - dw / 2, y: top ? R.minY : R.midY - dh / 2, width: dw, height: dh)
  im.draw(in: d, from: .zero, operation: .sourceOver, fraction: 1, respectFlipped: true, hints: [.interpolation: NSImageInterpolation.high.rawValue])
  NSGraphicsContext.restoreGraphicsState()
}
struct Btn { var label: String; var f: NSFont; var fg: NSColor; var bg: NSColor?; var border: NSColor?; var h: CGFloat; var px: CGFloat; var r: CGFloat; var ltr = false }
@discardableResult
func flow(_ items: [Btn], x: CGFloat, y: CGFloat, w: CGFloat, gap: CGFloat = 12, al: Al = .start) -> CGFloat {
  var rows: [[(Btn, CGFloat)]] = [[]]; var used: CGFloat = 0
  for b in items {
    let bw = min(tw(b.label, b.f) + 2 * b.px, w)
    if used > 0 && used + gap + bw > w { rows.append([]); used = 0 }
    rows[rows.count - 1].append((b, bw)); used += (used > 0 ? gap : 0) + bw
  }
  var yy = y
  for row in rows {
    let total = row.map { $0.1 }.reduce(0, +) + gap * CGFloat(max(0, row.count - 1))
    var xx = al == .center ? x + (w - total) / 2 : x
    let rh = row.map { $0.0.h }.max() ?? 0
    for (b, bw) in row {
      if let bg = b.bg { rect(xx, yy, bw, b.h, bg, r: b.r) }
      if let bc = b.border { rect(xx, yy, bw, b.h, .clear, r: b.r, stroke: bc) }
      let th = H(b.label, b.f, bw)
      T(b.label, b.f, b.fg, x: xx, y: yy + (b.h - th) / 2, w: bw, al: .center, ltr: b.ltr)
      xx += bw + gap
    }
    yy += rh + gap
  }
  return yy - y - gap
}
// measure only (never draws)
func H(_ s: String, _ f: NSFont, _ w: CGFloat, lh: CGFloat = 1.25) -> CGFloat {
  let d = DRY; DRY = true; defer { DRY = d }; return T(s, f, .black, x: 0, y: 0, w: w, lh: lh)
}

// ---------- content ----------
// ---------- round 2 helpers ----------
var PAGEH: CGFloat = 4000
func sec(_ k: String) -> [String: Any] { (P[k] as! [String: Any])[LANG] as! [String: Any] }
func S(_ d: [String: Any], _ k: String) -> String { d[k] as! String }
func pair(_ d: [String: Any], _ k: String, _ id: String) -> [String] { (d[k] as! [String: Any])[id] as! [String] }
func L(_ o: Any?) -> String { (o as? [String: String])?[LANG] ?? "" }
var apps: [[String: Any]] { P["apps"] as! [[String: Any]] }
var jobs: [[String: Any]] { P["jobs"] as! [[String: Any]] }
let email = P["email"] as! String
func app(_ id: String) -> [String: Any] { apps.first { ($0["id"] as! String) == id }! }
func nm(_ a: [String: Any]) -> String { a["name"] as! String }
func tags(_ a: [String: Any]) -> [String] { a["tags"] as! [String] }
func NF(_ n: String, _ size: CGFloat, ar: String = "GeezaPro", w: NSFont.Weight = .regular) -> NSFont {
  let base = NSFont(name: n, size: size) ?? NSFont.systemFont(ofSize: size, weight: w)
  if !RTL { return base }
  return NSFont(descriptor: base.fontDescriptor.addingAttributes([.cascadeList: [NSFontDescriptor(name: ar, size: size)]]), size: size) ?? base
}
func hand(_ size: CGFloat) -> NSFont { RTL ? (NSFont(name: "Farah", size: size) ?? NF("GeezaPro", size)) : (NSFont(name: "BradleyHandITCTT-Bold", size: size) ?? NSFont(name: "Noteworthy-Bold", size: size)!) }
func path(_ r: NSRect, _ rad: CGFloat, oval: Bool) -> NSBezierPath { oval ? NSBezierPath(ovalIn: r) : NSBezierPath(roundedRect: r, xRadius: rad, yRadius: rad) }
// box with physical drop shadow (CSS box-shadow does not mirror in RTL)
func box(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat, _ fill: NSColor, r: CGFloat = 0, stroke: NSColor? = nil, lw: CGFloat = 2, shadow: CGFloat = 0, sc: NSColor = .black, oval: Bool = false, dash: Bool = false, phys: Bool = false) {
  if DRY { return }
  let R = phys ? NSRect(x: x, y: y, width: w, height: h) : M(x, y, w, h)
  if shadow > 0 { sc.setFill(); path(R.offsetBy(dx: shadow, dy: shadow), r, oval: oval).fill() }
  let p = path(R, r, oval: oval); fill.setFill(); p.fill()
  if let s = stroke { s.setStroke(); p.lineWidth = lw; if dash { p.setLineDash([10, 8], count: 2, phase: 0) }; p.stroke() }
}
func clip(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat, r: CGFloat = 0, oval: Bool = false, _ body: () -> Void) {
  if DRY { return }
  NSGraphicsContext.saveGraphicsState(); path(M(x, y, w, h), r, oval: oval).addClip(); body(); NSGraphicsContext.restoreGraphicsState()
}
func rot(_ cx: CGFloat, _ cy: CGFloat, _ deg: CGFloat, _ body: () -> Void) {
  if DRY { body(); return }
  let px = RTL ? W - cx : cx, d = RTL ? -deg : deg
  NSGraphicsContext.saveGraphicsState()
  let t = NSAffineTransform(); t.translateX(by: px, yBy: cy); t.rotate(byDegrees: d); t.translateX(by: -px, yBy: -cy); t.concat()
  body(); NSGraphicsContext.restoreGraphicsState()
}
// measure a block, draw its background, then draw its content
func card(_ body: () -> CGFloat, _ bg: (CGFloat) -> Void) -> CGFloat { let d = DRY; DRY = true; let h = body(); DRY = d; bg(h); return body() }
func bar(_ bg: NSColor, _ fg: NSColor) -> CGFloat { rect(0, 0, W, 34, bg); T(L(P["proposal"]), F(13, .semibold, .mono), fg, x: 0, y: 9, w: W, al: .center); return 34 }
func pill(_ s: String, _ f: NSFont, x: CGFloat, y: CGFloat, h: CGFloat = 44, fg: NSColor, bg: NSColor, stroke: NSColor? = nil, r: CGFloat = 22, lw: CGFloat = 2, sh: CGFloat = 0, endAligned: Bool = false, ltr: Bool = false) -> CGFloat {
  let w = tw(s, f) + 32; let xx = endAligned ? x - w : x
  box(xx, y, w, h, bg, r: r, stroke: stroke, lw: lw, shadow: sh)
  T(s, f, fg, x: xx, y: y + (h - H(s, f, w)) / 2, w: w, al: .center, ltr: ltr); return w
}

// ================= 1 · POCKET UNIVERSE =================
func pocket() -> CGFloat {
  let D = sec("pocket"), mob = W < 600, pad: CGFloat = mob ? 16 : 48
  let ink = hex("#1c2340"), paper = hex("#fffaf0"), red = hex("#ff5a5f"), land2 = hex("#5fb878")
  if !DRY { NSGradient(colors: [hex("#bfe3ff"), hex("#e3f3ff"), hex("#fff3d6")])!.draw(in: NSRect(x: 0, y: 0, width: W, height: PAGEH), angle: 90) }
  var y = bar(ink, .white)
  box(pad, y + 23, 22, 22, hex("#ffb48a"), stroke: .white.withAlphaComponent(0.6), lw: 3, oval: true)
  T(S(D, "brand"), F(18, .heavy, .rounded), ink, x: pad + 32, y: y + 21, w: mob ? 170 : 400)
  let bf = F(mob ? 14 : 16, .bold, .rounded)
  let pw = pill(mob ? "✉" : "✉ " + S(D, "post"), bf, x: W - pad, y: y + 12, fg: .white, bg: ink, endAligned: true)
  _ = pill(RTL ? "English" : "عربي", bf, x: W - pad - pw - 10, y: y + 12, fg: ink, bg: paper, stroke: ink, endAligned: true)
  y += 76
  // planet stage
  func stage(_ sx: CGFloat, _ sy: CGFloat, _ s: CGFloat) {
    box(sx + s * 0.02, sy + s * 0.02, s * 0.96, s * 0.96, .clear, stroke: ink.withAlphaComponent(0.35), lw: 2, oval: true, dash: true)
    box(sx + s / 2 - 10, sy + s * 0.02 - 10, 20, 20, .white, stroke: ink.withAlphaComponent(0.15), lw: 3, oval: true)
    let px = sx + s * 0.12, ps = s * 0.76
    box(px, py0(sy, s) + 30, ps, ps, ink.withAlphaComponent(0.12), oval: true)
    clip(px, py0(sy, s), ps, ps, oval: true) {
      let py = py0(sy, s)
      box(px, py, ps, ps, hex("#7cc6f0"), oval: true)
      // land is a CSS background: physical, not mirrored
      let pxp = RTL ? W - px - ps : px
      for (cx, cy, rx, ry, c) in [(0.25, 0.30, 0.18, 0.12, "#8fd694"), (0.70, 0.25, 0.156, 0.132, "#5fb878"), (0.55, 0.75, 0.204, 0.108, "#8fd694"), (0.20, 0.65, 0.108, 0.144, "#5fb878")] {
        box(pxp + ps * (cx - rx), py + ps * (cy - ry), ps * 2 * rx, ps * 2 * ry, hex(c), oval: true, phys: true)
      }
      if !DRY { let p = NSBezierPath(rect: NSRect(x: pxp - 50, y: py - 50, width: ps + 100, height: ps + 100)); p.append(NSBezierPath(ovalIn: NSRect(x: pxp - 30, y: py - 40, width: ps, height: ps))); p.windingRule = .evenOdd; hex("#000000", 0.13).setFill(); p.fill() }
    }
    let pos: [(String, CGFloat, CGFloat)] = [("run4milk", 26, 30), ("the-nook", 72, 24), ("just-for-meee", 78, 62), ("pennythewise", 46, 78), ("planner", 22, 64), ("post", 54, 50)]
    for (id, xp, yp) in pos {
      let cx = sx + s * xp / 100, by = sy + s * yp / 100, d: CGFloat = mob ? 40 : 44
      let dy = by - 4 - d
      if !DRY { let p = NSBezierPath(); let c = M(cx, dy + d, 0, 0).minX; p.move(to: NSPoint(x: c - d * 0.36, y: dy + d * 0.8)); p.line(to: NSPoint(x: c, y: dy + d + 6)); p.line(to: NSPoint(x: c + d * 0.36, y: dy + d * 0.8)); p.close(); ink.setFill(); p.fill() }
      box(cx - d / 2, dy, d, d, id == "post" ? hex("#ffd84d") : red, stroke: ink, lw: 3, oval: true)
      if id == "post" { T("✉", F(20), ink, x: cx - d / 2, y: dy + 9, w: d, al: .center) } else { img("assets/\(id)/icon.webp", cx - 14, dy + d / 2 - 14, 28, 28, r: 8) }
      if !mob {
        let name = id == "post" ? S(D, "postTitle") : pair(D, "places", id)[0]
        let f = F(15, .heavy, .rounded), lw = tw(name, f) + 24, sel = id == "run4milk"
        box(cx - lw / 2, dy - 40, lw, 32, sel ? ink : paper, r: 12, stroke: ink, lw: 2, shadow: 3, sc: ink)
        T(name, f, sel ? .white : ink, x: cx - lw / 2, y: dy - 34, w: lw, al: .center)
      }
    }
  }
  func py0(_ sy: CGFloat, _ s: CGFloat) -> CGFloat { sy + s * 0.12 }
  func guide(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat) -> CGFloat {
    let a = app("run4milk"), pl = pair(D, "places", "run4milk"), shotW: CGFloat = mob ? 72 : 96, tx = x + 20, tW = w - 40 - 16 - shotW
    return card({
      var yy = y + 20
      yy += T((S(D, "guide") + " · " + S(D, "where")).uppercased(), F(13, .bold, .mono), ink.withAlphaComponent(0.7), x: tx, y: yy, w: tW) + 6
      yy += T(pl[0], F(28, .heavy, .rounded), ink, x: tx, y: yy, w: tW, lh: 1.1) + 4
      yy += T(pl[1], F(17, .bold, .rounded), ink, x: tx, y: yy, w: tW) + 8
      yy += T([(nm(a) + " · 2026. ", ink), (L(a["summary"]), ink)], F(16, .regular, .rounded), x: tx, y: yy, w: tW, lh: 1.3) + 10
      var cx = tx; var cy = yy
      for t in tags(a) { let f = F(13, .bold, .rounded), cw = tw(t, f) + 22; if cx + cw > tx + tW { cx = tx; cy += 30 }; box(cx, cy, cw, 24, .clear, r: 12, stroke: ink, lw: 1.5); T(t, f, ink, x: cx, y: cy + 4, w: cw, al: .center, ltr: true); cx += cw + 6 }
      yy = cy + 38
      _ = pill(S(D, "visit") + " ↗", F(15, .bold, .rounded), x: tx, y: yy, fg: .white, bg: ink)
      img("assets/run4milk/1.webp", x + w - 20 - shotW, y + 20, shotW, shotW * 1558 / 720, r: 14)
      box(x + w - 20 - shotW, y + 20, shotW, shotW * 1558 / 720, .clear, r: 14, stroke: ink, lw: 3)
      return max(yy + 44 + 20, y + 40 + shotW * 1558 / 720) - y
    }, { h in box(x, y, w, h, paper, r: 24, stroke: ink, lw: 3, shadow: 8, sc: ink) })
  }
  func copyCol(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat) -> CGFloat {
    var yy = y
    yy += T(S(D, "title"), F(mob ? 38 : 70, .black, .rounded), ink, x: x, y: yy, w: w, lh: RTL ? 1.2 : 1.0) + 16
    yy += T(S(D, "sub"), F(19, .regular, .rounded), ink, x: x, y: yy, w: min(w, 460), lh: 1.35) + 18
    let hf = F(17, .bold, .rounded)
    T(S(D, "hint"), hf, ink, x: x, y: yy + 11, w: w)
    if !mob { _ = pill(S(D, "listToggle"), F(15, .bold, .rounded), x: x + tw(S(D, "hint"), hf) + 14, y: yy, fg: ink, bg: paper, stroke: ink) }
    yy += mob ? 36 : 58
    yy += guide(x, yy, w)
    return yy - y
  }
  if mob {
    y += copyCol(pad, y, W - 2 * pad) + 20
    let s = min(W - 2 * pad, 420); stage((W - s) / 2, y + 30, s); y += s + 40
    for id in ["run4milk", "the-nook", "just-for-meee", "pennythewise", "planner"] {
      let a = app(id); box(pad, y, W - 2 * pad, 60, paper, r: 16, stroke: ink)
      img("assets/\(id)/icon.webp", pad + 12, y + 10, 40, 40, r: 10)
      T(pair(D, "places", id)[0], F(16, .bold, .rounded), ink, x: pad + 62, y: y + 9, w: W - 2 * pad - 74)
      T(nm(a) + " · " + (a["year"] as! String), F(14, .regular, .rounded), ink, x: pad + 62, y: y + 32, w: W - 2 * pad - 74)
      y += 70
    }
    y += 26
  } else {
    let cw = (W - 2 * pad - 48), c1 = cw * 1.15 / 2, c2 = cw * 0.85 / 2, s = min(720, c1)
    let ch = { () -> CGFloat in let d = DRY; DRY = true; defer { DRY = d }; return copyCol(0, 0, c2) }()
    let hh = max(s, ch) + 40
    stage(pad + (c1 - s) / 2, y + (hh - s) / 2, s)
    _ = copyCol(pad + c1 + 48, y + (hh - ch) / 2, c2)
    y += hh + 30
  }
  // mainland
  let mpH: CGFloat = mob ? 24 : 100, mpV: CGFloat = mob ? 32 : 56
  y += card({
    var yy = y + mpV
    let ml = D["mainland"] as! [String]
    yy += T(ml[0], F(mob ? 30 : 44, .heavy, .rounded), hex("#0f2a18"), x: pad + mpH, y: yy, w: W - 2 * pad - 2 * mpH) + 4
    yy += T(ml[1], F(18, .regular, .rounded), hex("#0f2a18"), x: pad + mpH, y: yy, w: W - 2 * pad - 2 * mpH) + 34
    let iw = W - 2 * pad - 2 * mpH, n: CGFloat = mob ? 1 : 3, cw = (iw - (n - 1) * 18) / n
    var rowH: CGFloat = 0, cx = pad + mpH
    for (i, j) in jobs.enumerated() {
      let jy = mob ? yy : yy
      let h = card({
        var q = jy + 14
        q += T(L(j["org"]), F(19, .heavy, .rounded), ink, x: cx + 16, y: q, w: cw - 32)
        if j["when"] is [String: String] { q += T(L(j["when"]), F(14, .bold, .rounded), ink.withAlphaComponent(0.75), x: cx + 16, y: q, w: cw - 32) }
        q += T(L(j["what"]), F(16, .regular, .rounded), ink, x: cx + 16, y: q + 2, w: cw - 32, lh: 1.3) + 16
        return q - jy
      }, { h in box(cx, jy, cw, h, paper, r: 18, stroke: ink); rect(cx + 18, jy - 18, 26, 18, ink); rect(cx + 26, jy - 26, 10, 10, ink) })
      rowH = max(rowH, h)
      if mob { yy += h + 30 } else { cx += cw + 18; if i == 2 { yy += rowH } }
    }
    return yy + mpV - y - (mob ? 30 : 0)
  }, { h in box(pad, y, W - 2 * pad, h, land2, r: mob ? 50 : 120, stroke: ink, lw: 3, shadow: 10, sc: ink) }) + 56
  // post office
  let pwid = min(760, W - 2 * pad), px = (W - pwid) / 2, ip: CGFloat = mob ? 20 : 48
  y += card({
    var yy = y + 40
    T("✉", F(34), ink, x: px + pwid - 22 - 72, y: y + 42, w: 72, al: .center)
    yy += T(S(D, "postTitle"), F(mob ? 30 : 44, .heavy, .rounded), ink, x: px + ip, y: yy, w: pwid - 2 * ip - 90) + 6
    yy = max(yy, y + 130)
    yy += T(S(D, "postBody"), F(18, .regular, .rounded), ink, x: px + ip, y: yy, w: min(pwid - 2 * ip, 480), lh: 1.35) + 16
    _ = pill(S(D, "postCta") + (RTL ? " ←" : " →"), F(16, .bold, .rounded), x: px + ip, y: yy, fg: .white, bg: ink); yy += 58
    yy += T(email, F(mob ? 16 : 24, .bold, .mono), ink, x: px + ip, y: yy, w: pwid - 2 * ip, ltr: true) + 14
    yy += T("LinkedIn · App Store", F(16, .regular, .rounded), ink, x: px + ip, y: yy, w: pwid - 2 * ip) + 32
    return yy - y
  }, { h in
    box(px, y, pwid, h, paper, stroke: ink, lw: 3, shadow: 10, sc: ink)
    var sx: CGFloat = 0; var k = 0; let cols = [red, paper, hex("#3b82f6"), paper]
    while sx < pwid - 3 { rect(px + 1.5 + sx, y + 1.5, min(14, pwid - 3 - sx), 10, cols[k % 4]); sx += 14; k += 1 }
    box(px + pwid - 22 - 72, y + 22, 72, 84, hex("#ffd84d"), stroke: ink, lw: 3, dash: true)
  }) + 40
  y += T("🛰 " + S(D, "orbit"), F(17, .bold, .rounded), ink, x: pad, y: y, w: W - 2 * pad, al: .center) + 30
  y += T(S(D, "foot"), F(15, .regular, .rounded), ink, x: pad, y: y, w: W - 2 * pad, al: .center) + 40
  return y
}

// ================= 2 · APP VENDING MACHINE =================
func vending() -> CGFloat {
  let D = sec("vend"), mob = W < 600
  let ink = hex("#15151a"), cream = hex("#fff7e6"), red = hex("#e8402f"), led = hex("#7dff9b"), wall = hex("#ffe27a")
  rect(0, 0, W, PAGEH, wall)
  if !DRY { var gx: CGFloat = 0; while gx < W { rect(gx, 0, 2, PAGEH, hex("#f5cf4f")); gx += 56 }; var gy: CGFloat = 0; while gy < PAGEH { rect(0, gy, W, 2, hex("#f5cf4f")); gy += 56 } }
  var y = bar(ink, wall) + 12
  let cf = F(15, .bold), endX = W - (mob ? 12 : 32)
  let w1 = pill("✉ " + S(D, "coinTitle"), cf, x: endX, y: y, fg: ink, bg: cream, stroke: ink, r: 10, lw: 3, endAligned: true)
  _ = pill(RTL ? "English" : "عربي", cf, x: endX - w1 - 10, y: y, fg: ink, bg: cream, stroke: ink, r: 10, lw: 3, endAligned: true)
  y += 64
  let mw = min(1000, W - 24), mx = (W - mw) / 2, ip: CGFloat = mob ? 12 : 18, iw = mw - 2 * ip
  let order = ["run4milk", "pennythewise", "the-nook", "just-for-meee", "planner"]
  let sel = "run4milk"
  func windowBox(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat) -> CGFloat {
    let cols: CGFloat = mob ? 6 : 3, gap: CGFloat = mob ? 6 : 10, p: CGFloat = mob ? 10 : 16
    let coil: CGFloat = mob ? 64 : 110, iconS: CGFloat = mob ? 40 : 78, sw = (w - 2 * p - (cols - 1) * gap) / cols
    let rows = ceil(6 / cols), rh = coil + 4 + 30
    let h = 2 * p + rows * rh + (rows - 1) * 14
    box(x, y, w, h, hex("#14161c"), r: 14, stroke: ink, lw: 4)
    for i in 0..<6 {
      let c = CGFloat(i % Int(cols)), r = CGFloat(i / Int(cols)), sx = x + p + c * (sw + gap), sy = y + p + r * (rh + 14)
      if !DRY { var k: CGFloat = 10; while k < sw { rect(sx + k, sy, 3, coil, hex("#9aa3b5", i == 5 ? 0.12 : 0.27)); k += 13 } }
      rect(sx, sy + coil, sw, 4, hex("#666c7a"))
      if i < 5 { img("assets/\(order[i])/icon.webp", sx + (sw - iconS) / 2, sy + coil - 6 - iconS, iconS, iconS, r: iconS * 0.23) }
      let code = i < 5 ? pair(D, "slots", order[i])[0] : (RTL ? "ج٢" : "C2"), f = F(mob ? 12 : 13, .heavy, .mono), cw = tw(code, f) + 12
      box(sx + (sw - cw) / 2, sy + coil + 10, cw, 21, cream, r: 4); T(code, f, ink, x: sx + (sw - cw) / 2, y: sy + coil + 12, w: cw, al: .center)
    }
    if !DRY { let R = M(x, y, w, h); let g = NSBezierPath(); g.move(to: NSPoint(x: R.minX + w * 0.1, y: R.minY)); g.line(to: NSPoint(x: R.minX + w * 0.3, y: R.minY)); g.line(to: NSPoint(x: R.minX + w * 0.05, y: R.maxY)); g.line(to: NSPoint(x: R.minX - w * 0.15, y: R.maxY)); g.close(); NSColor.white.withAlphaComponent(0.09).setFill(); g.fill() }
    return h
  }
  func tray(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat) -> CGFloat {
    let a = app(sel), sw: CGFloat = mob ? 84 : 120, tx = x + 16 + sw + (mob ? 12 : 18), tW = w - 32 - sw - (mob ? 12 : 18)
    return card({
      var yy = y + 26
      yy += T(S(D, "got"), F(13, .bold, .mono), led, x: tx, y: yy, w: tW) + 4
      yy += T(nm(a), F(mob ? 21 : 26, .bold), .white, x: tx, y: yy, w: tW) + 6
      yy += T(L(a["summary"]), F(mob ? 15 : 16), .white, x: tx, y: yy, w: tW, lh: 1.3) + 8
      yy += T(tags(a).joined(separator: " · ") + " · 2026", F(13, .semibold, .mono), .white.withAlphaComponent(0.75), x: tx, y: yy, w: tW, ltr: true) + 10
      let bw = pill(S(D, "open") + " ↗", F(15, .heavy), x: tx, y: yy, fg: ink, bg: led, r: 10)
      if tW - bw > 200 { _ = pill(S(D, "again"), F(15, .heavy), x: tx + bw + 8, y: yy, fg: .white, bg: .clear, stroke: .white, r: 10) } else { yy += 52; _ = pill(S(D, "again"), F(15, .heavy), x: tx, y: yy, fg: .white, bg: .clear, stroke: .white, r: 10) }
      yy += 44 + 16
      img("assets/\(sel)/1.webp", x + 16, y + 26, sw, sw * 1558 / 720, r: 16)
      box(x + 16, y + 26, sw, sw * 1558 / 720, .clear, r: 16, stroke: .white, lw: 3)
      return max(yy, y + 26 + sw * 1558 / 720 + 16) - y
    }, { h in box(x, y, w, h, hex("#0b0c10"), r: 14, stroke: ink, lw: 4); let fw = tw(S(D, "tray"), F(12, .heavy, .mono)) + 30; box(x + 20, y, fw, 20, cream, r: 4); T(S(D, "tray"), F(12, .heavy, .mono), ink, x: x + 20, y: y + 3, w: fw, al: .center, kern: 2) })
  }
  func panel(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat) -> CGFloat {
    var yy = y
    let lt = pair(D, "slots", sel)[0] + (RTL ? " ← " : " → ") + nm(app(sel))
    let lh = card({ T(lt, F(mob ? 18 : 22, .bold, .mono), led, x: x + 14, y: y + 16, w: w - 28) + 32 }, { h in box(x, y, w, h, hex("#05140a"), r: 10, stroke: ink, lw: 4) })
    yy += lh + 14
    for id in order {
      let s = pair(D, "slots", id), on = id == sel, ky = yy + (on ? 3 : 0)
      let h = card({ max(56, T(s[1], F(15, .semibold), ink, x: x + 70, y: ky + 10, w: w - 84, lh: 1.25) + 20) }, { h in
        if !on { box(x, ky + 4, w, h, ink, r: 12) }
        box(x, ky, w, h, on ? .white : cream, r: 12, stroke: ink, lw: 3)
        box(x + 8, ky + (h - 36) / 2, 52, 36, ink, r: 8); T(s[0], F(16, .heavy, .mono), wall, x: x + 8, y: ky + (h - 36) / 2 + 9, w: 52, al: .center)
      })
      yy += h + 12
    }
    yy += 2
    yy += card({
      var q = yy + 14
      q += T(S(D, "coinTitle"), F(18, .bold), .white, x: x + 50, y: q, w: w - 64) + 2
      q += T(S(D, "coinBody"), F(15), .white.withAlphaComponent(0.85), x: x + 50, y: q, w: w - 64) + 8
      _ = pill(S(D, "coinCta") + (RTL ? " ←" : " →"), F(15, .heavy), x: x + 50, y: q, fg: ink, bg: wall, stroke: ink, r: 10, lw: 3)
      return q + 44 + 14 - yy
    }, { h in box(x, yy, w, h, hex("#2a2c33"), r: 12, stroke: ink, lw: 4); box(x + 17, yy + 18, 14, 70, .black, r: 7, stroke: hex("#888888"), lw: 3) })
    return yy - y
  }
  func sticker(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat) -> CGFloat {
    card({
      var q = y + 14
      q += T(S(D, "stickerTitle").uppercased(), F(12, .heavy, .mono), hex("#b52a1e"), x: x + 14, y: q, w: w - 28, kern: 1) + 6
      q += T(S(D, "sticker"), F(14), ink, x: x + 14, y: q, w: w - 28, lh: 1.3) + 8
      for j in jobs { q += T([("• " + L(j["org"]), ink), ((j["when"] is [String: String]) ? " · " + L(j["when"]) : "", ink)], F(14, .bold), x: x + 14, y: q, w: w - 28); q += T(L(j["what"]), F(14), ink, x: x + 26, y: q, w: w - 40, lh: 1.25) + 6 }
      return q + 8 - y
    }, { h in box(x, y, w, h, .white, stroke: ink, lw: 3, shadow: 6, sc: hex("#000000", 0.25)) })
  }
  let my = y
  let mh = card({
    var yy = my + ip
    let mq = card({
      var q = yy + 14
      q += T(S(D, "brand"), F(RTL ? 16 : 14, .heavy, .mono), red, x: mx + ip, y: q, w: iw, al: .center, kern: 4) + 6
      q += T(RTL ? S(D, "title") : S(D, "title").uppercased(), RTL ? F(mob ? 32 : 60, .heavy) : NF("AvenirNextCondensed-Heavy", mob ? 34 : 68), ink, x: mx + ip + 12, y: q, w: iw - 24, al: .center, lh: RTL ? 1.2 : 0.95) + 6
      q += T(S(D, "sub"), F(mob ? 15 : 17), ink, x: mx + ip + 20, y: q, w: iw - 40, al: .center, lh: 1.3) + 14
      return q - yy
    }, { h in box(mx + ip, yy, iw, h, cream, r: 16, stroke: ink, lw: 4) })
    yy += mq + 18
    if mob {
      yy += windowBox(mx + ip, yy, iw) + 18
      yy += panel(mx + ip, yy, iw) + 18
      yy += tray(mx + ip, yy, iw) + 18
      yy += sticker(mx + ip, yy, iw)
    } else {
      let lw = (iw - 18) * 0.6, rw = iw - 18 - lw
      var ly = yy + windowBox(mx + ip, yy, lw) + 18
      ly += tray(mx + ip, ly, lw)
      let ry = yy + panel(mx + ip + lw + 18, yy, rw)
      yy = max(ly, ry)
    }
    return yy + ip - my
  }, { h in box(mx, my, mw, h, red, r: 26, stroke: ink, lw: 4, shadow: mob ? 10 : 18, sc: ink) })
  if !mob && W >= 1430 { rot(mx + mw + 96, my + 330, 4) { _ = sticker(mx + mw - 4, my + 250, 200) } }
  y = my + mh
  rect(mx + 30, y, 90, 22, ink, r: 0); rect(mx + mw - 120, y, 90, 22, ink, r: 0)
  y += 22 + 40
  y += card({
    var q = y + 18
    q += T(S(D, "skip"), F(20, .bold), ink, x: mx + 18, y: q, w: mw - 36) + 12
    let n: CGFloat = mob ? 1 : 4, cw = (mw - 36 - (n - 1) * 10) / n
    for (i, id) in order.enumerated() {
      let c = CGFloat(i % Int(n)), r = CGFloat(i / Int(n))
      img("assets/\(id)/icon.webp", mx + 18 + c * (cw + 10), q + r * 54 + 4, 36, 36, r: 9)
      T(nm(app(id)), F(16, .bold), ink, x: mx + 18 + c * (cw + 10) + 46, y: q + r * 54 + 12, w: cw - 46)
    }
    return q + ceil(5 / n) * 54 + 8 - y
  }, { h in box(mx, y, mw, h, cream, r: 16, stroke: ink, lw: 3) })
  y += 18
  y += T([(S(D, "fine") + " · ", ink), (email, ink), (" · LinkedIn", ink)], F(14, .semibold), x: 16, y: y, w: W - 32, al: .center) + 40
  return y
}

// ================= 3 · MUSEUM =================
func museum() -> CGFloat {
  let D = sec("museum"), mob = W < 600
  let wall = hex("#23306a"), wall2 = hex("#1b2656"), gold = hex("#d9b25c"), label = hex("#fbf8f1"), ink = hex("#1a1a1a"), note = hex("#ffe14d"), floor = hex("#6b4b32")
  func serif(_ s: CGFloat, italic: Bool = false, bold: Bool = false) -> NSFont { NF(bold ? "IowanOldStyle-Bold" : (italic && !RTL ? "IowanOldStyle-Italic" : "IowanOldStyle-Roman"), s, ar: bold ? "AlNile-Bold" : "AlNile") }
  func sys(_ s: CGFloat, _ w: NSFont.Weight = .semibold) -> NSFont { F(s, w) }
  rect(0, 0, W, PAGEH, wall)
  var y = bar(note, ink)
  let pad: CGFloat = mob ? 16 : 72
  _ = pill(RTL ? "English" : "عربي", sys(15), x: W - 16, y: y + 14, fg: label, bg: .clear, stroke: label, r: 4, lw: 1.5, endAligned: true)
  y += mob ? 70 : 44
  let lf = RTL ? F(16, .semibold) : sys(14), lt = S(D, "brand"), lw2 = tw(lt, lf) + (RTL ? 36 : 36 + 7 * CGFloat(lt.count))
  rect((W - lw2) / 2, y, lw2, 2, gold); T(lt, lf, gold, x: 0, y: y + 8, w: W, al: .center, kern: RTL ? 0 : 7); rect((W - lw2) / 2, y + 32, lw2, 2, gold)
  y += 56
  let tt = S(D, "title"), small: String, big: String
  if RTL { let p = tt.split(separator: " ", maxSplits: 1); small = String(p[0]); big = String(p[1]) } else { small = "THE MUSEUM OF"; big = tt.replacingOccurrences(of: "The Museum of ", with: "") }
  y += T(small, RTL ? serif(mob ? 22 : 40, bold: true) : sys(mob ? 16 : 40, .regular), label, x: 0, y: y, w: W, al: .center, kern: RTL ? 0 : 5) + 6
  let bw = min(W - 2 * pad, mob ? W : 880)
  y += T(big, RTL ? serif(mob ? 38 : 84, bold: true) : serif(mob ? 44 : 100, italic: true), label, x: (W - bw) / 2, y: y, w: bw, al: .center, lh: RTL ? 1.25 : 0.95) + 16
  y += T(S(D, "sub"), serif(19), label.withAlphaComponent(0.9), x: (W - min(520, W - 2 * pad)) / 2, y: y, w: min(520, W - 2 * pad), al: .center, lh: 1.4) + 28
  // floor plan
  let rooms = D["rooms"] as! [String], pw = min(620, W - 32), px = (W - pw) / 2, rh: CGFloat = mob ? 52 : 58
  box(px, y, pw, 2 * rh + 12, label)
  let rf = RTL ? F(14, .semibold) : sys(14)
  if mob {
    for i in 0..<4 { let c = CGFloat(i % 2), r = CGFloat(i / 2), cw = (pw - 12) / 2; let rx = px + 4 + c * (cw + 4), ry = y + 4 + r * (rh + 4); rect(rx, ry, cw, rh, wall2); T(rooms[i], rf, label, x: rx + 6, y: ry + (rh - H(rooms[i], rf, cw - 12)) / 2, w: cw - 12, al: .center) }
  } else {
    let u = (pw - 16) / 4.2, c1 = 2 * u, c2 = 1.2 * u, c3 = u
    let cells: [(CGFloat, CGFloat, CGFloat, CGFloat)] = [(px + 4, y + 4, c1, 2 * rh + 4), (px + 8 + c1, y + 4, c2, rh), (px + 12 + c1 + c2, y + 4, c3, rh), (px + 8 + c1, y + 8 + rh, c2 + c3 + 4, rh)]
    for (i, c) in cells.enumerated() { rect(c.0, c.1, c.2, c.3, wall2); T(rooms[i], rf, label, x: c.0 + 6, y: c.1 + (c.3 - H(rooms[i], rf, c.2 - 12)) / 2, w: c.2 - 12, al: .center) }
  }
  y += 2 * rh + 12 + 10
  y += T(S(D, "plan").uppercased(), RTL ? F(14) : F(12, .semibold, .mono), label.withAlphaComponent(0.7), x: 0, y: y, w: W, al: .center, kern: RTL ? 0 : 3) + 56
  // gallery 1 · salon hang
  y += T(rooms[0], serif(mob ? 26 : 38), label, x: pad, y: y, w: W - 2 * pad) + 32
  let notes = D["notes"] as! [String: String], media = D["media"] as! [String: String]
  func exhibit(_ i: Int, _ x: CGFloat, _ y: CGFloat, _ w: CGFloat) -> CGFloat {
    let a = apps[i], id = a["id"] as! String, wide = i == 0 && !mob
    let inner = w - 28, mp = inner * 0.1, iw = inner - 2 * mp, ih = wide ? iw * 0.75 : iw * 4 / 3
    let fh = 28 + 2 * mp + ih
    if !DRY { NSColor.black.withAlphaComponent(0.4).setFill(); NSBezierPath(rect: M(x, y + 14, w, fh)).fill() }
    if !DRY { NSGradient(colors: [gold, hex("#f3d98f"), hex("#a9812f"), gold])!.draw(in: M(x, y, w, fh), angle: -45) }
    rect(x + 14, y + 14, inner, inner == 0 ? 0 : 2 * mp + ih, hex("#f4efe2"))
    img("assets/\(id)/\(id == "run4milk" ? "2" : "1").webp", x + 14 + mp, y + 14 + mp, iw, ih, top: true)
    var yy = y + fh + 14
    let lw = min(340, w)
    yy += card({
      var q = yy + 12
      q += T((S(D, "no") + " 0\(i + 1)"), F(12, .semibold, .mono), ink.withAlphaComponent(0.6), x: x + 14, y: q, w: lw - 28) + 4
      q += T(nm(a), serif(19, bold: true), ink, x: x + 14, y: q, w: lw - 28) + 2
      q += T((a["year"] as! String) + ". " + S(D, "medium") + ": " + (media[id] ?? tags(a).joined(separator: ", ")), serif(15, italic: true), ink, x: x + 14, y: q, w: lw - 28, lh: 1.3) + 8
      q += T("▸ " + S(D, "lift"), RTL ? F(14, .semibold) : sys(14), ink, x: x + 14, y: q, w: lw - 28) + 12
      return q - yy
    }, { h in box(x, yy, lw, h, label, shadow: 3, sc: hex("#000000", 0.3)) })
    let nt = notes[id]!
    yy += 12; rot(x + 100, yy + 12, i % 2 == 0 ? -3 : 3) { yy += T(nt, hand(mob ? 21 : 22), note, x: x + 6, y: yy, w: w - 6) }
    return yy - y
  }
  if mob {
    for i in 0..<5 { let indS: CGFloat = i % 2 == 1 ? (W - 2 * pad) * 0.18 : 0, indE: CGFloat = i % 2 == 0 ? (W - 2 * pad) * 0.12 : 0; y += exhibit(i, pad + indS, y, W - 2 * pad - indS - indE) + 56 }
  } else {
    let cw = (W - 2 * pad - 11 * 32) / 12, colX = { (c: Int) -> CGFloat in pad + CGFloat(c) * (cw + 32) }, sp = { (n: Int) -> CGFloat in CGFloat(n) * cw + CGFloat(n - 1) * 32 }
    let r1 = [exhibit(0, colX(0), y, sp(5)), 90 + exhibit(1, colX(6), y + 90, sp(3)), 10 + exhibit(2, colX(9), y + 10, sp(3))].max()!
    let y2 = y + r1 + 48
    let r2 = [exhibit(3, colX(1), y2, sp(4)), 20 + exhibit(4, colX(6), y2 + 20, sp(4))].max()!
    y = y2 + r2 + 56
  }
  // gallery 2
  y += T(S(D, "dayTitle"), serif(mob ? 26 : 38), label, x: pad, y: y, w: W - 2 * pad) + 14
  y += T(S(D, "dayNote"), hand(24), note, x: pad, y: y, w: W - 2 * pad) + 26
  let n: CGFloat = mob ? 1 : 3, cw = (W - 2 * pad - (n - 1) * 32) / n, topH: CGFloat = mob ? 70 : 140
  if !mob && !DRY { let p = NSBezierPath(); p.move(to: NSPoint(x: pad, y: y + topH * 0.9)); p.curve(to: NSPoint(x: W - pad, y: y + topH * 0.9), controlPoint1: NSPoint(x: W * 0.35, y: y + topH * 1.5), controlPoint2: NSPoint(x: W * 0.65, y: y + topH * 1.5)); p.lineWidth = 6; hex("#a3182e").setStroke(); p.stroke() }
  var rowMax: CGFloat = 0
  for (i, j) in jobs.enumerated() {
    let x = pad + (mob ? 0 : CGFloat(i) * (cw + 32)), yy = mob ? y : y
    box(x, yy, cw, topH, .clear, stroke: label.withAlphaComponent(0.4), lw: 2, dash: true)
    T("📷 ✕", F(18), label.withAlphaComponent(0.7), x: x, y: yy + topH / 2 - 12, w: cw, al: .center)
    let bh = card({
      var q = yy + topH + 14
      q += T(L(j["org"]), serif(20, bold: true), ink, x: x + 14, y: q, w: cw - 28, al: .center)
      q += T((j["when"] is [String: String]) ? L(j["when"]) : " ", sys(13), ink.withAlphaComponent(0.65), x: x + 14, y: q + 2, w: cw - 28, al: .center) + 8
      q += T(L(j["what"]), serif(16), ink, x: x + 14, y: q, w: cw - 28, al: .center, lh: 1.3) + 14
      return q - yy - topH
    }, { h in rect(x, yy + topH, cw, h, hex("#e8e3d6")); rect(x, yy + topH + h, cw, 10, hex("#bdb6a5")) })
    if mob { y += topH + bh + 10 + 24 } else { rowMax = max(rowMax, topH + bh + 10) }
  }
  y += rowMax + 56
  // gallery 3
  y += T(S(D, "wipTitle"), serif(mob ? 26 : 38), label, x: pad, y: y, w: W - 2 * pad) + 12
  y += T(S(D, "wipBody"), serif(17), label, x: pad, y: y, w: min(640, W - 2 * pad), lh: 1.4) + 22
  let k: CGFloat = mob ? 2 : 6, ew = (W - 2 * pad - (k - 1) * 18) / k
  for i in 0..<6 { let c = CGFloat(i % Int(k)), r = CGFloat(i / Int(k)); box(pad + c * (ew + 18), y + r * 118, ew, 100, .clear, stroke: label.withAlphaComponent(0.5), lw: 2, dash: true); T(RTL ? S(D, "empty") : S(D, "empty").uppercased(), sys(13), label.withAlphaComponent(0.7), x: pad + c * (ew + 18), y: y + r * 118 + 42, w: ew, al: .center, kern: RTL ? 0 : 2) }
  y += ceil(6 / k) * 118 + 40
  // gift shop
  let shopY = y
  rect(0, shopY, W, PAGEH - shopY, floor)
  y += 56
  let cwid = min(640, W - 32), cx = (W - cwid) / 2
  y += card({
    var q = y + 30
    q += T(S(D, "shopTitle"), RTL ? serif(34, bold: true) : serif(38, italic: true), ink, x: cx + 24, y: q, w: cwid - 48, al: .center) + 8
    q += T(S(D, "shopBody"), serif(17), ink, x: cx + 24, y: q, w: cwid - 48, al: .center, lh: 1.35) + 12
    let bt = S(D, "shopCta") + (RTL ? " ←" : " →"), bf = F(17, .bold), bw = tw(bt, bf) + 44
    rect(cx + (cwid - bw) / 2, q, bw, 48, wall); T(bt, bf, label, x: cx + (cwid - bw) / 2, y: q + 14, w: bw, al: .center); q += 60
    q += T(email, F(mob ? 15 : 20, .semibold, .mono), ink, x: cx + 16, y: q, w: cwid - 32, al: .center, ltr: true) + 10
    let more = D["shopMore"] as! [String]
    q += T(more[0] + " · " + more[1], sys(15, .medium), ink, x: cx + 16, y: q, w: cwid - 32, al: .center) + 30
    return q - y
  }, { h in
    box(cx, y + 10, cwid, h, hex("#000000", 0.3))
    rect(cx, y, cwid, h, label)
    var nx: CGFloat = 4; while nx < cwid - 10 { box(cx + nx, y - 10, 20, 20, floor, oval: true); box(cx + nx, y + h - 10, 20, 20, floor, oval: true); nx += 28 }
  }) + 40
  y += T(S(D, "foot"), serif(15), label, x: 16, y: y, w: W - 32, al: .center) + 40
  return y
}

// ---------- render ----------
func render2(_ f: () -> CGFloat, width: CGFloat, scale: CGFloat, lang: String, out: String) -> NSSize {
  W = width; LANG = lang; PAGEH = 20000
  DRY = true; let h = ceil(f()); PAGEH = h
  let pw = Int(width * scale), ph = Int(h * scale)
  let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: pw, pixelsHigh: ph, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
  let cg = NSGraphicsContext(bitmapImageRep: rep)!.cgContext
  cg.translateBy(x: 0, y: CGFloat(ph)); cg.scaleBy(x: scale, y: -scale)
  NSGraphicsContext.current = NSGraphicsContext(cgContext: cg, flipped: true)
  DRY = false; _ = f(); NSGraphicsContext.current = nil
  try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: root + "/" + out))
  return NSSize(width: width, height: h)
}
let concepts: [(String, () -> CGFloat)] = [("1-pocket-universe", pocket), ("2-vending-machine", vending), ("3-museum", museum)]
let only = CommandLine.arguments.count > 2 ? CommandLine.arguments[2] : ""
var sizes: [String: NSSize] = [:]
for (id, f) in concepts where only.isEmpty || id.contains(only) {
  for (v, w, sc, lang) in [("desktop-en", 1440.0, 1.0, "en"), ("mobile-en", 390.0, 2.0, "en"), ("desktop-ar", 1440.0, 1.0, "ar"), ("mobile-ar", 390.0, 2.0, "ar")] {
    let s = render2(f, width: CGFloat(w), scale: CGFloat(sc), lang: lang, out: "previews/\(id)--\(v).png"); sizes["\(id)--\(v)"] = s
    print(id, v, "css", Int(s.width), "x", Int(s.height))
  }
}

// ---------- boards + video stills ----------
if only == "boards" {
func canvas(_ w: Int, _ h: Int, _ out: String, _ body: () -> Void) {
  let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: w, pixelsHigh: h, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
  let cg = NSGraphicsContext(bitmapImageRep: rep)!.cgContext
  cg.translateBy(x: 0, y: CGFloat(h)); cg.scaleBy(x: 1, y: -1)
  NSGraphicsContext.current = NSGraphicsContext(cgContext: cg, flipped: true)
  W = CGFloat(w); LANG = "en"; DRY = false; PAGEH = CGFloat(h); body(); NSGraphicsContext.current = nil
  try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: root + "/" + out))
}
func psz(_ rel: String) -> NSSize { let r = NSBitmapImageRep(data: try! Data(contentsOf: URL(fileURLWithPath: root + "/" + rel)))!; return NSSize(width: r.pixelsWide, height: r.pixelsHigh) }
func gray(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat) { NSColor.gray.setFill(); NSRect(x: x, y: y, width: w, height: h).fill(using: .saturation) }
let label = "CONCEPT ILLUSTRATION — drawn with CoreText from the HTML prototype and copy.js. Not a browser screenshot. Design proposal, not the live site."
let meta: [(String, String, String, NSColor)] = [
  ("1-pocket-universe", "1 · Rayan's Pocket Universe", "A tiny planet you explore. Apps are places on a map; the day job is the mainland; contact is the post office.", hex("#1c2340")),
  ("2-vending-machine", "2 · The App Vending Machine", "One object, one action: press a real problem, a shipped app drops into the tray. Unlisted problem? Use the coin slot (email).", hex("#e8402f")),
  ("3-museum", "3 · The Museum of Things I Couldn't Leave Alone", "Salon-hung exhibits with wall labels and marginalia; a floor plan is the navigation; the gift shop is the contact.", hex("#23306a"))]
for (id, title, idea, accent) in meta {
  let dW: CGFloat = 880, mW: CGFloat = 330, top: CGFloat = 230
  let v = ["desktop-en", "desktop-ar", "mobile-en", "mobile-ar"], names = ["Desktop · English · 1440", "Desktop · Arabic RTL · 1440", "Mobile · English · 390", "Mobile · Arabic RTL · 390"]
  let ws = [dW, dW, mW, mW], hs = (0..<4).map { i -> CGFloat in let s = psz("previews/\(id)--\(v[i]).png"); return s.height * ws[i] / s.width }
  let bw = 60 + dW + 40 + dW + 40 + mW + 30 + mW + 60
  canvas(Int(bw), Int(top + 40 + hs.max()! + 60), "boards/\(id)--board.png") {
    rect(0, 0, W, PAGEH, hex("#ebe8e1")); rect(0, 0, W, 10, accent)
    T(label, F(17, .semibold, .mono), hex("#6b6760"), x: 60, y: 36, w: W - 120)
    T(title, F(58, .bold), hex("#1b1b1b"), x: 60, y: 70, w: W - 120)
    T(idea, F(24), hex("#4a4740"), x: 60, y: 150, w: W - 120)
    var x: CGFloat = 60
    for i in 0..<4 {
      T(names[i], F(16, .semibold, .mono), hex("#4a4740"), x: x, y: top, w: ws[i])
      img("previews/\(id)--\(v[i]).png", x, top + 30, ws[i], hs[i], r: 6, top: true)
      rect(x - 1, top + 29, ws[i] + 2, hs[i] + 2, .clear, r: 6, stroke: hex("#bdb8ae"))
      x += ws[i] + (i == 2 ? 30 : 40)
    }
  }
  canvas(1920, 1080, "video/stills/\(id).png") {
    rect(0, 0, 1920, 1080, hex("#111111")); rect(0, 0, 1920, 8, accent)
    T(title, F(52, .bold), hex("#f4f1ea"), x: 80, y: 46, w: 1500)
    T(idea, F(24), hex("#bdb8ae"), x: 80, y: 116, w: 1700)
    T("PROPOSAL · DRAWN ILLUSTRATION", F(16, .semibold, .mono), accent == hex("#1c2340") ? hex("#8fb4ff") : accent, x: 1300, y: 64, w: 540, al: .end, kern: 1)
    let y0: CGFloat = 200, h: CGFloat = 800
    func crop(_ v: String, _ x: CGFloat, _ w: CGFloat, _ lab: String) {
      let s = psz("previews/\(id)--\(v).png")
      clip(x, y0, w, h, r: 14) { img("previews/\(id)--\(v).png", x, y0, w, s.height * w / s.width, top: true) }
      T(lab, F(16, .semibold, .mono), hex("#bdb8ae"), x: x, y: y0 + h + 16, w: w)
    }
    crop("desktop-en", 80, 1040, "Desktop EN"); crop("mobile-en", 1150, 330, "Mobile EN"); crop("mobile-ar", 1510, 330, "Mobile AR · RTL")
  }
}
canvas(1920, 1080, "video/stills/silhouettes.png") {
  rect(0, 0, 1920, 1080, hex("#111111"))
  T("Same content, three unrelated shapes (grayscale, full desktop pages)", F(34, .bold), hex("#f4f1ea"), x: 0, y: 50, w: 1920, al: .center)
  var x: CGFloat = 150
  for (id, t, _, _) in meta {
    let s = psz("previews/\(id)--desktop-en.png"), h: CGFloat = 860, w = min(500, s.width * h / s.height), hh = s.height * w / s.width
    clip(x, 130, 500, h) { img("previews/\(id)--desktop-en.png", x + (500 - w) / 2, 130, w, hh, top: true); gray(x, 130, 500, h) }
    T(t, F(20, .semibold), hex("#bdb8ae"), x: x, y: 1000, w: 500, al: .center)
    x += 560
  }
}
canvas(1920, 1080, "video/stills/intro.png") {
  rect(0, 0, 1920, 1080, hex("#111111"))
  T("ROUND 2 · PROPOSALS, NOT THE LIVE SITE", F(22, .semibold, .mono), hex("#ffe14d"), x: 0, y: 330, w: 1920, al: .center, kern: 2)
  T("Three strange little worlds for rayantaj.github.io", F(70, .bold), hex("#f4f1ea"), x: 0, y: 380, w: 1920, al: .center)
  T("A planet  ·  a vending machine  ·  a museum", F(36), hex("#bdb8ae"), x: 0, y: 490, w: 1920, al: .center)
  T("Real apps, real jobs, real email. The metaphors are made up.", F(26), hex("#8d887f"), x: 0, y: 580, w: 1920, al: .center)
}
canvas(1920, 1080, "video/stills/outro.png") {
  rect(0, 0, 1920, 1080, hex("#111111"))
  T("RECOMMENDATION", F(22, .semibold, .mono), hex("#ffe14d"), x: 0, y: 330, w: 1920, al: .center, kern: 2)
  T("2 · The App Vending Machine", F(68, .bold), hex("#f4f1ea"), x: 0, y: 380, w: 1920, al: .center)
  T("Problem in, app out. The shortest page, and the email is the coin slot.", F(32), hex("#bdb8ae"), x: 0, y: 480, w: 1920, al: .center)
  T("Rayan picks. Notes in COMPARISON.md", F(24, .regular, .mono), hex("#8d887f"), x: 0, y: 600, w: 1920, al: .center)
}
print("boards and stills done")
}
