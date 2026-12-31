# Project Requirements Document — Lite Logos

## 1. Overview

Lite Logos is a free library of brand logos as clean SVGs — 2,516 logos of 1,981 brands in 23 categories — with a
website to browse, copy and download them, npm packages for seven frameworks, a Figma plugin and a Figma Community
file. It is part of the Lite ecosystem with Lite (Lite Design System) and Lite Icons: same author, same quality bar,
same tooling, built on Lite tokens and components. Public repo, not open source, single author (Rahman HP).

Benchmark: https://logos.lndev.me (search, category filter, copy/download SVG). Lite Logos differs by curation and
consistency: every logo is cleaned the same way, named the way the brand writes its name, and ships the same in
every tool (website, npm, CDN, Figma).

**Logos are not ours.** Every logo is a trademark of its owner. Lite Logos never claims ownership or licenses the
logos themselves; it provides them for identification, records each logo's source, links to each brand's website
and honours removal requests.

## 2. Tech Stack

| Aspect | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| Styling | Lite: `@liteds/css` (tokens, Tailwind CSS v4 utilities, no Tailwind defaults) and `@liteds/react` components, Lite Fonts (`@liteds/fonts`) |
| Theming | Lite Light and Dark, following the device until the visitor picks one (`liteds:theme`) |
| Icons (UI) | Lite Icons (`@liteds/icons-react`) |
| Logo source | Figma (Lite Logos (Community), page Logos) → `logos/` (SVG per type) + `logos/manifest.json` |
| Data | Static JSON in `public/data/` built from `logos/`; bundle and theme in LocalStorage; docs and legal pages in MDX at build time |
| Packages | npm: `@liteds/logos`, `@liteds/logos-react`, `-vue`, `-svelte`, `-astro`, `-react-native`, `-angular`; CDN through jsDelivr |
| Testing | Vitest (unit), Playwright + axe-core (end-to-end, accessibility) |
| Hosting | Vercel (project `litelogos`; litelogos.vercel.app) |
| Analytics | Vercel Web Analytics and Speed Insights |
| Design | Figma (Lite Logos working file: website and docs; Lite Logos (Community): the logos) |
| Cost | $0: free tiers only; no database or server store |

## 3. Goals

- Give designers and developers a clean free brand-logo set: correct, consistent, easy to find and use.
- Make every logo reachable where people work: the website (SVG, JSX, PNG, data URI, CDN URL), npm, Figma.
- Rank for "<brand> logo svg" searches: one indexable page per brand.
- Stay legally safe: a clear trademark note, sources recorded, removal on request.
- Fast, accessible (WCAG 2.1 AA), well indexed.

## 4. Users

- **Designers:** "trusted by" rows, landing pages, decks, mockups; the Figma plugin and Community file.
- **Developers:** copy SVG or JSX, install an npm package, link a CDN URL, read the JSON metadata.
- **Content creators and marketers:** download PNG or SVG for slides and posts.

## 5. Features

### 5.1 Logo data (`logos/`)
- One SVG per brand and type: `logos/icon/<slug>.svg` and `logos/wordmark/<slug>.svg` (only the types the brand has),
  the same layout the package and CDN use (`@liteds/logos/icon/github.svg`).
- `logos/manifest.json`, one entry per brand: `slug`, `name` (the trademark as written, "GitHub"), `aliases`,
  `tags`, `category`, `types` (`icon`, `wordmark`), `colors` (hex), `website`, `guidelines` (URL, when known),
  `source` and `license` (the SVG Logos collection, CC0 1.0, or the Lite Indonesian logo collection), `group`
  (Indonesian brands), `mono` (whether a one-color version exists), `addedIn` (version) and `addedAt` (date).
- Extracted from the Lite Logos (Community) file by `scripts/extract-logos.ts` (like Lite Icons'
  `extract-icons.ts`): SVG export per category frame, names and metadata from the components and their descriptions.
- Cleaned and checked at build and in tests: no scripts, external references or metadata; unique slugs and code
  names; valid colors; file-size budget; counts match Figma (1,981 brands, 2,516 logos, 23 categories).
- **Mono:** generated, not drawn. A logo gets a mono version (all fills become `currentColor`) only when it passes a
  check: one color and no white knock-outs. Logos that fail have no mono version; the Mono toggle is hidden for them
  and `mono` has no effect in the packages.
- **Names:** search and display show the trademark name ("GitHub"); code uses `GithubLogo` (component) and
  `githubLogo` (data), from the slug.

### 5.2 Home (`/`)
- Hero, three endless rows of random logos (icons, wordmarks and mono, no labels; the logos and directions change per visit and
  rest under the pointer or with Reduce Motion), numbers, platforms, news from the changelog and the Lite ecosystem.

### 5.3 Logo browser (`/logos`)
- Search by name, aliases and tags (typo-tolerant), filter by category and type, Mono toggle, tile background, size.
- Sticky toolbar on scroll; details panel (a bottom sheet on small screens): preview, copy SVG or JSX, React / SVG /
  data URI / CDN code, download SVG and PNG, add to bundle; no-results state that links to Request a logo.
- All logos come in sections per category, with the name and the number of logos.
- Keyboard navigation (`/`, arrows, Escape) and shareable URLs (`?q=`, `?category=`, `?type=`, `?logo=`).
- **Bundle:** pick logos one by one, each in its own type, then download one ZIP (kept in the browser,
  `liteds:logos-bundle`).
- **Download all:** every logo in one ZIP, in a Color and a Mono version, SVG plus PNG at 1x, 2x and 4x. Built by a
  script and rebuilt only when `logos/` changes, not on every build.

### 5.4 Brand pages (`/logos/<slug>`)
- One static page per brand (1,981): H1 "<Brand> logo", every type on light and dark tiles, brand colors
  (copyable), website and guidelines links and eight more brands from the same category.
- In use: the logo in a small screen (in a list, on its own, in mono, in a button), with code for Web, iOS, iPadOS and macOS, Android,
  Windows and React Native; Copy prompt, Copy code, Copy page, Open in an AI tool, share; install steps; Previous and Next.
- Unique title and description, canonical, JSON-LD (`ImageObject` per type, `BreadcrumbList`), breadcrumbs.

### 5.5 Setup and Download (`/setup/<platform>`, `/download`)
- Setup: one page per platform (Web, Apple, Android, Windows, React Native), and one per framework at `/setup/web/<framework>`.
  The platform picked last is remembered.
- Download: the ZIP files, every package, the CDN (jsDelivr) and the Figma file. The Figma plugin shows "Coming soon" until Figma
  has approved it.

### 5.6 npm packages
- `@liteds/logos` (logo data and SVG strings for any JavaScript app plus every logo as an SVG file: `githubLogo`,
  `toSvg`, `createSvgElement`, `logos.json`), `@liteds/logos-react`, `-vue`, `-svelte`, `-astro`, `-react-native`
  (on `react-native-svg`, `accessibilityLabel`) and `-angular` (a standalone `<lite-logo [logo]>` component).
- Same names and props everywhere: `GithubLogo` with `size` (default 32), `type` (`"icon"` default or
  `"wordmark"`), `mono` and `title` (the brand name by default; `""` makes the logo decorative). Tree-shakable,
  typed, generated from `logos/` like the Lite Icons packages.
- CDN: `https://cdn.jsdelivr.net/npm/@liteds/logos/<type>/<slug>.svg`.

### 5.7 Native packages
- Swift (`LiteDSLogos`, Swift Package Manager), Android (`io.github.rahmanhp:liteds-logos`, Jetpack Compose) and Windows
  (`LiteDS.Logos`, WinUI 3): the same names, options and defaults as npm (type, size, mono, title) and an `all` list
  with metadata. Release builds on Apple and Android leave out the logos an app doesn't use.

### 5.8 Documentation and legal
- Content pages in MDX with a sidebar, pager and search, at short addresses: Get Started (icon and wordmark, size and color,
  accessibility, Figma plugin, download), Brands (categories, request a logo, trademarks), Resources (FAQ, changelog), Support, and
  Legal (license, terms, privacy and cookies). Every section has its own page. The map is in [docs/LITE-LOGOS.md](docs/LITE-LOGOS.md).
- **Request a logo:** a form (name, category, website, variants, guidelines, notes) that opens a prefilled issue in
  `rahmanhp/litelogos`. Built in the browser; no server, no database.
- **Trademarks:** every logo is a trademark of its owner, provided for identification only, no endorsement implied;
  check the brand's guidelines before use; how owners ask for a removal (through the repo's Issues). Removed brands are
  left out at build time. A short trademark note sits in the footer of every page.
- License (`/legal/license`, like logos.lndev.me): no credit required; the logos are their owners' trademarks and Lite
  Logos grants no rights to them; sources and their licenses; the packages may not be resold; the site code is public to read only. Terms of use,
  Privacy & cookies.

### 5.9 Site chrome
- Header on every page: Lite Logos logo, version chip, Logos, Get Started, Brands, Resources, search with `⌘K` / `Ctrl K`, theme
  toggle; a menu on small screens.
- Footer with Explore, Resources, Lite ecosystem and Legal, "© <year> Lite Logos · Created by Rahman Haryanto" and the trademark note.
- Search dialog (`⌘K`) over pages and brands; a real 404.

### 5.10 Figma
- Community file: every logo as a component with a Type variant (Icon, Wordmark), grouped by category, with a cover,
  Get Started (Overview, Brand) and a Logos overview (manifest fields, packages). Done (design stage D).
- Plugin: search all logos, pick type and category, click or drag to insert editable vectors. Its code is a separate
  stage after the site.

## 6. Non-functional requirements

- **Performance:** static pages, lazy-loaded logo data, virtualized grid, small JS on the home page.
- **Accessibility:** WCAG 2.1 AA, axe in CI, keyboard access everywhere, visible focus, reduced motion; logos render
  with `role="img"` and the brand name.
- **SEO:** per-page metadata, canonical, sitemap with real `lastModified`, robots, OG image, JSON-LD, IndexNow.
- **Security:** SVGs cleaned at build time; never render user-provided SVG.
- **Privacy:** no tracking cookies, anonymous counts only, personal email never published.
- **Responsive:** 1440, 1024, 768 and 375px, Light and Dark.

## 7. Out of scope (for now)

- User accounts, user-uploaded logos, paid tiers, a database, a logo or removal request form, `/stats`.
- Animated logos, light/dark variants of a logo, other packages (Flutter).

## 8. Phases

- **Phase 0 — coming soon (released 0.0.0, Dec 6, 2026):** one page at `/` to get the domain indexed early.
- **Full release:** everything in section 5 except the plugin code, shipped as a re-released 0.0.0 with the
  `@liteds/logos*` packages at 0.0.0. Build stages are tracked in [docs/LITE-LOGOS.md](docs/LITE-LOGOS.md).
- **Later:** the Figma plugin's first publish (code in `figma-plugin/`), more logos in batches (target about 15,000).

## 9. Versioning

- Website, npm and native packages share one version, Conventional Commits, release and deploy as in Lite and Lite Icons.
  See [CHANGELOG.md](CHANGELOG.md).
