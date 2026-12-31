# Changelog

All notable changes to Lite Logos. The format follows [Keep a Changelog](https://keepachangelog.com/),
and versions follow [Semantic Versioning](https://semver.org/).

The current version is **0.0.3**. The date is the push to `main` (Asia/Jakarta).

## [0.0.3] — 2026-12-24

### Added

- Lite Logos for Swift: a Swift package for iOS, iPadOS, macOS, tvOS, watchOS and visionOS, with `LiteLogoView` for
  SwiftUI.
- Lite Logos for Android: a Jetpack Compose library on Maven Central (`io.github.rahmanhp:liteds-logos`).
- Lite Logos for Windows: a WinUI 3 control on NuGet (`LiteDS.Logos`).
- One setup page per platform (Web, Apple, Android, Windows, React Native) and per web framework. The site remembers
  the platform you pick.
- Every logo page shows the logo in real use, with code for each platform, a prompt for AI agents, Copy page and
  Open in Claude, ChatGPT, Cursor or v0.
- A Download page with the ZIP files, all packages and the CDN.
- A page for every section: Get Started, Brands, Resources, Support and Legal.
- Links to Lite Fonts in the footer, the docs sidebar and the Lite ecosystem section on Home.

### Changed

- The license covers the code of the Swift, Android and Windows packages, like the npm ones.
- The Lite Logos logo is drawn in Lite Sans.
- Logos on `/logos` are larger and come in sections by category, A to Z, and the category you are looking at is marked in
  the list.
- Home shows moving rows of icons, wordmarks and mono logos, with other logos on every visit. Pick one to open
  its page.
- The menu shows Logos, Get Started, Brands and Resources on every page.
- Addresses are shorter: `/docs/faq` is now `/faq`, the framework guides are under `/setup`, and Packages became
  Setup and Download. Old links lead to the new pages.
- The site is set in Lite Sans and Lite Mono, with thin scroll bars that show only while you scroll.
- The Figma plugin, which is coming soon, lists all logos by category from A to Z, like the site, and is set in Lite
  Sans, with a category menu, a size menu and scroll bars that match the site.

### Fixed

- Linear gradients are drawn as in the brand's artwork in the React, Vue and React Native packages. In 387 logos the
  gradient had the wrong direction and length.
- The Million wordmark shows its symbol again, the Obsidian icon its facets, and the Google Gemini icon is a star
  instead of a square.
- Some phones and tablets still opened the keyboard together with search or the menu.

## [0.0.2] — 2026-12-24

### Added

- Install commands in the docs come in tabs for npm, pnpm, yarn and bun, and remember the one you pick on every page.
- Every docs page has Ask in Discussions beside Give feedback, which now opens a form on GitHub.
- Package names and the logo data in the docs link to the page that explains them.

### Changed

- The License page and the packages say that the packages are free for personal and commercial work and may not be
  resold.
- Request a logo opens the Logo request form on GitHub with the brand, website, guidelines and notes filled
  in.
- The docs sidebar opens only the section you are in, and the Lite ecosystem links, as on Lite.

### Fixed

- Logo placeholders stay still instead of pulsing and need no JavaScript per logo, so pages with thousands of
  logos, like `/logos`, load lighter.
- Inline code in the docs wraps on small screens instead of running off the page.
- Tabs and the search field no longer draw a blue ring or a gray tint when clicked or focused.
- Safari on iPhone and iPad, home screens and older browsers show the Lite Logos icon instead of an old or blank one.

## [0.0.1] — 2026-12-19

### Added

- Logos show a placeholder while they load, so grids and lists keep their shape.

### Fixed

- On phones, search and the menu no longer open the keyboard by themselves, keyboard shortcut hints are hidden, and
  search results with a second line no longer overlap.
- The npm package descriptions count both the logos and the brands: 2,516 logos from 1,981 brands. They show on npm
  with the next package release.

## [0.0.0] — 2026-12-18

The first release of Lite Logos as part of the Lite Design System.

### Added

- 2,516 logos from 1,981 brands in 23 categories, each an Icon or a Wordmark in the brand's own colors, with a mono
  version (in your text color) where the logo allows one. In Dark, wordmarks with black lettering (like Slack) show
  it in white on screen; downloads keep the brand's colors.
- A new Home and a logo browser at `/logos`: Icon and Wordmark, categories, search, Color or Mono, Grid or List, and
  a panel for the picked logo with Copy SVG, Copy JSX, code as React, SVG or HTML, and downloads as SVG or PNG
  (1x, 2x, 4x). Every view lives in the URL, so it can be shared.
- A page for every brand with its icon and wordmark, downloads, how to use it in React, JavaScript and HTML, and more
  brands from its category.
- Bundles: collect logos one by one, in color or mono, and download them as one ZIP. Download all gives every logo in
  one ZIP, in color, mono black or mono white, as SVG and PNG at 1x, 2x and 4x.
- Docs in fifteen pages, with one page for each npm package, a sidebar and search (⌘K or Ctrl+K) over logos,
  categories and pages, plus Packages, Trademarks, License, Terms, Privacy and this Changelog. The header shows the
  version and, on hover or tap, the date of the last release.
- Request a logo: a short form that opens a prefilled request on GitHub, plus the brands added most recently.
- npm packages `@liteds/logos`, `@liteds/logos-react`, `-vue`, `-svelte`, `-astro`, `-react-native` and `-angular`,
  with the same names and props: `GithubLogo` with `type`, `size`, `mono` and `title` (and `githubLogo` in
  `@liteds/logos`). `@liteds/logos` also ships every logo as an SVG file, so the CDN link
  `cdn.jsdelivr.net/npm/@liteds/logos/icon/github.svg` works.

### Changed

- The coming-soon page makes way for the full site, built on the Lite tokens, Manrope and the Lite components, with
  Light and Dark that follow your system or the theme you pick. The favicon is the Lite mark and follows that theme
  too.
