# Lite Logos — plan and decisions

What is decided, what is done, what to build next and what Rahman still has to confirm. Read this first in a new
session; PRD.md holds the product requirements.

## Decided

- **Ecosystem:** Lite Logos is part of the Lite ecosystem with Lite (Lite Design System) and Lite Icons. Lite is the
  project standard (docs, tooling, content pages, tokens); Lite Icons is the closest sibling (logo pipeline,
  packages, browser, Figma plugin). "Lite UI" and "Lite family" are retired names.
- **Site on Lite:** `@liteds/css` and `@liteds/react` (exact prerelease versions, as in Lite Icons),
  `@liteds/icons-react` for UI icons, Manrope and JetBrains Mono, Light and Dark. Inter, `lite-icons-react` and the
  local `globals.css` tokens of the coming-soon page go away.
- **No database:** no Upstash, no `/stats`, no forms. Request a logo is a guide page that links to
  `rahmanhp/litefeedback` Discussions; removal requests go through `litefeedback` too. Bundle and theme live in
  LocalStorage (`liteds:logos-bundle`, `liteds:theme`).
- **Logos:** 1,981 brands, 2,516 logos, 23 categories, from the Lite Logos (Community) file. One style (the brand's
  colors); each logo is an Icon or a Wordmark. Sources: the SVG Logos collection (CC0 1.0) and the Lite Indonesian
  logo collection.
- **Names:** search and display show the trademark name ("GitHub"); code uses `GithubLogo` / `githubLogo` with
  `type="icon" | "wordmark"`.
- **Mono:** generated automatically (fills → `currentColor`) only for logos that pass a check (one color, no white
  knock-outs). Other logos hide the Mono toggle.
- **Download all:** one ZIP in Color and one in Mono, SVG plus PNG at 1x, 2x and 4x, built by a script and rebuilt
  only when logos change, not on every build.
- **Packages:** `@liteds/logos`, `-react`, `-vue`, `-svelte`, `-astro`, `-react-native`, `-angular`; props `size`,
  `type`, `mono`, `title`; CDN through jsDelivr. Prereleases `0.0.0-next.N` (dist-tag `next`) from `dev`, then 0.0.0
  with the site.
- **Figma plugin code:** a separate stage after the site.
- **Content pages:** MDX at build time, static routes, one typed nav tree with a `ready` flag (ecosystem standard).
- **Release:** the full site ships as a re-released 0.0.0 (Reset version in DEVELOPMENT.md).

## Done

| Stage | What |
| ----- | ---- |
| 0.0.0 (Dec 6, 2026) | Coming-soon page, SEO basics, tooling, CI, IndexNow |
| D1–D3 (design) | Working file aligned with Lite Icons: Application pages (Home, Logos, Logos scrolled, brand page, Docs per package, Packages, legal, Search, 404; Light and Dark, desktop, laptop, tablet, mobile), Plugin, Local Components, Community. Community file: descriptions, Get Started (Overview, Brand), Logos overview with the manifest fields and the seven packages |
| C2 (Dec 17, 2026) | `logos/`: 2,516 SVGs (1,421 icons, 1,095 wordmarks) and `manifest.json` for 1,981 brands in 23 categories, extracted 1:1 from the Community file by `npm run logos:extract` (Figma MCP export, no token; snippets in `scripts/figma/`); `tests/unit/logos.test.ts` |
| C3 packages (Dec 18, 2026) | Seven `@liteds/logos*` packages at `0.0.0-next.0` generated from `logos/` (`npm run package:build`): core data + `toSvg` + SVG files, React, Vue, React Native, Svelte, Astro, Angular; one export per brand with `type`, `size`, `mono`, `title`; `packages/LICENSE` (trademark notice, code free to use); `publish-npm.yml`; `tests/unit/package.test.ts` and `frameworks.test.ts`. Not published yet |
| Logo fixes (Dec 17, 2026) | Icons of Antigravity, Meta AI and Million re-imported in the Community file from the CC0 sources (they were blank); the DJP Online icon mark redrawn from the official DJP vector; footer of the Figma Application pages says "Every logo is a trademark of its owner."; re-extracted (filter result names no longer carry the export page's ID) |
| C1 | Docs rewritten to the current decisions on the Lite standard (this file, PRD, CLAUDE, NOTES, DEVELOPMENT, TESTING, README); `tag.yml` gets `retag`; CI actions updated to the versions Lite uses |

## Next (stage C, on `dev`, no release)

1. **C3 — first publish:** after Rahman's go (and his OK on `packages/LICENSE`), dispatch `publish-npm.yml` as a dry
   run, then for real with `NPM_TOKEN`; then Trusted Publishing, delete the `lite-publish` token and the
   `NPM_TOKEN` secrets in `lite`, `liteicons` and `litelogos`, and set "disallow bypass 2fa tokens" on every package.
2. **C4 — site:** first clean up the credit copy in the Figma Application pages to match the license decision (the
   "Free to use with credit…" band, the card "Use the logos… with credit", the bundle dialog and the download
   footer), then rebuild on the Lite Icons shell from those pages: Home, `/logos` (sticky, details, bundle, Download
   all, no results), `/logos/<slug>` (1,981 static pages), `/docs` with the seven package pages, `/packages`, Request
   a logo, Trademarks, License, Terms, Privacy, `/changelog`, search, 404.
3. **C5 — tests and checks:** unit, e2e and axe (TESTING.md), CHANGELOG 0.0.0 written by hand, every check, push
   `dev`, CI green, then Rahman reviews the preview.

Later: Figma plugin code; the release (stage 10) together with Lite and Lite Icons.

## Decided on 17 Dec 2026

- **License, like logos.lndev.me (the benchmark):** no license and no credit required for the logos. They stay
  trademarks of their owners; Lite Logos grants no rights to them and implies no affiliation or endorsement; check
  each brand's guidelines before use. The site code and tooling stay closed source (© Rahman HP). `/license` and the
  footer say this; the footer line "Free to use with credit" in the Figma Application pages is now the trademark
  note.
- **Requests and removals:** through `rahmanhp/litefeedback` (Discussions for logo requests; owners ask for a
  removal there too) for now.

## Open

- **Raster logos without a vector source:** 6 logos still hold a raster image (Amar Bank icon, digibank, Maxstream
  icon, Motion Pay wordmark, Payoneer wordmark ring, Toyota Astra Financial wordmark). Their brand sites only offer
  PNG or were unreachable; they work as SVG but are larger and can't be mono. Swap in an official vector when one
  turns up (no auto-trace).

## Notes on the logo files

- **Blur filters on purpose:** 25 logos use a blur filter (Google, the Vite family, Safari and others) because the
  glow is part of the brand's design; they stay as they are.
- **Light logos:** some logos are white or light by design (Game Analytics wordmark, Kiro, the Appcircle wordmark
  text). They stay as the brand made them; change them only if users ask.
