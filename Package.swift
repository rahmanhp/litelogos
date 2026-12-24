// swift-tools-version: 5.9
// Lite Logos for SwiftUI. Swift Package Manager reads this file from the root of the repository.
// The version is the release tag (vX.Y.Z). See native/apple/README.md.
import PackageDescription

let package = Package(
  name: "LiteDSLogos",
  platforms: [.iOS(.v16), .macOS(.v13), .tvOS(.v16), .watchOS(.v9), .visionOS(.v1)],
  products: [
    .library(name: "LiteDSLogos", targets: ["LiteDSLogos"]),
  ],
  targets: [
    .target(name: "LiteDSLogos", path: "native/apple/Sources/LiteDSLogos"),
    .testTarget(name: "LiteDSLogosTests", dependencies: ["LiteDSLogos"], path: "native/apple/Tests/LiteDSLogosTests"),
  ]
)
