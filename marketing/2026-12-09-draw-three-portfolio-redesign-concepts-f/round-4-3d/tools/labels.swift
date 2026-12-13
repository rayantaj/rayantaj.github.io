// Generates the label textures the 3D desk uses (book cover, envelope, badges,
// sticky note, wall note, phone home screen), in English and Arabic, from copy.js.
// The browser prototype and the preview renderer load the SAME PNGs.
// Usage: swiftc -O tools/labels.swift -o $TMPDIR/labels && $TMPDIR/labels <round-4-3d folder>
import AppKit
let root = CommandLine.arguments[1]
var js = try! String(contentsOfFile: root + "/copy.js", encoding: .utf8)
js = String(js[js.firstIndex(of: "{")!...js.lastIndex(of: "}")!])
let C = try! JSONSerialization.jsonObject(with: js.data(using: .utf8)!) as! [String: Any]
let apps = C["apps"] as! [[String: Any]]
let jobs = C["jobs"] as! [[String: Any]]
let ui = C["ui"] as! [String: [String: Any]]
let out = root + "/assets/labels/"
try? FileManager.default.createDirectory(atPath: out, withIntermediateDirectories: true)

func hex(_ s: String, _ a: CGFloat = 1) -> NSColor {
  var v: UInt64 = 0; Scanner(string: String(s.dropFirst())).scanHexInt64(&v)
  return NSColor(srgbRed: CGFloat((v >> 16) & 255) / 255, green: CGFloat((v >> 8) & 255) / 255, blue: CGFloat(v & 255) / 255, alpha: a)
}
func font(_ size: CGFloat, _ w: NSFont.Weight = .regular, rounded: Bool = false, serif: Bool = false, hand: Bool = false, ar: Bool = false) -> NSFont {
  if hand { return NSFont(name: ar ? "Farah" : "Bradley Hand", size: size) ?? NSFont.systemFont(ofSize: size, weight: w) }
  var f = NSFont.systemFont(ofSize: size, weight: w)
  if rounded, let d = f.fontDescriptor.withDesign(.rounded) { f = NSFont(descriptor: d, size: size) ?? f }
  if serif, let d = f.fontDescriptor.withDesign(.serif) { f = NSFont(descriptor: d, size: size) ?? f }
  return f
}
// Draw text in a rect (top-left origin coordinates, flipped context).
func text(_ s: String, _ r: CGRect, _ f: NSFont, _ c: NSColor, align: NSTextAlignment = .left, rtl: Bool = false, line: CGFloat = 1.15) {
  let p = NSMutableParagraphStyle(); p.alignment = align; p.lineHeightMultiple = line
  p.baseWritingDirection = rtl ? .rightToLeft : .leftToRight
  NSAttributedString(string: s, attributes: [.font: f, .foregroundColor: c, .paragraphStyle: p])
    .draw(with: r, options: [.usesLineFragmentOrigin, .truncatesLastVisibleLine])
}
func canvas(_ w: Int, _ h: Int, _ name: String, _ draw: (CGContext) -> Void) {
  let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: w, pixelsHigh: h, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
  let g = NSGraphicsContext(bitmapImageRep: rep)!
  NSGraphicsContext.saveGraphicsState(); NSGraphicsContext.current = g
  let cg = g.cgContext; cg.translateBy(x: 0, y: CGFloat(h)); cg.scaleBy(x: 1, y: -1)
  let fg = NSGraphicsContext(cgContext: cg, flipped: true); NSGraphicsContext.current = fg
  draw(cg)
  NSGraphicsContext.restoreGraphicsState()
  try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: out + name + ".png"))
}
func fill(_ cg: CGContext, _ r: CGRect, _ c: NSColor, radius: CGFloat = 0) {
  c.setFill(); NSBezierPath(roundedRect: r, xRadius: radius, yRadius: radius).fill()
}

for lang in ["en", "ar"] {
  let U = ui[lang]!; let ar = lang == "ar"; let al: NSTextAlignment = ar ? .right : .left
  // Book cover: tomato cloth with a cream paper label.
  canvas(512, 640, "book-cover-\(lang)") { cg in
    fill(cg, CGRect(x: 0, y: 0, width: 512, height: 640), hex("#c4472f"))
    for i in stride(from: 0, to: 640, by: 6) { hex("#b23d27", 0.35).setFill(); NSRect(x: 0, y: CGFloat(i), width: 512, height: 2).fill() }
    fill(cg, CGRect(x: 70, y: 150, width: 372, height: 250), hex("#f6ecd6"), radius: 10)
    hex("#2a2420").setStroke(); let b = NSBezierPath(roundedRect: CGRect(x: 82, y: 162, width: 348, height: 226), xRadius: 6, yRadius: 6); b.lineWidth = 3; b.stroke()
    text(ar ? "حكايات\nالمشاريع" : "Project\nStories", CGRect(x: 96, y: 182, width: 320, height: 150), font(ar ? 58 : 62, .heavy, serif: !ar), hex("#2a2420"), align: .center, rtl: ar, line: 0.95)
    text(ar ? "خمسة فصول قصيرة" : "five short chapters", CGRect(x: 96, y: 336, width: 320, height: 40), font(24, .medium, serif: !ar), hex("#8a3a26"), align: .center, rtl: ar)
    text(ar ? "اضغط لتفتحه" : "tap to open", CGRect(x: 60, y: 520, width: 392, height: 50), font(34, .bold, hand: true, ar: ar), hex("#ffe9c2"), align: .center, rtl: ar)
  }
  // Envelope: airmail border, address, stamp.
  canvas(768, 480, "envelope-\(lang)") { cg in
    fill(cg, CGRect(x: 0, y: 0, width: 768, height: 480), hex("#fbf5ea"))
    for i in stride(from: -40, to: 820, by: 56) {
      for (k, col) in ["#d23c35", "#2d5fa8"].enumerated() {
        col == "" ? () : hex(col).setFill()
        let x = CGFloat(i + k * 28)
        for (y0, y1) in [(0.0, 22.0), (458.0, 480.0)] { let p = NSBezierPath(); p.move(to: CGPoint(x: x, y: y0)); p.line(to: CGPoint(x: x + 22, y: y0)); p.line(to: CGPoint(x: x + 36, y: y1)); p.line(to: CGPoint(x: x + 14, y: y1)); p.close(); p.fill() }
      }
    }
    // stamp
    let sx: CGFloat = ar ? 48 : 588
    fill(cg, CGRect(x: sx, y: 50, width: 132, height: 156), hex("#f3c64b"), radius: 4)
    text("🦆", CGRect(x: sx, y: 78, width: 132, height: 80), font(64), .black, align: .center)
    text(ar ? "بريد المكتب" : "DESK POST", CGRect(x: sx, y: 160, width: 132, height: 30), font(20, .heavy, rounded: true), hex("#7a4b10"), align: .center, rtl: ar)
    let ax: CGFloat = ar ? 250 : 60
    text(ar ? "إلى:" : "To:", CGRect(x: ax, y: 60, width: 460, height: 40), font(30, .bold, hand: true, ar: ar), hex("#5a5550"), align: al, rtl: ar)
    text(ar ? "ريان تاج" : "Rayan Taj", CGRect(x: ar ? 120 : 60, y: 100, width: 590, height: 90), font(70, .heavy, rounded: true), hex("#1f2a44"), align: al, rtl: ar)
    text(C["email"] as! String, CGRect(x: 60, y: 210, width: 648, height: 60), font(40, .semibold, rounded: true), hex("#2d5fa8"), align: .center)
    fill(cg, CGRect(x: 200, y: 312, width: 368, height: 92), hex("#d23c35"), radius: 46)
    text(ar ? "اكتب لريان" : "Write to Rayan", CGRect(x: 200, y: 330, width: 368, height: 70), font(42, .heavy, rounded: true), .white, align: .center, rtl: ar)
  }
  // Badges (one per job): name card on a lanyard clip.
  for (i, j) in jobs.enumerated() {
    let col = hex(j["color"] as! String)
    canvas(320, 448, "badge-\(i + 1)-\(lang)") { cg in
      fill(cg, CGRect(x: 0, y: 0, width: 320, height: 448), hex("#fdfaf3"), radius: 26)
      fill(cg, CGRect(x: 0, y: 0, width: 320, height: 120), col, radius: 26); fill(cg, CGRect(x: 0, y: 70, width: 320, height: 50), col)
      fill(cg, CGRect(x: 120, y: 28, width: 80, height: 18), hex("#ffffff", 0.85), radius: 9)
      text(ar ? "بطاقة دوام" : "DAY JOB", CGRect(x: 20, y: 64, width: 280, height: 40), font(24, .heavy, rounded: true), .white, align: .center, rtl: ar)
      let org = (j["org"] as! [String: String])[lang]!
      text(org, CGRect(x: 22, y: 146, width: 276, height: 130), font(org.count > 14 ? 34 : 44, .heavy, rounded: true), hex("#1d1d24"), align: .center, rtl: ar, line: 1.0)
      text((j["role"] as! [String: String])[lang]!, CGRect(x: 22, y: 290, width: 276, height: 80), font(27, .semibold), hex("#4a4a55"), align: .center, rtl: ar)
      if let w = j["when"] as? [String: String] { text(w[lang]!, CGRect(x: 22, y: 380, width: 276, height: 40), font(24, .medium), col, align: .center, rtl: ar) }
    }
  }
  canvas(320, 320, "sticky-\(lang)") { cg in
    fill(cg, CGRect(x: 0, y: 0, width: 320, height: 320), hex("#ffe066"))
    fill(cg, CGRect(x: 0, y: 0, width: 320, height: 40), hex("#f5d34f"))
    text(U["sticky"] as! String, CGRect(x: 26, y: 64, width: 268, height: 240), font(ar ? 36 : 32, .bold, hand: true, ar: ar), hex("#3b3320"), align: .center, rtl: ar, line: 1.05)
  }
  canvas(1024, 200, "wall-\(lang)") { cg in
    fill(cg, CGRect(x: 0, y: 0, width: 1024, height: 200), hex("#fffdf7"))
    text(U["fine"] as! String, CGRect(x: 40, y: 38, width: 944, height: 140), font(ar ? 46 : 44, .bold, hand: true, ar: ar), hex("#3a3530"), align: .center, rtl: ar, line: 1.05)
  }
  // Phone home screen: real app icons in a grid.
  canvas(400, 840, "home-\(lang)") { cg in
    let grad = NSGradient(colors: [hex("#ffd6a5"), hex("#fdffb6"), hex("#caffbf")])!
    grad.draw(in: CGRect(x: 0, y: 0, width: 400, height: 840), angle: -90)
    text("9:41", CGRect(x: 30, y: 22, width: 340, height: 40), font(26, .bold, rounded: true), hex("#222"), align: .center)
    text(ar ? "تطبيقات ريان" : "Rayan's apps", CGRect(x: 20, y: 90, width: 360, height: 60), font(40, .heavy, rounded: true), hex("#222"), align: .center, rtl: ar)
    for (i, a) in apps.enumerated() {
      let col = i % 2, row = i / 2
      let cx = ar ? CGFloat(1 - col) : CGFloat(col)
      var x = 60 + cx * 170, y = 190 + CGFloat(row) * 200
      if i == 4 { x = 145 }
      let id = a["id"] as! String
      if let img = NSImage(contentsOfFile: root + "/assets/\(id)/icon.webp") {
        NSGraphicsContext.saveGraphicsState()
        NSBezierPath(roundedRect: CGRect(x: x, y: y, width: 110, height: 110), xRadius: 26, yRadius: 26).addClip()
        img.draw(in: CGRect(x: x, y: y, width: 110, height: 110), from: .zero, operation: .sourceOver, fraction: 1, respectFlipped: true, hints: nil)
        NSGraphicsContext.restoreGraphicsState()
      } else { print("MISSING icon", id) }
      text((a["name"] as! String), CGRect(x: x - 30, y: y + 116, width: 170, height: 34), font(20, .semibold, rounded: true), hex("#222"), align: .center)
    }
    fill(cg, CGRect(x: 130, y: 806, width: 140, height: 10), hex("#222", 0.6), radius: 5)
  }
}
print("labels written to", out)
