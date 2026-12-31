# Lite Logos — plan and decisions

What is decided, what is done, what to build next and what Rahman still has to confirm. Read this first in a new
session; PRD.md holds the product requirements.

## Decided

- **Ecosystem:** Lite Logos is part of the Lite ecosystem with Lite (Lite Design System) and Lite Icons. Lite is the
  project standard (docs, tooling, content pages, tokens); Lite Icons is the closest sibling (logo pipeline,
  packages, browser, Figma plugin). "Lite UI" and "Lite family" are retired names.
- **Site on Lite:** `@liteds/css` and `@liteds/react` (exact prerelease versions, as in Lite Icons),
  `@liteds/icons-react` for UI icons, Lite Fonts, Light and Dark.
- **Header:** Logos, Get Started, Brands, Resources, on every page. Support and Legal are in the sidebar and the footer.
- **`/logos` keeps its own sidebar.** It filters (type and category); it is not the docs sidebar. All logos come in sections per
  category.
- **Addresses:** short, never `/docs/...`. `/packages` is gone: how to install is `/setup/<platform>`, with a page per framework at
  `/setup/web/<framework>`; the ZIP files and the CDN are on `/download`.
- **Home:** three endless rows of random logos, the one exception to "no motion on Home"; a logo shows its name on hover and focus and links to its page. The logos themselves never move or change.
- **No database:** no Upstash, no `/stats`, nothing stored on a server. Request a logo is a form that opens a
  prefilled issue in `rahmanhp/litelogos` (the browser builds the URL); removal requests go through
  its Issues too. Bundle and theme live in
  LocalStorage (`liteds:logos-bundle`, `liteds:theme`).
- **Logos:** 1,981 brands, 2,516 logos, 23 categories, from the Lite Logos (Community) file. One style (the brand's
  colors); each logo is an Icon or a Wordmark. Sources: the SVG Logos collection (CC0 1.0) and the Lite Indonesian
  logo collection.
- **Names:** search and display show the trademark name ("GitHub"); code uses `GithubLogo` / `githubLogo` with
  `type="icon" | "wordmark"`.
- **Mono:** generated automatically (fills → `currentColor`) only for logos that pass a check (one color, no white
  knock-outs). Other logos hide the Mono toggle.
- **Download all:** three ZIPs (Color, Mono black, Mono white), SVG plus PNG at 1x, 2x and 4x, built by
  `npm run logos:downloads` and cached in `.next/cache`, so they are rebuilt only when logos or the version change.
- **Packages:** `@liteds/logos`, `-react`, `-vue`, `-svelte`, `-astro`, `-react-native`, `-angular`; props `size`,
  `type`, `mono`, `title`; CDN through jsDelivr. Prereleases `0.0.0-next.N` (dist-tag `next`) from `dev`, then 0.0.0
  with the site.
- **Figma plugin code:** built on `dev` (20 Dec 2026) from `Plugin / Design` in the Lite Logos Figma file: `figma-plugin/` (see its README); published after the full site is live.
- **Content pages:** MDX at build time, static routes, one typed nav tree with a `ready` flag (ecosystem standard).
- **Release:** 0.0.3 goes out together with Lite 0.0.3, Lite Fonts 0.0.2 and Lite Icons 0.0.3 (RULES.md).

## Done

| Stage | What |
| ----- | ---- |
| 0.0.0 (Dec 6, 2026) | Coming-soon page, SEO basics, tooling, CI, IndexNow |
| D1–D3 (design) | Working file aligned with Lite Icons: Application pages (Home, Logos, Logos scrolled, brand page, Docs per package, Packages, legal, Search, 404; Light and Dark, desktop, laptop, tablet, mobile), Plugin, Local Components, Community. Community file: descriptions, Get Started (Overview, Brand), Logos overview with the manifest fields and the seven packages |
| C2 (Dec 17, 2026) | `logos/`: 2,516 SVGs (1,421 icons, 1,095 wordmarks) and `manifest.json` for 1,981 brands in 23 categories, extracted 1:1 from the Community file by `npm run logos:extract` (Figma MCP export, no token; snippets in `scripts/figma/`); `tests/unit/logos.test.ts` |
| C3 packages (Dec 18, 2026) | Seven `@liteds/logos*` packages at `0.0.0-next.0` generated from `logos/` (`npm run package:build`): core data + `toSvg` + SVG files, React, Vue, React Native, Svelte, Astro, Angular; one export per brand with `type`, `size`, `mono`, `title`; `packages/LICENSE` (trademark notice, code free to use); `publish-npm.yml`; `tests/unit/package.test.ts` and `frameworks.test.ts`. Published Dec 18, 2026 (`next` and `latest` → `0.0.0-next.0`; npm staged publishing, approved by Rahman with 2FA); since then Trusted Publishing only, no token |
| Logo fixes (Dec 17, 2026) | Icons of Antigravity, Meta AI and Million re-imported in the Community file from the CC0 sources (they were blank); the DJP Online icon mark redrawn from the official DJP vector; footer of the Figma Application pages says "Every logo is a trademark of its owner."; re-extracted (filter result names no longer carry the export page's ID) |
| C4 site (Dec 18, 2026) | The full site on the Lite Icons shell, on `dev`: Home, `/logos` (filters, search, Color/Mono, grid/list, details panel and sheet, bundle, Download all, no results), 1,981 `/logos/<slug>` pages, `/docs` (15 MDX pages, one per package), `/packages`, Request a logo (form → prefilled GitHub issue), Trademarks, License (sources table), Terms, Privacy, `/changelog`, search (logos, categories, pages, request), 404, sitemap with every brand. Data from `logos/` by `npm run logos:data` (`src/generated/`, `public/svg`, `public/data`). Unit, jsdom and e2e/axe tests rewritten |
| C5 (Dec 18, 2026) | CHANGELOG 0.0.0 and `/changelog` written by hand; every check (lint, types, 72 unit, build, 210 e2e/axe on desktop and mobile); Dependabot PR #1 merged after a full test run |
| Review fixes (Dec 18, 2026) | Favicon is the Lite mark and follows the site theme; "Find a page" in the menu drawer (like the Lite sidebar) and Lite ecosystem links in the docs sidebar and drawer; On this page marks only the current section (`@liteds/react` 0.0.0-next.3); wordmarks with black lettering get a white-lettering copy in Dark (`public/svg-dark`, 290 wordmarks, e.g. Slack); e2e checks every route for horizontal scroll at 1440, 1024, 768 and 375 |
| C1 | Docs rewritten to the current decisions on the Lite standard (this file, PRD, CLAUDE, NOTES, DEVELOPMENT, TESTING, README); `tag.yml` gets `retag`; CI actions updated to the versions Lite uses |
| 0.0.3 site (Dec 31, 2026) | Static export, new addresses with redirects, category pages, Setup per platform, logo pages with real use, code per platform and prompts, sections on `/logos`, moving rows on Home, Lite Fonts, floating scroll bars, plugin panel with Lite dropdown |

## Site map

| Address | What |
| --- | --- |
| `/logos`, `/logos/<slug>` | The browser, and one page per brand |
| `/get-started`, `/icon-and-wordmark`, `/size-and-color`, `/accessibility`, `/figma-plugin`, `/download` | Get Started |
| `/setup/web` (and `/setup/web/<framework>`), `/setup/apple`, `/setup/android`, `/setup/windows`, `/setup/react-native` | Setup |
| `/brands`, `/categories`, `/request-a-logo`, `/trademarks` | Brands |
| `/resources`, `/faq`, `/changelog` | Resources |
| `/support` | Help, bugs, requests, security, PayPal |
| `/legal`, `/legal/license`, `/legal/terms`, `/legal/privacy` | Legal |

## Where things live

- Navigation: `src/content/nav.ts` (sidebar, search, pager, footer, sitemap). Texts: `src/content/`.
- Logo pages: the example screen is `src/components/logos/logo-in-use.tsx`, its texts `src/content/logo-page.ts`. A brand without
  an icon, a wordmark or mono gets only the examples it can have.
- Code and prompts per platform: `src/lib/logo-code.ts`. Colors are added once at build time by `scripts/logo-code.ts` into
  `src/generated/logo-code.ts`, with a placeholder for the name, so the pages stay small.
- The moving rows on Home: `src/components/home/logo-rows.tsx`.
- Home's What's new: versions and dates from `CHANGELOG.md`, words from `src/content/whats-new.ts`.
- Scroll bars: `src/lib/scroll-bars.ts`, the same file as in `lite`; the Figma plugin uses it too.

## Decided on 17 Dec 2026

- **License, like logos.lndev.me (the benchmark):** no license and no credit required for the logos. They stay
  trademarks of their owners; Lite Logos grants no rights to them and implies no affiliation or endorsement; check
  each brand's guidelines before use. The packages may not be resold; the site code and tooling are public to read only (© Rahman HP). `/legal/license` and the
  footer say this; the footer line "Free to use with credit" in the Figma Application pages is now the trademark
  note.
- **Requests and removals:** through the Issues of `rahmanhp/litelogos` (the Request a logo form; owners ask for a
  removal there too).

## Open

- **Differences between Figma and the site** (material for the v0 snapshot before 1.0.0, not synced now): the License page lists "Simple Icons CC0 1.0" and "Brand press kits" (the
  real sources are the SVG Logos collection and the Lite Indonesian logo collection); docs show a `height` prop (it
  is `size`); "Every brand has an icon" (not every brand does); Download all says "512px PNG" (1x, 2x and 4x). The
  site also adds a third ZIP (Mono white) and a new 0.0.0 news line.

- **Raster logos without a vector source:** 6 logos still hold a raster image (Amar Bank icon, digibank, Maxstream
  icon, Motion Pay wordmark, Payoneer wordmark ring, Toyota Astra Financial wordmark). Their brand sites only offer
  PNG or were unreachable; they work as SVG but are larger and can't be mono. Swap in an official vector when one
  turns up (no auto-trace).

## Notes on the logo files

- **Blur filters on purpose:** 25 logos use a blur filter (Google, the Vite family, Safari and others) because the
  glow is part of the brand's design; they stay as they are.
- **Light logos:** some logos are white or light by design (Game Analytics wordmark, Kiro, the Appcircle wordmark
  text). They stay as the brand made them; change them only if users ask.
