#if canImport(SwiftUI)
import ImageIO
import SwiftUI

/// Draws the steps of a scene in a SwiftUI canvas.
struct ScenePlayer {
  /// Draws every color in the foreground style of the view.
  let mono: Bool
  /// Pixels of blur per unit are worked out from the size the logo is drawn at.
  let scale: Double

  func play(_ steps: [LogoScene.Step], in context: GraphicsContext, scale: Double? = nil) {
    let scale = scale ?? self.scale
    for step in steps {
      switch step {
      case let .fill(outline, evenOdd, paint):
        fill(outline.path, paint, FillStyle(eoFill: evenOdd), in: context)
      case let .stroke(outline, style, paint):
        let stroke = StrokeStyle(
          lineWidth: style.width, lineCap: [.butt, .round, .square][style.cap], lineJoin: [.miter, .round, .bevel][style.join],
          miterLimit: style.miter)
        fill(outline.path.strokedPath(stroke), paint, FillStyle(), in: context)
      case let .picture(data, width, height):
        guard let source = CGImageSourceCreateWithData(data as CFData, nil), let image = CGImageSourceCreateImageAtIndex(source, 0, nil)
        else { continue }
        context.draw(Image(decorative: image, scale: 1), in: CGRect(x: 0, y: 0, width: width, height: height))
      case let .transform(matrix, steps):
        var inner = context
        inner.concatenate(matrix.affine)
        play(steps, in: inner, scale: scale * matrix.scale)
      case let .clip(outline, evenOdd, steps):
        var inner = context
        inner.clip(to: outline.path, style: FillStyle(eoFill: evenOdd))
        play(steps, in: inner, scale: scale)
      case let .layer(opacity, blend, steps):
        var outer = context
        outer.opacity *= opacity
        outer.blendMode = [.normal, .multiply, .screen, .darken, .lighten, .softLight][blend]
        outer.drawLayer { play(steps, in: $0, scale: scale) }
      case let .blur(sigma, steps):
        var outer = context
        outer.addFilter(.blur(radius: sigma * scale))
        outer.drawLayer { play(steps, in: $0, scale: scale) }
      case let .shadows(shadows, steps):
        for shadow in shadows {
          silhouette(of: steps, shadow, in: context, scale: scale)
        }
        play(steps, in: context, scale: scale)
      case let .innerShadow(shadow, steps):
        play(steps, in: context, scale: scale)
        // The color, kept inside the shape and cut by the shifted, blurred shape.
        var inside = context
        inside.clipToLayer { play(steps, in: $0, scale: scale) }
        inside.drawLayer { layer in
          layer.fill(Path(CGRect(x: -1e4, y: -1e4, width: 2e4, height: 2e4)), with: .color(shadow.color.color))
          var cut = layer
          cut.blendMode = .destinationOut
          cut.translateBy(x: shadow.dx, y: shadow.dy)
          cut.addFilter(.blur(radius: shadow.sigma * scale))
          cut.drawLayer { play(steps, in: $0, scale: scale) }
        }
      case let .mask(luminance, mask, steps):
        var masked = context
        masked.clipToLayer { layer in
          let player = ScenePlayer(mono: false, scale: self.scale)
          if luminance {
            var gray = layer
            gray.addFilter(.luminanceToAlpha)
            gray.drawLayer { player.play(mask, in: $0, scale: scale) }
          } else {
            player.play(mask, in: layer, scale: scale)
          }
        }
        play(steps, in: masked, scale: scale)
      }
    }
  }

  /// One drop shadow: the shape in the shadow's color, shifted and blurred.
  private func silhouette(of steps: [LogoScene.Step], _ shadow: LogoScene.Shadow, in context: GraphicsContext, scale: Double) {
    var outer = context
    outer.translateBy(x: shadow.dx, y: shadow.dy)
    outer.addFilter(.blur(radius: shadow.sigma * scale))
    outer.drawLayer { layer in
      layer.drawLayer { play(steps, in: $0, scale: scale) }
      var tint = layer
      tint.blendMode = .sourceIn
      tint.fill(Path(CGRect(x: -1e4, y: -1e4, width: 2e4, height: 2e4)), with: .color(shadow.color.color))
    }
  }

  private func fill(_ path: Path, _ paint: LogoScene.Paint, _ style: FillStyle, in context: GraphicsContext) {
    if mono {
      var inner = context
      if case let .color(color) = paint { inner.opacity *= color.alpha }
      inner.fill(path, with: .foreground, style: style)
      return
    }
    switch paint {
    case let .color(color):
      context.fill(path, with: .color(color.color), style: style)
    case let .linear(start, end, stops):
      context.fill(path, with: .linearGradient(stops.gradient, startPoint: start.cg, endPoint: end.cg), style: style)
    case let .radial(matrix, stops):
      // The circle becomes an ellipse by drawing the path, brought back to the circle's space, under its matrix.
      let affine = matrix.affine
      guard matrix.scale > 0 else { return context.fill(path, with: .color(stops[stops.count - 1].color.color), style: style) }
      var inner = context
      inner.concatenate(affine)
      inner.fill(
        path.applying(affine.inverted()), with: .radialGradient(stops.gradient, center: .zero, startRadius: 0, endRadius: 1), style: style)
    }
  }
}

extension LogoScene.Matrix {
  var affine: CGAffineTransform { CGAffineTransform(a: a, b: b, c: c, d: d, tx: tx, ty: ty) }
  var scale: Double { abs(a * d - b * c).squareRoot() }
}

extension LogoScene.Point {
  var cg: CGPoint { CGPoint(x: x, y: y) }
}

extension LogoScene.RGBA {
  var color: Color { Color(.sRGB, red: red, green: green, blue: blue, opacity: alpha) }
}

extension [LogoScene.Stop] {
  var gradient: Gradient { Gradient(stops: map { Gradient.Stop(color: $0.color.color, location: $0.offset) }) }
}

extension LogoScene.Outline {
  var path: Path {
    Path { path in
      for segment in segments {
        switch segment {
        case let .move(p): path.move(to: p.cg)
        case let .line(p): path.addLine(to: p.cg)
        case let .quad(control, p): path.addQuadCurve(to: p.cg, control: control.cg)
        case let .cubic(first, second, p): path.addCurve(to: p.cg, control1: first.cg, control2: second.cg)
        case .close: path.closeSubpath()
        }
      }
    }
  }
}
#endif
