// Draws the intro/outro title cards for the round-4 film (1920x1080).
// Usage: cards <outdir>
import AppKit
let out = CommandLine.arguments[1]
func hex(_ s: String) -> NSColor { var v: UInt64 = 0; Scanner(string: String(s.dropFirst())).scanHexInt64(&v)
  return NSColor(srgbRed: CGFloat((v >> 16) & 255) / 255, green: CGFloat((v >> 8) & 255) / 255, blue: CGFloat(v & 255) / 255, alpha: 1) }
func rounded(_ s: CGFloat, _ w: NSFont.Weight) -> NSFont {
  let f = NSFont.systemFont(ofSize: s, weight: w)
  if let d = f.fontDescriptor.withDesign(.rounded) { return NSFont(descriptor: d, size: s) ?? f }
  return f }
func card(_ name: String, _ lines: [(String, CGFloat, NSFont.Weight, String)]) {
  let W: CGFloat = 1920, H: CGFloat = 1080
  let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: Int(W), pixelsHigh: Int(H), bitsPerSample: 8, samplesPerPixel: 4,
    hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
  NSGraphicsContext.saveGraphicsState(); NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
  hex("#c9ad8a").setFill(); NSBezierPath(rect: CGRect(x: 0, y: 0, width: W, height: H)).fill()
  let total = lines.reduce(CGFloat(0)) { $0 + $1.1 * 1.45 }
  var y = (H + total) / 2
  let ps = NSMutableParagraphStyle(); ps.alignment = .center
  for (t, size, w, c) in lines {
    y -= size * 1.45
    NSAttributedString(string: t, attributes: [.font: rounded(size, w), .foregroundColor: hex(c), .paragraphStyle: ps])
      .draw(in: CGRect(x: 120, y: y, width: W - 240, height: size * 1.4))
  }
  NSGraphicsContext.restoreGraphicsState()
  try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: out + "/" + name))
}
card("intro.png", [
  ("Design proposal · round 4", 40, .semibold, "#8a2b22"),
  ("Rayan's desk, in 3D", 112, .heavy, "#2a2420"),
  ("A toy-sized desk you can poke. Not the live site.", 44, .regular, "#2a2420")])
card("outro.png", [
  ("Phone = real apps · Book = project stories · Envelope = email", 44, .semibold, "#2a2420"),
  ("Plain project list, keyboard and reduced motion included", 40, .regular, "#2a2420"),
  ("Open round-4-3d/index.html to try it", 64, .heavy, "#8a2b22"),
  ("Stills: 3D CPU-rendered from scene.js, HTML layer approximated. Not browser screenshots.", 28, .regular, "#5a4a3a")])
