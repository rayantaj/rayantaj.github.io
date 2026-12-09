// Static board renderer (CoreText/AppKit). Used because no browser engine can
// start in the delivery sandbox. Draws each concept from tools/content.json, the
// same verified content the HTML pages use. Usage: draw <folder>
import AppKit

let root = CommandLine.arguments[1]
let data = try! Data(contentsOf: URL(fileURLWithPath: root + "/tools/content.json"))
let P = try! JSONSerialization.jsonObject(with: data) as! [String: Any]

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
var t: [String: Any] { (P["t"] as! [String: Any])[LANG] as! [String: Any] }
func s(_ k: String) -> String { t[k] as! String }
var apps: [[String: Any]] { P["apps"] as! [[String: Any]] }
func L(_ o: Any?) -> String { (o as! [String: String])[LANG]! }
var jobs: [[String: Any]] { P["jobs"] as! [[String: Any]] }
var r4mPoints: [String] { (P["run4milk"] as! [String: [String]])[LANG]! }
var email: String { P["email"] as! String }
var proof: [[String]] { t["proof"] as! [[String]] }
var nav: [String] { t["nav"] as! [String] }
func vp() -> (String, String) { let p = s("vp").components(separatedBy: " — "); return (p[0], p.count > 1 ? p[1] : "") }
func jobMeta(_ j: [String: Any]) -> String { L(j["role"]) + ((j["dates"] is NSNull || j["dates"] == nil) ? "" : " · " + L(j["dates"])) }
func ar(_ id: String, _ f: String) -> String { "assets/\(id)/\(f)" }

// ---------- Concept A · Signal ----------
func conceptA() -> CGFloat {
  let mob = W < 600
  let bg = hex("#0c0c0e"), panel = hex("#141418"), line = hex("#2a2a31"), ink = hex("#f1eee8"), muted = hex("#a8a4ad"), orange = hex("#ff7a2f")
  let pad = mob ? 20 : (W - 1160) / 2, cw = W - 2 * pad
  rect(0, 0, W, 20000, bg)
  rect(0, 0, W, 34, orange)
  T(s("proposal") + " · A · SIGNAL", F(12, .semibold, .mono), hex("#140a03"), x: 0, y: 9, w: W, al: .center)
  var y: CGFloat = 34 + 22
  T([(s("name"), ink), ("_", orange)], F(16, .semibold, .mono), x: pad, y: y, w: 300)
  let lf = F(13, .regular, .mono), lw = tw(s("lang"), lf) + 22
  flow([Btn(label: s("lang"), f: lf, fg: ink, bg: nil, border: line, h: 30, px: 11, r: 6)], x: pad + cw - lw, y: y - 5, w: lw)
  if !mob { var nx = pad + cw - lw - 24; for n in nav.reversed() { let f = F(15); let nw = tw(n, f); nx -= nw; T(n, f, muted, x: nx, y: y, w: nw + 4); nx -= 22 } }
  y += 42; hline(y, pad, cw, line)
  y += mob ? 44 : 84
  let (v1, v2) = vp()
  let leftW = mob ? cw : cw * 1.35 / 2.35 - 28
  let k = (s("role") + " · " + s("location")).uppercased()
  var ly = y
  ly += T(k, F(12, .medium, .mono), orange, x: pad, y: ly, w: leftW, kern: 1) + 16
  let h1 = F(mob ? (RTL ? 32 : 38) : (RTL ? 46 : 54), .semibold)
  ly += T([(v1 + " ", ink), ("— " + v2, muted)], h1, x: pad, y: ly, w: leftW, lh: RTL ? 1.3 : 1.02, kern: -1.5) + 22
  ly += T(s("support"), F(17), muted, x: pad, y: ly, w: min(leftW, 560), lh: 1.45) + 28
  let bf = F(16, .semibold)
  ly += flow([Btn(label: s("cta"), f: bf, fg: hex("#140a03"), bg: orange, border: nil, h: 46, px: 20, r: 8),
              Btn(label: s("ctaSecondary"), f: bf, fg: ink, bg: nil, border: line, h: 46, px: 20, r: 8)], x: pad, y: ly, w: leftW)
  // proof log
  let rx = mob ? pad : pad + leftW + 56, rw = mob ? cw : cw - leftW - 56
  var rows: [CGFloat] = []
  for p in proof { rows.append(H(p[0], F(14, .semibold, .mono), rw - 54) + H(p[1], F(13, .regular, .mono), rw - 54) + 30) }
  let logH = 44 + rows.reduce(0, +)
  var gy = mob ? ly + 40 : max(y, ly - logH)
  rect(rx, gy, rw, logH, panel, r: 12, stroke: line)
  T(s("expTitle"), F(13, .regular, .mono), muted, x: rx + 16, y: gy + 13, w: rw - 60)
  T("3", F(13, .regular, .mono), muted, x: rx + 16, y: gy + 13, w: rw - 32, al: .end)
  gy += 44
  for (i, p) in proof.enumerated() {
    hline(gy, rx, rw, line)
    rect(rx + 16, gy + 21, 8, 8, orange, r: 4)
    let a = T(p[0], F(14, .semibold, .mono), ink, x: rx + 38, y: gy + 14, w: rw - 54)
    T(p[1], F(13, .regular, .mono), muted, x: rx + 38, y: gy + 16 + a, w: rw - 54)
    gy += rows[i]
  }
  y = max(ly, gy) + (mob ? 52 : 72)
  // work
  hline(y, pad, cw, line); y += mob ? 52 : 72
  y += T("01 — " + s("workTitle").uppercased(), F(12, .medium, .mono), orange, x: pad, y: y, w: cw, kern: 1) + 24
  let a0 = apps[0]
  let phW: CGFloat = mob ? 220 : 300, phH = phW * 1558 / 720
  img(ar("run4milk", "1.webp"), pad, y, phW, phH, r: mob ? 26 : 32)
  rect(pad, y, phW, phH, .clear, r: mob ? 26 : 32, stroke: line)
  let sx = mob ? pad : pad + phW + 56, sw = mob ? cw : cw - phW - 56
  var sy = mob ? y + phH + 32 : y
  sy += T(a0["name"] as! String, F(28, .semibold), ink, x: sx, y: sy, w: sw, ltr: false) + 6
  sy += T(L(a0["subtitle"]) + " · " + L(a0["genre"]) + " · " + (a0["year"] as! String), F(16), muted, x: sx, y: sy, w: sw) + 18
  sy += T(s("challenge"), F(17), ink, x: sx, y: sy, w: sw, lh: 1.4) + 26
  sy += T(s("story").uppercased(), F(12, .medium, .mono), orange, x: sx, y: sy, w: sw, kern: 1) + 14
  for (i, p) in r4mPoints.enumerated() {
    hline(sy, sx, sw, line)
    T("0\(i + 1)", F(13, .regular, .mono), orange, x: sx, y: sy + 17, w: 40)
    sy += T(p, F(16), ink, x: sx + 54, y: sy + 14, w: sw - 54, lh: 1.4) + 28
  }
  sy += 10
  let cf = F(12, .regular, .mono)
  sy += flow((a0["tags"] as! [String]).map { Btn(label: $0, f: cf, fg: muted, bg: nil, border: line, h: 28, px: 11, r: 14, ltr: true) }, x: sx, y: sy, w: sw, gap: 8)
  y = max(sy, mob ? sy : y + phH) + 56
  // more apps
  let cols: CGFloat = mob ? 2 : 4, gap: CGFloat = 16, cwid = (cw - gap * (cols - 1)) / cols
  let rest = Array(apps.dropFirst())
  for r in stride(from: 0, to: rest.count, by: Int(cols)) {
    let rowApps = Array(rest[r..<min(r + Int(cols), rest.count)])
    let ch = rowApps.map { 18 + 48 + 14 + H($0["name"] as! String, F(16, .semibold), cwid - 36) + 2 + H(L($0["subtitle"]), F(14), cwid - 36) + 18 }.max()!
    for (i, a) in rowApps.enumerated() {
      let cx = pad + CGFloat(i) * (cwid + gap)
      rect(cx, y, cwid, ch, panel, r: 12, stroke: line)
      img(ar(a["id"] as! String, "icon.webp"), cx + 18, y + 18, 48, 48, r: 12)
      let nh = T(a["name"] as! String, F(16, .semibold), ink, x: cx + 18, y: y + 80, w: cwid - 36)
      T(L(a["subtitle"]), F(14), muted, x: cx + 18, y: y + 82 + nh, w: cwid - 36)
    }
    y += ch + gap
  }
  y += mob ? 36 : 56
  // experience
  hline(y, pad, cw, line); y += mob ? 52 : 72
  y += T("02 — " + s("expTitle").uppercased(), F(12, .medium, .mono), orange, x: pad, y: y, w: cw, kern: 1) + 24
  for j in jobs {
    hline(y, pad, cw, line); y += 22
    let lw2: CGFloat = mob ? cw : 220
    var jy = y
    jy += T(L(j["org"]), F(17, .semibold), ink, x: pad, y: jy, w: lw2) + 2
    jy += T(jobMeta(j), F(13, .regular, .mono), muted, x: pad, y: jy, w: lw2)
    let tx = mob ? pad : pad + 252, tw2 = mob ? cw : cw - 252
    let th = T(L(j["line"]), F(16), muted, x: tx, y: mob ? jy + 8 : y, w: tw2, lh: 1.4)
    y = (mob ? jy + 8 + th : max(jy, y + th)) + 22
  }
  // contact
  hline(y, pad, cw, line); y += mob ? 64 : 96
  y += T("03 — " + s("contactTitle").uppercased(), F(12, .medium, .mono), orange, x: pad, y: y, w: cw, al: .center, kern: 1) + 16
  y += T(s("contactBody"), F(17), muted, x: pad + (mob ? 0 : (cw - 540) / 2), y: y, w: mob ? cw : 540, al: .center, lh: 1.45) + 24
  y += T(email, F(mob ? 22 : 40, .semibold), ink, x: pad, y: y, w: cw, al: .center, ltr: true, kern: -0.5) + 6
  let ew = min(tw(email, F(mob ? 22 : 40, .semibold)), cw); hline(y, pad + (cw - ew) / 2, ew, orange, 2)
  y += 30
  y += flow([Btn(label: s("cta"), f: bf, fg: hex("#140a03"), bg: orange, border: nil, h: 46, px: 20, r: 8),
             Btn(label: s("linkedin"), f: bf, fg: ink, bg: nil, border: line, h: 46, px: 20, r: 8)], x: pad, y: y, w: cw, al: .center) + (mob ? 64 : 96)
  hline(y, pad, cw, line); y += 26
  let f1 = T(s("footer"), F(13, .regular, .mono), muted, x: pad, y: y, w: mob ? cw : cw / 2)
  let f2 = T(s("proposal"), F(13, .regular, .mono), muted, x: mob ? pad : pad + cw / 2, y: mob ? y + f1 + 6 : y, w: mob ? cw : cw / 2, al: mob ? .start : .end)
  return y + (mob ? f1 + f2 + 6 : f1) + 28
}

// ---------- Concept B · Ledger ----------
func conceptB() -> CGFloat {
  let mob = W < 600
  let paper = hex("#f3eee3"), paper2 = hex("#ebe4d4"), ink = hex("#1d3a2d"), soft = hex("#4f6358"), rule = hex("#1d3a2d", 0.2)
  let pad = mob ? 20 : (W - 1120) / 2, cw = W - 2 * pad
  rect(0, 0, W, 20000, paper)
  T(s("proposal") + " — B · Ledger", F(14, .regular, .serif, italic: true), ink, x: 0, y: 10, w: W, al: .center)
  hline(38, 0, W, ink)
  var y: CGFloat = 38 + 20
  T(s("name"), F(22, .semibold, .serif), ink, x: pad, y: y, w: 300)
  let lw = tw(s("lang"), F(15)) + 4
  T(s("lang"), F(15), ink, x: pad + cw - lw, y: y + 4, w: lw)
  if !mob { var nx = pad + cw - lw - 26; for n in nav.reversed() { let nw = tw(n, F(15)); nx -= nw; T(n, F(15), ink, x: nx, y: y + 4, w: nw + 4); nx -= 22 } }
  y += 46; hline(y, pad, cw, ink); hline(y + 4, pad, cw, ink); y += 5
  let small = F(12, .semibold), smallAr = F(14, .semibold)
  func label(_ str: String, _ x: CGFloat, _ yy: CGFloat, _ w: CGFloat, al: Al = .start) -> CGFloat { T(RTL ? str : str.uppercased(), RTL ? smallAr : small, soft, x: x, y: yy, w: w, al: al, kern: 1.6) }
  // hero
  let leftW = mob ? cw : cw * 1.6 / 2.6
  var ly = y + (mob ? 40 : 56)
  ly += label(s("role") + " · " + s("location"), pad, ly, leftW - 48) + 14
  ly += T(s("name"), F(mob ? 58 : 104, .medium, .serif), ink, x: pad, y: ly, w: leftW - (mob ? 0 : 48), lh: RTL ? 1.2 : 0.95, kern: -2.5) + 26
  ly += T(s("vp"), F(mob ? 21 : 27, .regular, .serif), ink, x: pad, y: ly, w: leftW - (mob ? 0 : 48), lh: RTL ? 1.5 : 1.3) + 20
  ly += T(s("support"), F(17), soft, x: pad, y: ly, w: min(leftW - 48, 600), lh: 1.45) + 28
  let bf = F(16, .semibold)
  ly += flow([Btn(label: s("cta"), f: bf, fg: paper, bg: ink, border: nil, h: 46, px: 20, r: 2),
              Btn(label: s("ctaSecondary"), f: bf, fg: ink, bg: nil, border: ink, h: 46, px: 20, r: 2)], x: pad, y: ly, w: leftW - (mob ? 0 : 48)) + (mob ? 32 : 56)
  var ay = mob ? ly : y + 56
  let ax = mob ? pad : pad + leftW + 40, aw = mob ? cw : cw - leftW - 40
  ay += label(s("expTitle"), ax, ay, aw) + 12
  for p in proof {
    hline(ay, ax, aw, rule); ay += 14
    ay += T(p[0], F(19, .semibold, .serif), ink, x: ax, y: ay, w: aw) + 2
    ay += T(p[1], F(15), soft, x: ax, y: ay, w: aw) + 14
  }
  ay += mob ? 24 : 56
  if !mob { rect(pad + leftW, y, 1, max(ly, ay) - y, ink) }
  y = max(ly, ay); hline(y, pad, cw, ink)
  // work
  y += mob ? 44 : 64
  let h2 = F(mob ? 32 : 46, .medium, .serif)
  let hh = T(s("workTitle"), h2, ink, x: pad, y: y, w: mob ? cw : cw * 0.6, kern: -0.8)
  if !mob { _ = label(s("storeAll"), pad + cw * 0.6, y + hh - 22, cw * 0.4, al: .end) }
  y += hh + 26
  let nW: CGFloat = mob ? 44 : 56, iW: CGFloat = mob ? 48 : 64, g: CGFloat = mob ? 14 : 24
  let metaW: CGFloat = 140
  let flexW = cw - nW - iW - metaW - 4 * g
  let c1W = mob ? cw - nW - g : flexW * 1.1 / 2.7, c2W = mob ? cw - nW - g : flexW * 1.6 / 2.7
  func row(_ i: Int, _ a: [String: Any], feature: Bool) {
    let x0 = pad, xn = x0 + nW + g
    let top = y
    var c1 = top + 24
    // layout heights (dry then draw)
    func body(_ draw: Bool) -> CGFloat {
      let d = DRY; if !draw { DRY = true }; defer { DRY = d }
      var yy = top + 24
      T(String(format: "%02d", i + 1), F(22, .regular, .serif, italic: true), soft, x: x0, y: yy, w: nW)
      var cx = xn
      if mob { img(ar(a["id"] as! String, "icon.webp"), cx, yy, iW, iW, r: 12); yy += iW + 12 }
      else { img(ar(a["id"] as! String, "icon.webp"), cx, yy, iW, iW, r: 14); cx += iW + g }
      var y1 = yy
      y1 += T(a["name"] as! String, F(24, .semibold, .serif), ink, x: cx, y: y1, w: c1W) + 4
      y1 += T(L(a["subtitle"]), F(15), soft, x: cx, y: y1, w: c1W)
      if feature {
        let sw: CGFloat = min(134, (c1W - 12) / 2), sh = sw * 1558 / 720
        y1 += 16
        img(ar("run4milk", "1.webp"), cx, y1, sw, sh, r: 14); img(ar("run4milk", "3.webp"), cx + sw + 12, y1, sw, sh, r: 14)
        rect(cx, y1, sw, sh, .clear, r: 14, stroke: rule); rect(cx + sw + 12, y1, sw, sh, .clear, r: 14, stroke: rule)
        y1 += sh
      }
      let x2 = mob ? cx : cx + c1W + g
      var y2 = mob ? y1 + 16 : yy
      if feature {
        y2 += T(s("challenge"), F(16), ink, x: x2, y: y2, w: c2W, lh: 1.4) + 18
        y2 += label(s("story"), x2, y2, c2W) + 10
        for p in r4mPoints {
          T("•", F(16), ink, x: x2, y: y2, w: 12)
          y2 += T(p, F(16), ink, x: x2 + 18, y: y2, w: c2W - 18, lh: 1.4) + 8
        }
      } else { y2 += T(L(a["summary"]), F(16), ink, x: x2, y: y2, w: c2W, lh: 1.4) }
      let x3 = mob ? cx : x2 + c2W + g
      var y3 = mob ? y2 + 12 : yy
      let meta = L(a["genre"]) + "\n" + (a["year"] as! String) + "\n" + (feature ? (a["tags"] as! [String]).joined(separator: " · ") : s("store"))
      y3 += T(meta, F(14), soft, x: x3, y: y3, w: mob ? c2W : metaW, al: mob ? .start : .end, lh: 1.35)
      return max(y1, y2, y3) + 24
    }
    let bottom = body(false)
    if feature { rect(pad - (mob ? 12 : 20), top, cw + (mob ? 24 : 40), bottom - top, paper2) }
    hline(top, pad, cw, ink)
    _ = body(true)
    c1 = bottom
    y = c1
  }
  for (i, a) in apps.enumerated() { row(i, a, feature: i == 0) }
  y += mob ? 44 : 64; hline(y - (mob ? 44 : 64), pad, cw, ink)
  // jobs
  y += T(s("expTitle"), h2, ink, x: pad, y: y, w: cw, kern: -0.8) + 26
  for (i, j) in jobs.enumerated() {
    hline(y, pad, cw, ink)
    let yy = y + 24
    T(String(format: "%02d", i + 1), F(22, .regular, .serif, italic: true), soft, x: pad, y: yy, w: nW)
    let ox = pad + nW + g, oW = mob ? cw - nW - g : (cw - nW - 2 * g) * 1.1 / 3.1
    var oy = yy
    oy += T(L(j["org"]), F(22, .semibold, .serif), ink, x: ox, y: oy, w: oW) + 4
    oy += T(jobMeta(j), F(15), soft, x: ox, y: oy, w: oW)
    let lx = mob ? ox : ox + oW + g, lw2 = mob ? oW : cw - nW - 2 * g - oW
    let lh = T(L(j["line"]), F(16), ink, x: lx, y: mob ? oy + 12 : yy, w: lw2, lh: 1.4)
    y = (mob ? oy + 12 + lh : max(oy, yy + lh)) + 24
  }
  hline(y, pad, cw, ink)
  // contact
  y += mob ? 56 : 80
  let cW = mob ? cw : (cw - 48) / 2
  var cy = y
  cy += label(s("contactTitle"), pad, cy, cW) + 10
  cy += T(s("contactTitle") + ".", F(mob ? 44 : 72, .medium, .serif), ink, x: pad, y: cy, w: cW, lh: RTL ? 1.3 : 1.0, kern: -1.5)
  let rx = mob ? pad : pad + cW + 48
  var ry = mob ? cy + 20 : y + 24
  ry += T(s("contactBody"), F(17), soft, x: rx, y: ry, w: cW, lh: 1.45) + 14
  ry += T(email, F(mob ? 21 : 29, .medium, .serif), ink, x: rx, y: ry, w: cW, ltr: true) + 22
  ry += flow([Btn(label: s("cta"), f: bf, fg: paper, bg: ink, border: nil, h: 46, px: 20, r: 2),
              Btn(label: s("linkedin"), f: bf, fg: ink, bg: nil, border: ink, h: 46, px: 20, r: 2)], x: rx, y: ry, w: cW)
  y = max(cy, ry) + (mob ? 56 : 80)
  hline(y, pad, cw, ink); hline(y + 4, pad, cw, ink); y += 22
  let ff = F(15, .regular, .serif, italic: true)
  let f1 = T(s("footer"), ff, ink, x: pad, y: y, w: mob ? cw : cw / 2)
  let f2 = T(s("proposal"), ff, ink, x: mob ? pad : pad + cw / 2, y: mob ? y + f1 + 4 : y, w: mob ? cw : cw / 2, al: mob ? .start : .end)
  return y + (mob ? f1 + f2 + 4 : f1) + 24
}

// ---------- Concept C · Shelf ----------
func conceptC() -> CGFloat {
  let mob = W < 600
  let bg = hex("#f5f5f7"), card = NSColor.white, ink = hex("#1d1d1f"), muted = hex("#6e6e73"), sep = hex("#d2d2d7"), blue = hex("#0a66d8"), chip = hex("#e8e8ed")
  let pad = mob ? 20 : (W - 1180) / 2, cw = W - 2 * pad
  rect(0, 0, W, 20000, bg)
  rect(0, 0, W, 34, hex("#fff3e9"))
  T(s("proposal") + " · C · Shelf", F(13, .semibold, .rounded), hex("#8a3b0b"), x: 0, y: 9, w: W, al: .center)
  var y: CGFloat = 34
  rect(0, y, W, 56, hex("#f5f5f7", 0.9)); hline(y + 56, 0, W, sep)
  T(s("name"), F(17, .bold, .rounded), ink, x: pad, y: y + 17, w: 200)
  let pf = F(14, .semibold, .rounded)
  let hireW = tw(s("headerCta"), pf) + 28, langW = tw(s("lang"), pf) + 28
  flow([Btn(label: s("headerCta"), f: pf, fg: .white, bg: ink, border: nil, h: 34, px: 14, r: 17)], x: pad + cw - hireW, y: y + 11, w: hireW)
  flow([Btn(label: s("lang"), f: pf, fg: ink, bg: chip, border: nil, h: 34, px: 14, r: 17)], x: pad + cw - hireW - 10 - langW, y: y + 11, w: langW)
  if !mob { var nx = pad + cw - hireW - langW - 34; for n in nav.reversed() { let nw = tw(n, F(14, .regular, .rounded)); nx -= nw; T(n, F(14, .regular, .rounded), muted, x: nx, y: y + 19, w: nw + 4); nx -= 22 } }
  y += 57 + (mob ? 44 : 72)
  // icons
  let isz: CGFloat = mob ? 52 : 64, ig: CGFloat = 14
  let total = isz * 5 + ig * 4
  for (i, a) in apps.enumerated() {
    let ix = pad + (cw - total) / 2 + CGFloat(i) * (isz + ig)
    rect(ix, y + 4, isz, isz, hex("#000000", 0.08), r: isz * 0.24)
    img(ar(a["id"] as! String, "icon.webp"), ix, y, isz, isz, r: isz * 0.23)
  }
  y += isz + 30
  y += T(s("role") + " · " + s("location"), F(17, .semibold, .rounded), muted, x: pad, y: y, w: cw, al: .center) + 10
  let hW = mob ? cw : 800
  y += T(vp().0, F(mob ? (RTL ? 32 : 36) : (RTL ? 56 : 66), .bold, .rounded), ink, x: pad + (cw - hW) / 2, y: y, w: hW, al: .center, lh: RTL ? 1.25 : 1.02, kern: -1.5) + 18
  let lW = mob ? cw : 620
  y += T(s("support"), F(mob ? 18 : 21, .regular, .rounded), muted, x: pad + (cw - lW) / 2, y: y, w: lW, al: .center, lh: 1.4) + 28
  let bf = F(16, .semibold, .rounded)
  y += flow([Btn(label: s("cta"), f: bf, fg: .white, bg: blue, border: nil, h: 48, px: 22, r: 24),
             Btn(label: s("ctaSecondary"), f: bf, fg: ink, bg: chip, border: nil, h: 48, px: 22, r: 24)], x: pad, y: y, w: cw, al: .center)
  y += mob ? 48 : 64
  func shelfHead(_ title: String, _ link: String?) {
    let h = T(title, F(mob ? 26 : 34, .bold, .rounded), ink, x: pad, y: y, w: cw * 0.7, kern: -0.5)
    if let l = link { T(l, F(15, .regular, .rounded), blue, x: pad + cw * 0.7, y: y + h - 22, w: cw * 0.3, al: .end) }
    y += h + 18
  }
  shelfHead(s("boardTitle"), s("store") + " ›")
  // shelf of cards
  let gap: CGFloat = 18
  let cardW = mob ? cw * 0.62 : (cw - gap * 4) / 5
  let shotH = (cardW - 28) * 1100 / 720
  var maxMeta: CGFloat = 0
  for a in apps { maxMeta = max(maxMeta, H(a["name"] as! String, F(15, .semibold, .rounded), cardW - 78) + H(L(a["subtitle"]), F(13, .regular, .rounded), cardW - 78) + 2) }
  let cardH = 14 + shotH + 12 + max(40, maxMeta) + 14
  for (i, a) in apps.enumerated() {
    let cx = pad + CGFloat(i) * (cardW + gap)
    if cx > W + 10 { break }
    rect(cx, y, cardW, cardH, card, r: 22)
    img(ar(a["id"] as! String, "1.webp"), cx + 14, y + 14, cardW - 28, shotH, r: 16, top: true)
    let my = y + 14 + shotH + 12
    img(ar(a["id"] as! String, "icon.webp"), cx + 14, my, 40, 40, r: 10)
    let nh = T(a["name"] as! String, F(15, .semibold, .rounded), ink, x: cx + 64, y: my, w: cardW - 78)
    T(L(a["subtitle"]), F(13, .regular, .rounded), muted, x: cx + 64, y: my + nh + 2, w: cardW - 78)
  }
  y += cardH + (mob ? 32 : 40)
  // feature
  let a0 = apps[0]
  let txW = mob ? cw - 52 : cw / 2 - 88
  func featText(_ x: CGFloat, _ y0: CGFloat) -> CGFloat {
    var fy = y0
    fy += T(s("challenge"), F(15, .semibold, .rounded), muted, x: x, y: fy, w: txW, lh: 1.35) + 10
    fy += T(a0["name"] as! String, F(30, .bold, .rounded), ink, x: x, y: fy, w: txW) + 4
    fy += T(L(a0["subtitle"]), F(17, .regular, .rounded), muted, x: x, y: fy, w: txW) + 16
    fy += T(s("story"), F(17, .semibold, .rounded), ink, x: x, y: fy, w: txW) + 8
    for p in r4mPoints { T("•", F(16), ink, x: x, y: fy, w: 12); fy += T(p, F(16, .regular, .rounded), ink, x: x + 18, y: fy, w: txW - 18, lh: 1.35) + 8 }
    fy += 8
    fy += flow((a0["tags"] as! [String]).map { Btn(label: $0, f: F(13, .regular, .rounded), fg: ink, bg: hex("#f0f0f4"), border: nil, h: 26, px: 10, r: 13, ltr: true) }, x: x, y: fy, w: txW, gap: 6)
    return fy - y0
  }
  let tH = H("", F(1), 1) + { let d = DRY; DRY = true; defer { DRY = d }; return featText(0, 0) }()
  let picsH: CGFloat = mob ? 300 : max(tH + 88, 460)
  let fH = mob ? tH + 52 + picsH : picsH
  rect(pad, y, cw, fH, card, r: 28)
  _ = featText(pad + 26 + (mob ? 0 : 18), y + (mob ? 26 : 44))
  let px = mob ? pad : pad + cw / 2, py = mob ? y + tH + 52 : y, pw = mob ? cw : cw / 2
  if !DRY {
    NSGraphicsContext.saveGraphicsState()
    let clip = NSBezierPath(roundedRect: M(pad, y, cw, fH), xRadius: 28, yRadius: 28); clip.addClip()
    grad(px, py, pw, picsH, hex("#ffe3d0"), hex("#ffcaa6"))
    let iw = pw * 0.36, ih = iw * 1558 / 720
    let top = py + max(36, picsH - ih + 0)
    img(ar("run4milk", "2.webp"), px + pw / 2 - iw - 8, top, iw, ih, r: 22, top: true)
    img(ar("run4milk", "3.webp"), px + pw / 2 + 8, top, iw, ih, r: 22, top: true)
    NSGraphicsContext.restoreGraphicsState()
  }
  y += fH + (mob ? 40 : 56)
  shelfHead(s("expTitle"), nil)
  var rowsH: [CGFloat] = []
  let oW = mob ? cw - 40 : (cw - 40 - 20) * 1 / 2.6, lW2 = mob ? cw - 40 : cw - 40 - 20 - oW
  for j in jobs {
    let a = H(L(j["org"]), F(17, .semibold, .rounded), oW) + H(jobMeta(j), F(14, .regular, .rounded), oW)
    let b = H(L(j["line"]), F(15, .regular, .rounded), lW2, lh: 1.35)
    rowsH.append((mob ? a + 6 + b : max(a, b)) + 32)
  }
  rect(pad, y, cw, rowsH.reduce(0, +), card, r: 18)
  for (i, j) in jobs.enumerated() {
    if i > 0 { hline(y, pad + 20, cw - 20, sep) }
    var oy = y + 16
    oy += T(L(j["org"]), F(17, .semibold, .rounded), ink, x: pad + 20, y: oy, w: oW)
    oy += T(jobMeta(j), F(14, .regular, .rounded), muted, x: pad + 20, y: oy, w: oW)
    T(L(j["line"]), F(15, .regular, .rounded), muted, x: mob ? pad + 20 : pad + 40 + oW, y: mob ? oy + 6 : y + 16, w: lW2, lh: 1.35)
    y += rowsH[i]
  }
  y += mob ? 40 : 56
  // contact card
  let ccW = mob ? cw - 48 : 560
  let inner: () -> CGFloat = {
    var cy = y + 56
    cy += T(s("contactTitle"), F(mob ? 26 : 34, .bold, .rounded), ink, x: pad, y: cy, w: cw, al: .center) + 10
    cy += T(s("contactBody"), F(17, .regular, .rounded), muted, x: pad + (cw - ccW) / 2, y: cy, w: ccW, al: .center, lh: 1.4) + 24
    cy += flow([Btn(label: s("cta"), f: bf, fg: .white, bg: blue, border: nil, h: 48, px: 22, r: 24),
                Btn(label: s("linkedin"), f: bf, fg: ink, bg: chip, border: nil, h: 48, px: 22, r: 24)], x: pad + 24, y: cy, w: cw - 48, al: .center) + 18
    cy += T(email, F(17, .semibold, .rounded), blue, x: pad, y: cy, w: cw, al: .center, ltr: true)
    return cy + 56
  }
  let d = DRY; DRY = true; let cEnd = inner(); DRY = d
  rect(pad, y, cw, cEnd - y, card, r: 28)
  y = inner() + 30
  y += T(s("footer") + " · " + s("proposal"), F(13, .regular, .rounded), muted, x: pad, y: y, w: cw, al: .center)
  return y + 36
}

// ---------- render ----------
func render(_ f: () -> CGFloat, width: CGFloat, scale: CGFloat, lang: String, out: String) -> (Int, Int) {
  W = width; LANG = lang
  DRY = true; let h = ceil(f())
  let pw = Int(width * scale), ph = Int(h * scale)
  let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: pw, pixelsHigh: ph, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
  let g = NSGraphicsContext(bitmapImageRep: rep)!
  let cg = g.cgContext
  cg.translateBy(x: 0, y: CGFloat(ph)); cg.scaleBy(x: scale, y: -scale)
  NSGraphicsContext.current = NSGraphicsContext(cgContext: cg, flipped: true)
  DRY = false; _ = f()
  NSGraphicsContext.current = nil
  try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: root + "/" + out))
  return (Int(width), Int(h))
}

let concepts: [(String, () -> CGFloat)] = [("a-signal", conceptA), ("b-ledger", conceptB), ("c-shelf", conceptC)]
for (id, f) in concepts where CommandLine.arguments.count < 3 {
  for (v, w, sc, lang) in [("desktop-en", 1440.0, 1.0, "en"), ("mobile-en", 390.0, 2.0, "en"), ("desktop-ar", 1440.0, 1.0, "ar"), ("mobile-ar", 390.0, 2.0, "ar")] {
    let r = render(f, width: CGFloat(w), scale: CGFloat(sc), lang: lang, out: "previews/\(id)--\(v).png")
    print(id, v, "css", r.0, "x", r.1)
  }
}

// ---------- boards and video stills ----------
func canvas(_ w: Int, _ h: Int, _ out: String, _ body: () -> Void) {
  let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: w, pixelsHigh: h, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
  let cg = NSGraphicsContext(bitmapImageRep: rep)!.cgContext
  cg.translateBy(x: 0, y: CGFloat(h)); cg.scaleBy(x: 1, y: -1)
  NSGraphicsContext.current = NSGraphicsContext(cgContext: cg, flipped: true)
  W = CGFloat(w); LANG = "en"; DRY = false
  body()
  NSGraphicsContext.current = nil
  try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: root + "/" + out))
}
func pngSize(_ rel: String) -> NSSize { let r = NSBitmapImageRep(data: try! Data(contentsOf: URL(fileURLWithPath: root + "/" + rel)))!; return NSSize(width: r.pixelsWide, height: r.pixelsHigh) }
let meta: [String: (String, String, String, NSColor, NSColor, NSColor)] = [
  "a-signal": ("A · Signal", "Near-black, restrained orange. Senior engineering credibility first, then one deep project story.", "#ff7a2f", hex("#0c0c0e"), hex("#f1eee8"), hex("#ff7a2f")),
  "b-ledger": ("B · Ledger", "Warm paper, deep green ink. Editorial case-study rows; reads like a CV with taste.", "#1d3a2d", hex("#f3eee3"), hex("#1d3a2d"), hex("#1d3a2d")),
  "c-shelf": ("C · Shelf", "Light, iOS-inspired app gallery. The real App Store screenshots carry the proof.", "#0a66d8", hex("#f5f5f7"), hex("#1d1d1f"), hex("#0a66d8")),
]
let boardViews = [("desktop-en", "Desktop · English · 1440"), ("mobile-en", "Mobile · English · 390"), ("mobile-ar", "Mobile · Arabic RTL · 390"), ("desktop-ar", "Desktop · Arabic RTL · 1440")]
for id in ["a-signal", "b-ledger", "c-shelf"] {
  let m = meta[id]!
  // board: desktop EN + desktop AR stacked (scaled to 900 wide), then two mobiles (scaled to 330)
  let dW: CGFloat = 900, mW: CGFloat = 330
  let sz = Dictionary(uniqueKeysWithValues: boardViews.map { ($0.0, pngSize("previews/\(id)--\($0.0).png")) })
  func sh(_ v: String, _ w: CGFloat) -> CGFloat { sz[v]!.height * w / sz[v]!.width }
  let top: CGFloat = 190, colH = max(sh("desktop-en", dW) + 70 + sh("desktop-ar", dW), sh("mobile-en", mW), sh("mobile-ar", mW))
  let bw = 60 + dW + 50 + mW + 40 + mW + 60
  canvas(Int(bw), Int(top + 40 + colH + 60), "previews/board-\(id).png") {
    rect(0, 0, W, 99999, hex("#e9e7e2"))
    rect(0, 0, W, 8, m.5)
    T("PROPOSAL — not the live site · T-225 concept board", F(15, .semibold, .mono), hex("#6b6760"), x: 60, y: 36, w: W - 120, kern: 1)
    T(m.0, F(54, .bold), hex("#1b1b1b"), x: 60, y: 62, w: W - 120)
    T(m.1, F(22), hex("#4a4740"), x: 60, y: 134, w: W - 120)
    func shot(_ v: String, _ label: String, _ x: CGFloat, _ y: CGFloat, _ w: CGFloat) {
      T(label, F(15, .semibold, .mono), hex("#4a4740"), x: x, y: y, w: w)
      rect(x - 1, y + 29, w + 2, sh(v, w) + 2, .clear, r: 6, stroke: hex("#bdb8ae"))
      img("previews/\(id)--\(v).png", x, y + 30, w, sh(v, w), r: 6, top: true)
    }
    shot("desktop-en", boardViews[0].1, 60, top + 20, dW)
    shot("desktop-ar", boardViews[3].1, 60, top + 20 + sh("desktop-en", dW) + 70, dW)
    shot("mobile-en", boardViews[1].1, 60 + dW + 50, top + 20, mW)
    shot("mobile-ar", boardViews[2].1, 60 + dW + 50 + mW + 40, top + 20, mW)
  }
  // video still: first screen of each view, 1920x1080
  canvas(1920, 1080, "video/stills/\(id).png") {
    rect(0, 0, 1920, 1080, m.3)
    T(m.0, F(56, .bold), m.4, x: 96, y: 64, w: 1200)
    T(m.1, F(24), m.4.withAlphaComponent(0.75), x: 96, y: 140, w: 1100)
    T("PROPOSAL", F(18, .semibold, .mono), m.5, x: 1500, y: 84, w: 324, al: .end, kern: 2)
    let y0: CGFloat = 230, dh: CGFloat = 760, dw = dh * 1440 / 1500
    func crop(_ v: String, _ x: CGFloat, _ w: CGFloat, _ h: CGFloat) {
      NSGraphicsContext.saveGraphicsState()
      NSBezierPath(roundedRect: NSRect(x: x, y: y0, width: w, height: h), xRadius: 14, yRadius: 14).addClip()
      img("previews/\(id)--\(v).png", x, y0, w, sh(v, w), top: true)
      NSGraphicsContext.restoreGraphicsState()
      rect(x, y0, w, h, .clear, r: 14, stroke: m.4.withAlphaComponent(0.25))
    }
    crop("desktop-en", 96, dw, dh)
    crop("mobile-en", 96 + dw + 40, 340, dh)
    crop("mobile-ar", 96 + dw + 40 + 340 + 30, 340, dh)
    T("Desktop EN", F(16, .semibold, .mono), m.4.withAlphaComponent(0.7), x: 96, y: y0 + dh + 18, w: dw)
    T("Mobile EN", F(16, .semibold, .mono), m.4.withAlphaComponent(0.7), x: 96 + dw + 40, y: y0 + dh + 18, w: 340)
    T("Mobile AR · RTL", F(16, .semibold, .mono), m.4.withAlphaComponent(0.7), x: 96 + dw + 410, y: y0 + dh + 18, w: 340)
  }
}
canvas(1920, 1080, "video/stills/intro.png") {
  rect(0, 0, 1920, 1080, hex("#111111"))
  T("PROPOSALS — not the live site", F(22, .semibold, .mono), hex("#ff7a2f"), x: 0, y: 360, w: 1920, al: .center, kern: 2)
  T("Three directions for rayantaj.github.io", F(72, .bold), hex("#f4f1ea"), x: 0, y: 410, w: 1920, al: .center)
  T("Signal · Ledger · Shelf  —  each in desktop, mobile and Arabic RTL", F(30), hex("#bdb8ae"), x: 0, y: 520, w: 1920, al: .center)
}
canvas(1920, 1080, "video/stills/outro.png") {
  rect(0, 0, 1920, 1080, hex("#111111"))
  T("Recommendation", F(22, .semibold, .mono), hex("#ff7a2f"), x: 0, y: 330, w: 1920, al: .center, kern: 2)
  T("A · Signal, borrowing Shelf's screenshot row", F(64, .bold), hex("#f4f1ea"), x: 0, y: 380, w: 1920, al: .center)
  T("Senior credibility first, real App Store screens as proof, same email contact.", F(30), hex("#bdb8ae"), x: 0, y: 480, w: 1920, al: .center)
  T("Rayan picks. Full notes in COMPARISON.md", F(24, .regular, .mono), hex("#8d887f"), x: 0, y: 600, w: 1920, al: .center)
}
print("boards and stills done")
