#if canImport(SwiftUI)
import SwiftUI

/// Draws a brand logo.
///
/// ```swift
/// LiteLogoView(.github, type: .wordmark, size: 24)
/// LiteLogoView(.github, mono: true).foregroundStyle(.secondary)
/// ```
public struct LiteLogoView: View {
  private let scene: LogoScene
  private let size: Double
  private let mono: Bool
  private let title: String

  /// - Parameters:
  ///   - logo: The brand, e.g. `.github`.
  ///   - type: `.icon` or `.wordmark`. Falls back to the type the brand has.
  ///   - size: The height in points. The width follows the logo's proportions.
  ///   - mono: Draws the logo in the foreground style. Only for logos whose `mono` is true; others keep their colors.
  ///   - title: What VoiceOver says: the brand name by default, `""` makes the logo decorative.
  public init(_ logo: LiteLogo, type: LiteLogo.Kind = .icon, size: Double = 32, mono: Bool = false, title: String? = nil) {
    scene = LogoScene(logo.scene(type))
    self.size = size
    self.mono = mono && logo.mono
    self.title = title ?? logo.name
  }

  public var body: some View {
    Canvas { context, area in
      var context = context
      let scale = area.height / scene.height
      context.scaleBy(x: area.width / scene.width, y: scale)
      ScenePlayer(mono: mono, scale: scale).play(scene.steps, in: context)
    }
    .frame(width: size * scene.width / scene.height, height: size)
    .accessibilityElement()
    .accessibilityLabel(Text(verbatim: title))
    .accessibilityAddTraits(.isImage)
    .accessibilityHidden(title.isEmpty)
  }
}
#endif
