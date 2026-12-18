# Changelog

All notable changes to Lite Logos. The format follows [Keep a Changelog](https://keepachangelog.com/),
and versions follow [Semantic Versioning](https://semver.org/).

The current version is **0.0.0**. The date is the push to `main` (Asia/Jakarta).

## [0.0.0] — 2026-12-06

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
