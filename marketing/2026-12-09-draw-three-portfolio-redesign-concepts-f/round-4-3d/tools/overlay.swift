// Draws an APPROXIMATION of the HTML layer (title card, object pins, focus panel)
// over a CPU-rendered 3D frame from softrender.cjs, plus a provenance banner.
// The result is a concept preview, not a browser screenshot.
// Usage: overlay <root> <in.png> <in.json> <lang> <mode> <scale> <mobile 0|1> <out.png>
import AppKit
let a = CommandLine.arguments
let root = a[1], lang = a[4], mode = a[5], S = CGFloat(Double(a[6])!), mobile = a[7] == "1", ar = lang == "ar"
var js = try! String(contentsOfFile: root + "/copy.js", encoding: .utf8)
js = String(js[js.firstIndex(of: "{")!...js.lastIndex(of: "}")!])
let C = try! JSONSerialization.jsonObject(with: js.data(using: .utf8)!) as! [String: Any]
let U = (C["ui"] as! [String: [String: Any]])[lang]!
let apps = C["apps"] as! [[String: Any]], jobs = C["jobs"] as! [[String: Any]]
let info = try! JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: a[3]))) as! [String: Any]
let spots = info["spots"] as! [String: [Double]]
let base = NSImage(contentsOfFile: a[2])!
let W = base.size.width, H = base.size.height
func hex(_ s: String, _ al: CGFloat = 1) -> NSColor { var v: UInt64 = 0; Scanner(string: String(s.dropFirst())).scanHexInt64(&v)
  return NSColor(srgbRed: CGFloat((v >> 16) & 255) / 255, green: CGFloat((v >> 8) & 255) / 255, blue: CGFloat(v & 255) / 255, alpha: al) }
let ink = hex("#2a2420"), paper = hex("#fffaf0"), red = hex("#d23c35")
func F(_ s: CGFloat, _ w: NSFont.Weight = .regular, serif: Bool = false) -> NSFont {
  var f = NSFont.systemFont(ofSize: s * S, weight: w)
  if let d = f.fontDescriptor.withDesign(serif ? .serif : .rounded) { f = NSFont(descriptor: d, size: s * S) ?? f }
  return f }
@discardableResult
func T(_ s: String, _ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ f: NSFont, _ c: NSColor = ink, center: Bool = false, maxH: CGFloat = 2000) -> CGFloat {
  let p = NSMutableParagraphStyle(); p.alignment = center ? .center : (ar ? .right : .left); p.baseWritingDirection = ar ? .rightToLeft : .leftToRight
  let str = NSAttributedString(string: s, attributes: [.font: f, .foregroundColor: c, .paragraphStyle: p])
  let r = str.boundingRect(with: CGSize(width: w * S, height: maxH * S), options: [.usesLineFragmentOrigin])
  str.draw(with: CGRect(x: x * S, y: y * S, width: w * S, height: min(r.height, maxH * S) + 2), options: [.usesLineFragmentOrigin, .truncatesLastVisibleLine])
  return min(r.height, maxH * S) / S }
func box(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat, _ fill: NSColor, r: CGFloat = 18, shadow: CGFloat = 5, stroke: Bool = true) {
  let rect = CGRect(x: x * S, y: y * S, width: w * S, height: h * S)
  if shadow > 0 { ink.setFill(); NSBezierPath(roundedRect: rect.offsetBy(dx: (ar ? -shadow : shadow) * S, dy: shadow * S), xRadius: r * S, yRadius: r * S).fill() }
  fill.setFill(); let p = NSBezierPath(roundedRect: rect, xRadius: r * S, yRadius: r * S); p.fill()
  if stroke { ink.setStroke(); p.lineWidth = 2 * S; p.stroke() } }
let cw = W / S, ch = H / S // CSS px
func X(_ x: CGFloat, _ w: CGFloat) -> CGFloat { ar ? cw - x - w : x } // mirror for RTL

let img = NSImage(size: base.size); img.lockFocusFlipped(true)
base.draw(in: CGRect(origin: .zero, size: base.size), from: .zero, operation: .copy, fraction: 1, respectFlipped: true, hints: nil)
let spotsKey = ["phone", "book", "envelope", "badges", "lamp"]
if mode == "overview" || mode == "lamp" {
  // title card
  let tw: CGFloat = mobile ? cw - 24 : 430, tx = X(mobile ? 12 : 22, tw), ty: CGFloat = mobile ? 12 : 18
  let lineW = tw - 32
  let hK = NSAttributedString(string: U["kicker"] as! String, attributes: [.font: F(12, .bold)]).boundingRect(with: CGSize(width: lineW * S, height: 9999), options: .usesLineFragmentOrigin).height / S + 2, hT: CGFloat = mobile ? 34 : 54
  let lineH = NSAttributedString(string: U["line"] as! String, attributes: [.font: F(mobile ? 14 : 15)]).boundingRect(with: CGSize(width: lineW * S, height: 9999), options: .usesLineFragmentOrigin).height / S
  box(tx, ty, tw, 12 + hK + hT + lineH + 16, paper)
  T(U["kicker"] as! String, tx + 16, ty + 12, lineW, F(12, .bold), hex("#8a3a26"))
  T(U["title"] as! String, tx + 16, ty + 12 + hK, lineW, F(mobile ? 30 : 48, .heavy))
  T(U["line"] as! String, tx + 16, ty + 12 + hK + hT, lineW, F(mobile ? 14 : 15))
  // tools
  let chips = ["✉ " + ((U["spots"] as! [String: String])["envelope"]!), U["plain"] as! String, U["lang"] as! String]
  var cx: CGFloat = mobile ? 12 : cw - 22, cy: CGFloat = mobile ? ty + 12 + hK + hT + lineH + 26 : 18
  for (i, c) in chips.enumerated() {
    let fw = NSAttributedString(string: c, attributes: [.font: F(14, .bold)]).size().width / S + 30
    var x = mobile ? cx : cx - fw; if ar { x = cw - x - fw }
    box(x, cy, fw, 40, i == 0 ? red : paper, r: 20, shadow: 0)
    T(c, x, cy + 10, fw, F(14, .bold), i == 0 ? .white : ink, center: true)
    if mobile { cx += fw + 8; if cx > cw - 120 { cx = 12; cy += 48 } } else { cx = cx - fw - 8 }
  }
  // pins
  if mode == "overview" && mobile {
    let names = U["names"] as! [String: String]; var rows: [[String]] = [[]]; var rw: CGFloat = 0
    func bw(_ k: String) -> CGFloat { NSAttributedString(string: names[k]!, attributes: [.font: F(14, .heavy)]).size().width / S + 28 }
    for k in spotsKey { if rw + bw(k) > cw - 16 { rows.append([]); rw = 0 }; rows[rows.count - 1].append(k); rw += bw(k) + 6 }
    var yy = ch - 40 - CGFloat(rows.count) * 50
    for r in rows { let tot = r.map(bw).reduce(0, +) + CGFloat(r.count - 1) * 6; var xx = (cw - tot) / 2
      for k in (ar ? r.reversed() : r) { let w = bw(k); box(xx, yy, w, 44, k == "envelope" ? red : .white, r: 12, shadow: 0); T(names[k]!, xx, yy + 12, w, F(14, .heavy), k == "envelope" ? .white : ink, center: true); xx += w + 6 }
      yy += 50 }
  } else if mode == "overview" {
    for k in spotsKey { guard let p = spots[k] else { continue }
      let label = (U["spots"] as! [String: String])[k]!
      let fw = NSAttributedString(string: label, attributes: [.font: F(14, .heavy)]).size().width / S + 26
      let px = CGFloat(p[0]) / S, py = CGFloat(p[1]) / S
      box(px - fw / 2, py - 52, fw, 38, k == "envelope" ? red : .white, r: 12, shadow: 3)
      T(label, px - fw / 2, py - 43, fw, F(14, .heavy), k == "envelope" ? .white : ink, center: true)
    }
    T(U["hint"] as! String, 0, ch - 84, cw, NSFont(name: ar ? "Farah" : "Bradley Hand", size: 20 * S)!, hex("#6d5137"), center: true)
  } else {
    let t = U["lampOn"] as! String; let fw = min(cw - 40, NSAttributedString(string: t, attributes: [.font: F(16, .heavy)]).size().width / S + 40)
    box((cw - fw) / 2, ch / 2 - 26, fw, 52, ink, r: 14, shadow: 0); T(t, (cw - fw) / 2, ch / 2 - 13, fw, F(16, .heavy), .white, center: true)
  }
  T(U["fine"] as! String, 10, ch - 30, cw - 20, F(13), mode == "lamp" ? hex("#e7dcc8") : hex("#5c4a3a"), center: true)
} else {
  // focus panel
  let pw: CGFloat = mobile ? cw - 16 : min(440, cw * 0.44), phH: CGFloat = mobile ? ch * 0.62 : ch - 32
  let px = mobile ? 8 : X(cw - 16 - pw, pw), py = mobile ? ch - 8 - phH : 16
  box(px, py, pw, phH, paper, r: 22, shadow: 6)
  let names = U["names"] as! [String: String]
  T(names[mode]!, px + 16, py + 22, pw - 170, F(19, .heavy))
  let back = (ar ? "→ " : "← ") + (U["back"] as! String)
  let bw = NSAttributedString(string: back, attributes: [.font: F(15, .heavy)]).size().width / S + 30
  let bx = ar ? px + 14 : px + pw - 14 - bw
  box(bx, py + 12, bw, 44, ink, r: 22, shadow: 0); T(back, bx, py + 24, bw, F(15, .heavy), .white, center: true)
  hex("#d8c7a6").setStroke(); let dl = NSBezierPath(); dl.move(to: CGPoint(x: px * S, y: (py + 68) * S)); dl.line(to: CGPoint(x: (px + pw) * S, y: (py + 68) * S)); dl.lineWidth = 2 * S; dl.setLineDash([6 * S, 5 * S], count: 2, phase: 0); dl.stroke()
  var y = py + 84; let ix = px + 18, iw = pw - 36
  func btn(_ t: String, _ x: CGFloat, _ yy: CGFloat, _ primary: Bool) -> CGFloat {
    let w = NSAttributedString(string: t, attributes: [.font: F(15, .heavy)]).size().width / S + 34
    let xx = ar ? (x + iw - w) : x
    box(xx, yy, w, 44, primary ? red : .white, r: 14, shadow: 0); T(t, xx, yy + 12, w, F(15, .heavy), primary ? .white : ink, center: true); return w }
  if mode == "phone" {
    let app = apps[0]; let id = app["id"] as! String
    var ix0 = ix + (iw - 5 * 48 - 4 * 8) / 2
    for (i, ap) in apps.enumerated() { let icon = NSImage(contentsOfFile: root + "/assets/\(ap["id"] as! String)/icon.webp")!
      let xx = ar ? (2 * ix + iw - ix0 - 48) : ix0
      NSGraphicsContext.saveGraphicsState(); NSBezierPath(roundedRect: CGRect(x: xx * S, y: y * S, width: 48 * S, height: 48 * S), xRadius: 11 * S, yRadius: 11 * S).addClip()
      icon.draw(in: CGRect(x: xx * S, y: y * S, width: 48 * S, height: 48 * S), from: .zero, operation: .sourceOver, fraction: 1, respectFlipped: true, hints: nil); NSGraphicsContext.restoreGraphicsState()
      if i == 0 { ink.setStroke(); let r = NSBezierPath(roundedRect: CGRect(x: (xx - 3) * S, y: (y - 3) * S, width: 54 * S, height: 54 * S), xRadius: 13 * S, yRadius: 13 * S); r.lineWidth = 2 * S; r.stroke() }
      ix0 += 56 }
    y += 62
    let shotW: CGFloat = mobile ? 120 : 200, shotH = shotW * 19.5 / 9
    let shot = NSImage(contentsOfFile: root + "/assets/\(id)/1.webp")!
    let sx = ix + (iw - shotW) / 2
    hex("#ff6b4a").setFill(); NSBezierPath(roundedRect: CGRect(x: (sx - 6) * S, y: (y - 6) * S, width: (shotW + 12) * S, height: (shotH + 12) * S), xRadius: 22 * S, yRadius: 22 * S).fill()
    NSGraphicsContext.saveGraphicsState(); NSBezierPath(roundedRect: CGRect(x: sx * S, y: y * S, width: shotW * S, height: shotH * S), xRadius: 16 * S, yRadius: 16 * S).addClip()
    let sr = shot.size.width / shot.size.height, dw = max(shotW, shotH * sr)
    shot.draw(in: CGRect(x: (sx + (shotW - dw) / 2) * S, y: y * S, width: dw * S, height: shotH * S), from: .zero, operation: .sourceOver, fraction: 1, respectFlipped: true, hints: nil); NSGraphicsContext.restoreGraphicsState()
    y += shotH + 18
    y += T(app["name"] as! String, ix, y, iw, F(24, .heavy)) + 2
    y += T(app["year"] as! String, ix, y, iw, F(14), hex("#7b6a58")) + 8
    y += T((app["summary"] as! [String: String])[lang]!, ix, y, iw, F(16)) + 14
    _ = btn(U["open"] as! String, ix, y, true)
  } else if mode == "book" {
    let app = apps[0]
    y += T("\(U["chapter"] as! String) 1 \(U["of"] as! String) 5 · \(app["year"] as! String)", ix, y, iw, F(14), hex("#7b6a58")) + 6
    y += T(app["name"] as! String, ix, y, iw, F(26, .heavy, serif: true)) + 10
    for (k, v) in [("itch", (app["itch"] as! [String: String])[lang]!), ("shipped", (app["summary"] as! [String: String])[lang]!)] {
      y += T(U[k] as! String, ix, y, iw, F(13, .bold), hex("#8a3a26")) + 3
      y += T(v, ix, y, iw, F(17, serif: true)) + 12 }
    y += T(U["inside"] as! String, ix, y, iw, F(13, .bold), hex("#8a3a26")) + 3
    for m in ((app["more"] as! [String: [String]])[lang]!) { y += T("• " + m, ix, y, iw, F(16, serif: true)) + 6 }
    y += 10; let w1 = btn(U["prevPage"] as! String, ix, y, false); _ = w1; _ = btn(U["nextPage"] as! String, ix + (ar ? -iw + w1 + 10 + iw - (iw - w1 - 10) : w1 + 10) - (ar ? 0 : 0), y, false)
  } else if mode == "envelope" {
    y += T(U["mailTitle"] as! String, ix, y, iw, F(20, .heavy)) + 8
    y += T(U["mailBody"] as! String, ix, y, iw, F(16)) + 12
    let p = NSMutableParagraphStyle(); p.alignment = ar ? .right : .left
    NSAttributedString(string: C["email"] as! String, attributes: [.font: F(19, .heavy), .foregroundColor: hex("#2d5fa8"), .paragraphStyle: p]).draw(in: CGRect(x: ix * S, y: y * S, width: iw * S, height: 30 * S)); y += 40
    let w1 = btn(U["mailOpen"] as! String, ix, y, true)
    _ = btn(U["mailCopy"] as! String, ar ? ix - w1 - 10 : ix + w1 + 10, y, false); y += 56
    _ = btn("LinkedIn", ix, y, false); y += 58
    T(U["mailNote"] as! String, ix, y, iw, F(14), hex("#7b6a58"))
  } else if mode == "badges" {
    y += T(U["jobsBody"] as! String, ix, y, iw, F(16)) + 12
    for j in jobs { box(ix, y, iw, 64, .white, r: 14, shadow: 0); hex(j["color"] as! String).setFill(); NSBezierPath(rect: CGRect(x: (ar ? ix + iw - 10 : ix) * S, y: y * S, width: 10 * S, height: 64 * S)).fill()
      T((j["org"] as! [String: String])[lang]!, ix + 18, y + 8, iw - 30, F(16, .heavy))
      T((j["role"] as! [String: String])[lang]! + ((j["when"] as? [String: String]).map { " · " + $0[lang]! } ?? ""), ix + 18, y + 34, iw - 30, F(14)); y += 74 }
  }
}
// provenance banner
let ban = mobile
  ? (ar ? "معاينة مفهوم: ثلاثي الأبعاد من scene.js، والواجهة تقريبية. مو لقطة متصفح."
        : "Concept preview: 3D from scene.js, HTML layer approximated. Not a browser screenshot.")
  : (ar ? "معاينة مفهوم: الطبقة ثلاثية الأبعاد مرسومة بالمعالج من scene.js، وطبقة HTML مرسومة تقريبيًا. مو لقطة متصفح."
        : "Concept preview: 3D layer CPU-rendered from scene.js; HTML layer drawn as an approximation. Not a browser screenshot.")
hex("#000000", 0.72).setFill(); NSBezierPath(rect: CGRect(x: 0, y: H - 22 * S, width: W, height: 22 * S)).fill()
T(ban, 6, ch - 18, cw - 12, F(mobile ? 9 : 11, .semibold), .white, center: true, maxH: 16)
img.unlockFocus()
let rep = NSBitmapImageRep(data: img.tiffRepresentation!)!
try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: a[8]))
