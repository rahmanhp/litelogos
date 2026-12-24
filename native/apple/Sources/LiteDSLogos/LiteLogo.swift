/// One brand: its name and every logo it has. Use the ready-made ones, such as `LiteLogo.github`.
public struct LiteLogo: Hashable, Identifiable, Sendable {
  /// The two kinds of logo a brand can have.
  public enum Kind: String, CaseIterable, Sendable {
    case icon, wordmark
  }

  /// The brand name as the trademark is written, e.g. "GitHub".
  public let name: String
  /// The name in URLs and files, e.g. "github".
  public let slug: String
  /// Whether the logo has a one-color version.
  public let mono: Bool

  private let icon: String?
  private let wordmark: String?

  init(name: String, slug: String, mono: Bool, icon: String? = nil, wordmark: String? = nil) {
    self.name = name
    self.slug = slug
    self.mono = mono
    self.icon = icon
    self.wordmark = wordmark
  }

  public var id: String { slug }

  /// The types this brand has.
  public var types: [Kind] {
    (icon == nil ? [] : [.icon]) + (wordmark == nil ? [] : [.wordmark])
  }

  /// The scene of the asked type, or of the type the brand has.
  func scene(_ type: Kind) -> String {
    (type == .wordmark ? wordmark : icon) ?? icon ?? wordmark ?? "1 1"
  }

  public static func == (a: LiteLogo, b: LiteLogo) -> Bool { a.slug == b.slug }

  public func hash(into hasher: inout Hasher) { hasher.combine(slug) }
}
