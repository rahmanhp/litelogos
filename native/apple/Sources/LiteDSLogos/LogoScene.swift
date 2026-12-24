import Foundation

/// A logo as drawing steps, in the units of its view box. The format is described in scripts/native/scene.ts.
struct LogoScene: Sendable {
  let width: Double
  let height: Double
  let steps: [Step]

  indirect enum Step: Sendable {
    case fill(Outline, evenOdd: Bool, Paint)
    case stroke(Outline, StrokeStyle, Paint)
    case picture(Data, width: Double, height: Double)
    case transform(Matrix, [Step])
    case clip(Outline, evenOdd: Bool, [Step])
    case layer(opacity: Double, blend: Int, [Step])
    case blur(Double, [Step])
    case shadows([Shadow], [Step])
    case innerShadow(Shadow, [Step])
    case mask(luminance: Bool, mask: [Step], [Step])
  }

  struct StrokeStyle: Sendable {
    let width: Double
    let cap: Int
    let join: Int
    let miter: Double
  }

  struct Shadow: Sendable {
    let dx: Double
    let dy: Double
    let sigma: Double
    let color: RGBA
  }

  struct Matrix: Sendable {
    let a, b, c, d, tx, ty: Double
  }

  struct Point: Sendable, Equatable {
    var x: Double
    var y: Double
  }

  struct RGBA: Sendable, Equatable {
    let red, green, blue, alpha: Double
  }

  struct Stop: Sendable {
    let offset: Double
    let color: RGBA
  }

  enum Paint: Sendable {
    case color(RGBA)
    case linear(Point, Point, [Stop])
    /// The matrix places the unit circle.
    case radial(Matrix, [Stop])
  }

  /// A path with absolute points.
  struct Outline: Sendable {
    enum Segment: Sendable, Equatable {
      case move(Point)
      case line(Point)
      case quad(Point, Point)
      case cubic(Point, Point, Point)
      case close
    }
    let segments: [Segment]
  }
}

extension LogoScene {
  init(_ source: String) {
    var reader = Reader(records: source.split(separator: "|"))
    let size = reader.records[0].split(separator: " ").map(Self.number)
    width = size[0]
    height = size[1]
    steps = reader.group()
  }

  private static func number(_ text: Substring) -> Double { Double(text) ?? 0 }

  private static func numbers(_ text: Substring) -> [Double] { text.split(separator: ",").map(number) }

  private struct Reader {
    let records: [Substring]
    var next = 1

    init(records: [Substring]) { self.records = records }

    mutating func group() -> [Step] {
      var steps: [Step] = []
      while next < records.count {
        let record = records[next]
        next += 1
        if record == "x" || record == "n" { break }
        if let step = step(record.first!, record.dropFirst(2)) { steps.append(step) }
      }
      return steps
    }

    private mutating func step(_ kind: Character, _ body: Substring) -> Step? {
      switch kind {
      case "f", "e":
        let parts = body.split(separator: " ", maxSplits: 1)
        return .fill(outline(parts[1]), evenOdd: kind == "e", paint(parts[0]))
      case "s":
        let parts = body.split(separator: " ", maxSplits: 2)
        let v = numbers(parts[0])
        let style = StrokeStyle(width: v[0], cap: Int(v[1]), join: Int(v[2]), miter: v[3])
        return .stroke(outline(parts[2]), style, paint(parts[1]))
      case "p":
        let parts = body.split(separator: " ", maxSplits: 1)
        let size = numbers(parts[0])
        let base64 = String(parts[1])
        return Data(base64Encoded: base64).map { .picture($0, width: size[0], height: size[1]) }
      case "t": return .transform(matrix(numbers(body)), group())
      case "c", "k": return .clip(outline(body), evenOdd: kind == "k", group())
      case "g":
        let v = numbers(body)
        return .layer(opacity: v[0], blend: Int(v[1]), group())
      case "b": return .blur(number(body), group())
      case "d": return .shadows(body.split(separator: ";").map(shadow), group())
      case "i": return .innerShadow(shadow(body), group())
      case "m": return .mask(luminance: body == "1", mask: group(), group())
      default: return nil
      }
    }

    private func matrix(_ v: [Double]) -> Matrix { Matrix(a: v[0], b: v[1], c: v[2], d: v[3], tx: v[4], ty: v[5]) }

    private func shadow(_ text: Substring) -> Shadow {
      let parts = text.split(separator: ",")
      return Shadow(dx: number(parts[0]), dy: number(parts[1]), sigma: number(parts[2]), color: color(parts[3]))
    }

    private func color(_ hex: Substring) -> RGBA {
      let value = UInt32(hex, radix: 16) ?? 0
      let rgba = hex.count == 8 ? value : value << 8 | 0xFF
      let channel = { (shift: UInt32) in Double(rgba >> shift & 0xFF) / 255 }
      return RGBA(red: channel(24), green: channel(16), blue: channel(8), alpha: channel(0))
    }

    private func paint(_ text: Substring) -> Paint {
      let parts = text.split(separator: ";")
      if parts.count == 1 { return .color(color(text)) }
      let v = numbers(parts[0].dropFirst())
      let stops = parts.dropFirst().map { part -> Stop in
        let pair = part.split(separator: ",")
        return Stop(offset: number(pair[0]), color: color(pair[1]))
      }
      if text.first == "R" { return .radial(matrix(v), stops) }
      let (start, end) = (Point(x: v[0], y: v[1]), Point(x: v[2], y: v[3]))
      // SVG paints a gradient without a length in its last color.
      return start == end || stops.count < 2 ? .color(stops[stops.count - 1].color) : .linear(start, end, stops)
    }

    /// Reads relative m, l, h, v, c, q and z commands.
    private func outline(_ text: Substring) -> Outline {
      var segments: [Outline.Segment] = []
      var here = Point(x: 0, y: 0)
      var start = here
      var values: [Double] = []
      let bytes = Array(text.utf8)
      var at = 0
      while at < bytes.count {
        let command = bytes[at]
        at += 1
        values.removeAll(keepingCapacity: true)
        while at < bytes.count, bytes[at] < 97 { // up to the next letter
          if bytes[at] == 32 { at += 1 }
          values.append(Self.decimal(bytes, &at))
        }
        let point = { (i: Int) in Point(x: here.x + values[i], y: here.y + values[i + 1]) }
        switch command {
        case UInt8(ascii: "m"):
          here = point(0)
          start = here
          segments.append(.move(here))
        case UInt8(ascii: "l"):
          here = point(0)
          segments.append(.line(here))
        case UInt8(ascii: "h"):
          here.x += values[0]
          segments.append(.line(here))
        case UInt8(ascii: "v"):
          here.y += values[0]
          segments.append(.line(here))
        case UInt8(ascii: "q"):
          let end = point(2)
          segments.append(.quad(point(0), end))
          here = end
        case UInt8(ascii: "c"):
          let end = point(4)
          segments.append(.cubic(point(0), point(2), end))
          here = end
        default:
          segments.append(.close)
          here = start
        }
      }
      return Outline(segments: segments)
    }

    /// Reads one number (-12.34 or .5); much faster than going through String.
    private static func decimal(_ bytes: [UInt8], _ at: inout Int) -> Double {
      let negative = at < bytes.count && bytes[at] == 45
      if negative { at += 1 }
      var digits = 0.0
      var scale = 1.0
      var fraction = false
      while at < bytes.count {
        let byte = bytes[at]
        if byte == 46 {
          fraction = true
        } else if byte >= 48, byte <= 57 {
          digits = digits * 10 + Double(byte - 48)
          if fraction { scale *= 10 }
        } else {
          break
        }
        at += 1
      }
      return (negative ? -digits : digits) / scale
    }
  }
}
