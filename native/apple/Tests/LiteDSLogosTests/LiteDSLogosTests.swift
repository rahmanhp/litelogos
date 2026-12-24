import XCTest

@testable import LiteDSLogos

final class LiteDSLogosTests: XCTestCase {
  func testEveryLogoIsRead() {
    XCTAssertEqual(Set(LiteLogo.all.map(\.slug)).count, LiteLogo.all.count)
    for logo in LiteLogo.all {
      XCTAssertFalse(logo.types.isEmpty, logo.slug)
      for type in logo.types {
        let scene = LogoScene(logo.scene(type))
        XCTAssertGreaterThan(scene.width, 0, logo.slug)
        XCTAssertGreaterThan(scene.height, 0, logo.slug)
        XCTAssertFalse(scene.steps.isEmpty, logo.slug)
      }
    }
  }

  func testTypeFallsBackToTheOneTheBrandHas() throws {
    let logo = try XCTUnwrap(LiteLogo.all.first { $0.types == [.icon] })
    XCTAssertEqual(logo.scene(.wordmark), logo.scene(.icon))
  }

  func testPathCommands() {
    let scene = LogoScene("10 20|e FF000080 m1 2h3v-.5l-1.5 4q1 1 2 0c1 1 2 2 3 3z")
    guard case let .fill(outline, evenOdd, .color(color)) = scene.steps[0] else { return XCTFail("Not a fill") }
    XCTAssertTrue(evenOdd)
    XCTAssertEqual(color, .init(red: 1, green: 0, blue: 0, alpha: 128.0 / 255))
    XCTAssertEqual(
      outline.segments,
      [
        .move(.init(x: 1, y: 2)), .line(.init(x: 4, y: 2)), .line(.init(x: 4, y: 1.5)), .line(.init(x: 2.5, y: 5.5)),
        .quad(.init(x: 3.5, y: 6.5), .init(x: 4.5, y: 5.5)),
        .cubic(.init(x: 5.5, y: 6.5), .init(x: 6.5, y: 7.5), .init(x: 7.5, y: 8.5)), .close,
      ])
  }
}
