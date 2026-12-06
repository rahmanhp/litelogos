# Project Requirements Document — Lite Logos

## 1. Overview

Lite Logos is a free library of brand logos as clean, consistent SVGs — apps, dev tools, tech and everyday brands —
with a website to browse, customize and download them, npm packages, a CDN, a Figma plugin and a Figma Community
file. It is the sister project of Lite Icons (same author, same quality bar, same tooling) and part of the Lite
family with Lite UI. Closed source, single author (Rahman HP).

Benchmark: https://logos.lndev.me (search, category filter, copy/download SVG). Lite Logos differs by curation and
consistency: every logo is cleaned to the same grid and padding, ships in every variant the brand has (icon /
wordmark, color / mono, light / dark), and can be copied in the format the user needs.

**Logos are not ours.** Every logo is a trademark of its owner. Lite Logos never claims ownership or licenses the
logos themselves; it provides them for convenience, links to each brand's guidelines and honours removal requests.

## 2. Tech Stack

Same stack and tooling as Calcsss / Lite Icons (copy the setup from `rahmanhp/calcsss`, reuse patterns from
`rahmanhp/liteicons`).

| Aspect | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| Styling | Tailwind CSS v4, tokens in `src/app/globals.css` (Lite UI tokens once available) |
| Theming | Light and dark, following the device until the visitor picks one |
| Icons (UI) | Lite Icons (`lite-icons-react`) |
| Logo source | `logos/` (optimized SVG per variant) + `logos/manifest.json` |
| Data | Static JSON in `public/data/` built from `logos/`; bundle and theme in LocalStorage |
| Stats / requests | Upstash Redis (free tier): anonymous counts, logo requests, waitlist, removal requests |
| Packages | npm: `lite-logos` (SVG + metadata), `lite-logos-react`; CDN through jsDelivr from npm |
| Testing | Vitest (unit), Playwright + axe-core (end-to-end, accessibility) |
| Hosting | Vercel (project `litelogos`; litelogos.vercel.app until a custom domain) |
| Analytics | Vercel Web Analytics and Speed Insights |
| Design | Figma |
| Cost | $0: free tiers only |

## 3. Goals

- Give designers and developers the cleanest free brand-logo set: consistent, correct, easy to find and use.
- Make every logo reachable where people work: website (SVG, JSX, PNG, data URI, CDN URL), npm, Figma.
- Rank for "<brand> logo svg" searches: one indexable page per brand from day one of the full release.
- Stay legally safe: clear trademark disclaimer, sources recorded, fast removal.
- Fast, accessible (WCAG 2.1 AA), well indexed.

## 4. Users

- **Designers:** "trusted by" rows, landing pages, decks, mockups; Figma plugin and Community file.
- **Developers:** copy SVG/JSX, install an npm package, link a CDN URL, read the JSON metadata.
- **Content creators / marketers:** download PNG/SVG for slides and posts.

## 5. Phases

### Phase 0 — Coming soon (ship first, for SEO)

Goal: get the domain indexed weeks before the full release. Nothing else is built before this is live.

- One page at `/`: Lite Logos name and logo, one-line value proposition, short description, a preview strip of
  6–12 sample logos (static), "Notify me" form, links to Lite Icons and Lite UI, footer with trademark note.
- "Notify me": email stored in Upstash Redis (no third-party marketing tool), double-submit protection, honeypot
  field against bots, success/error states; privacy note under the field. Emails are never shown publicly.
- SEO from day one: title, description, keywords, canonical, Open Graph / Twitter image, JSON-LD (`WebSite`,
  `Organization`), `sitemap.ts` (with real `lastModified`), `robots.ts` (previews blocked), favicon, manifest.
- Google Search Console verification (meta tag via `GOOGLE_SITE_VERIFICATION` env var + HTML file) and IndexNow
  key file + workflow, as in Calcsss.
- Full tooling in place: CI, release/deploy scripts, tests, docs (DEVELOPMENT, TESTING, docs/SEO,
  docs/RELEASE-CHECKLIST), so the full release only adds features.
- Released as 0.0.0-style first release per the Calcsss release process.

**Parallel workstreams.** The Figma design (coming-soon page, then the full site) runs in parallel with Phase 0
project setup and SEO. The site uses Lite UI foundations and components as soon as Lite UI ships them; until then
it uses local tokens named the same way as Lite UI's, so switching later is a swap, not a redesign. The Figma file
has no "Design System" page of its own: it links to the Lite UI library.

### Phase 1 — Full release (v1)

All features in section 6, with 300–500 curated logos. Later releases add logos in batches.

### Phase 2 — Ecosystem

npm packages, CDN, Figma plugin and Community file (section 6.8–6.9), then public JSON API docs.

## 6. Features

### 6.1 Logo browser (home)
- Grid of logo cards; each card shows the logo on a neutral tile with name and category.
- Search by name, aliases and tags (typo-tolerant, e.g. "fb" → Facebook, "gh" → GitHub).
- Filters: category (20+, e.g. AI, Design, Dev tools, Cloud, Database, Social, Payments, E-commerce, Media,
  Messaging, Productivity, Browser, OS, Framework, Language, Finance/Bank, Telco, Gaming, Education, Indonesian
  brands), type (icon / wordmark), color (brand color / mono).
- Preview controls: tile background (light, dark, checker), size slider.
- Sort: A–Z, newest, most popular (from anonymous counts).
- Keyboard navigation, `/` focuses search, shareable URLs (`?q=`, `?category=`, `?logo=`, `?type=`).
- Detail panel (opens on click, deep-linkable) with everything in 6.3.
- Empty state for no results with "Request this logo" (6.6).

### 6.2 Brand pages (`/logos/<slug>`)
- One static page per brand: H1 "<Brand> logo", all variants side by side on light and dark tiles, brand colors
  (hex, copyable), official website, brand guidelines link, category, aliases, date added, source.
- Unique title and description per page ("<Brand> logo SVG — free download | Lite Logos"), canonical, JSON-LD
  (`ImageObject` per variant, `BreadcrumbList`), breadcrumbs, related brands (same category) for internal links.
- Usage note: "Follow <Brand>'s brand guidelines" with the link when known.

### 6.3 Copy and download
- Copy as: SVG, JSX (React component), data URI, CDN URL, `<img>` tag.
- Download: SVG, PNG (256/512/1024 px, transparent).
- Mono recolor: pick any color (or currentColor for SVG/JSX) for mono variants; brand-color variants stay as
  designed.
- Size option applied to SVG/JSX/PNG output.
- Toast feedback; Shift+click copies the default format instantly.

### 6.4 Bundle and download all
- **Bundle:** add logos (each in a chosen variant and format) and download one ZIP (up to 200 logos, kept in the
  browser).
- **Download all:** the whole set as a ZIP (SVG + manifest), regenerated each release.
- Logo-wall helper: pick logos for a "trusted by" row, choose mono color, spacing and height, copy as one SVG or
  HTML/JSX snippet.

### 6.5 Logo data pipeline (`logos/`)
- One folder per brand: `logos/<slug>/<variant>.svg`, variants named `icon`, `icon-mono`, `icon-dark`,
  `wordmark`, `wordmark-mono`, `wordmark-dark` (only those the brand has).
- `logos/manifest.json` per brand: `slug`, `name`, `aliases`, `tags`, `category`, `variants`, `colors` (hex),
  `website`, `guidelinesUrl`, `source` (official press kit URL or open set such as Simple Icons, with its
  license), `addedIn` (version) and `addedAt` (date) — used for "newest" sort and sitemap `lastModified`.
- Scripts: SVGO optimize with a shared config, normalize viewBox, consistent padding for icons (square), fixed
  height for wordmarks, strip scripts/external refs/metadata, validate (required variants, unique slugs, valid
  colors, file size budget), and build `public/data/*.json`. CI fails on invalid logos.
- Unit tests for the pipeline (validation rules, manifest shape).

### 6.6 Requests and removal
- **Request a logo:** form (brand name, website, optional note) stored in Upstash; duplicate requests increase a
  vote count. Rate-limited, honeypot, no account.
- **Removal request** (`/removal`): for trademark owners; form with brand, contact and reason, stored privately;
  stated response time. Removed brands are excluded at build time.
- Private list of requests in `/stats`.

### 6.7 Documentation and legal
- Docs: getting started, variants explained, copy formats, CDN, npm, React, Figma, logo walls, accessibility
  (`role="img"` + `aria-label`/title), FAQ, changelog.
- **Trademark disclaimer** (footer on every page + `/legal`): all logos are trademarks of their respective
  owners, provided for convenience and identification only, no endorsement implied; check each brand's
  guidelines before use.
- **License page:** site code and the Lite Logos tooling are © Rahman HP; logo files are not licensed by Lite
  Logos; third-party sources and their licenses listed (e.g. Simple Icons, CC0).
- Terms of use, Privacy & cookies (Notify me emails, anonymous counts, no tracking cookies).

### 6.8 npm packages and CDN
- `lite-logos`: all SVGs + `logos.json` metadata, per-variant paths, typed exports of the metadata.
- `lite-logos-react`: one component per brand (`GithubLogo`, with `variant`, `size`, `color`, `title` props),
  tree-shakable, typed.
- CDN: `https://cdn.jsdelivr.net/npm/lite-logos@<version>/logos/<slug>/<variant>.svg`, documented.
- Published from GitHub Actions on `main`, same flow as Lite Icons.

### 6.9 Figma
- Plugin: search, pick variant, size and mono color, click or drag to insert editable vectors; logo-wall
  insert.
- Community file: every brand as a component with Type/Color/Theme variants, grouped by category, cover and a
  getting started page.

### 6.10 Site chrome
- Header: logo, version chip (release date tooltip), Logos, Docs, Packages, Request, Support, Bundle, theme
  toggle; menu on narrow screens.
- Footer: product links, Lite family links (Lite Icons, Lite UI), legal links, trademark note,
  "© <year> Lite Logos · Created by Rahman Haryanto".

### 6.11 Private stats (`/stats`)
- Password-protected: copies, downloads per brand and format, bundles, searches with no results, logo requests
  with votes, removal requests, Notify me count. Skipped for Do Not Track / Global Privacy Control.

## 7. Non-functional requirements

- **Performance:** static brand pages, lazy-loaded logo data, virtualized grid, small JS on the home page.
- **Accessibility:** WCAG 2.1 AA, axe in CI, keyboard access everywhere, visible focus, reduced motion.
- **SEO:** per-page metadata, canonical, sitemap with real `lastModified`, robots, OG image, JSON-LD, IndexNow,
  coming-soon page indexed from Phase 0.
- **Security:** SVGs sanitized at build time; never render user-provided SVG.
- **Privacy:** no tracking cookies, anonymous counts only, personal email never published.
- **Responsive:** 1440, header breakpoint, 768 and 375px, light and dark.

## 8. Out of scope (for now)

- User accounts, user-uploaded logos, paid tiers.
- Animated logos, non-SVG source formats, non-npm packages.

## 9. Versioning

- Website and npm packages share one version, Conventional Commits, release/deploy as in Calcsss.
- First release: the coming-soon page (Phase 0). See CHANGELOG.md.
