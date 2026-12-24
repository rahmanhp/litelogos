#if canImport(SwiftUI) && os(macOS)
import ImageIO
import SwiftUI
import UniformTypeIdentifiers
import XCTest

@testable import LiteDSLogos

final class RenderTests: XCTestCase {
  /// Set LITEDS_RENDERS to a folder to keep the images, for a visual check against the SVG files.
  private let renders = ProcessInfo.processInfo.environment["LITEDS_RENDERS"].map { URL(fileURLWithPath: $0, isDirectory: true) }

  @MainActor
  private func image(_ view: some View) throws -> CGImage {
    let renderer = ImageRenderer(content: view)
    renderer.scale = 1
    return try XCTUnwrap(renderer.cgImage)
  }

  private func pixels(_ image: CGImage) throws -> [UInt8] {
    var bytes = [UInt8](repeating: 0, count: image.width * image.height * 4)
    let context = try XCTUnwrap(
      CGContext(
        data: &bytes, width: image.width, height: image.height, bitsPerComponent: 8, bytesPerRow: image.width * 4,
        space: XCTUnwrap(CGColorSpace(name: CGColorSpace.sRGB)), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue))
    context.draw(image, in: CGRect(x: 0, y: 0, width: image.width, height: image.height))
    return bytes
  }

  @MainActor
  func testEveryLogoDraws() throws {
    if let renders { try FileManager.default.createDirectory(at: renders, withIntermediateDirectories: true) }
    for logo in LiteLogo.all {
      for type in logo.types {
        try autoreleasepool {
          let image = try image(LiteLogoView(logo, type: type, size: renders == nil ? 32 : 128))
          XCTAssertTrue(try pixels(image).contains { $0 > 0 }, "\(logo.slug) \(type) is blank")
          guard let renders else { return }
          let file = renders.appendingPathComponent("\(type.rawValue)__\(logo.slug).png") as CFURL
          let destination = try XCTUnwrap(CGImageDestinationCreateWithURL(file, UTType.png.identifier as CFString, 1, nil))
          CGImageDestinationAddImage(destination, image, nil)
          XCTAssertTrue(CGImageDestinationFinalize(destination))
        }
      }
    }
  }

  @MainActor
  func testMonoFollowsTheForegroundStyle() throws {
    let red = LiteLogoView(.github, mono: true).foregroundStyle(Color(.sRGB, red: 1, green: 0, blue: 0))
    let bytes = try pixels(image(red))
    for i in stride(from: 0, to: bytes.count, by: 4) where bytes[i + 3] > 250 {
      XCTAssertGreaterThan(bytes[i], 240)
      XCTAssertLessThan(bytes[i + 1], 15)
    }
  }

  @MainActor
  func testSizeIsTheHeight() throws {
    let scene = LogoScene(LiteLogo.github.scene(.wordmark))
    let image = try image(LiteLogoView(.github, type: .wordmark, size: 40))
    XCTAssertEqual(image.height, 40)
    XCTAssertEqual(Double(image.width), 40 * scene.width / scene.height, accuracy: 1)
  }
}
#endif
