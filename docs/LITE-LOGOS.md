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
| C1 | Docs rewritten to the current decisions on the Lite standard (this file, PRD, CLAUDE, NOTES, DEVELOPMENT, TESTING, README); `tag.yml` gets `retag`; CI actions updated to the versions Lite uses |

## Next (stage C, on `dev`, no release)

1. **C3 — packages:** seven packages at `0.0.0-next.0` generated from `logos/`; `publish-npm.yml` from Lite Icons;
   first publish with `NPM_TOKEN` (dry run first, after Rahman's go), then Trusted Publishing, then delete the
   `lite-publish` token and the `NPM_TOKEN` secrets in `lite`, `liteicons` and `litelogos` and set "disallow bypass
   2fa tokens" on every package.
2. **C4 — site:** rebuild on the Lite Icons shell from the Figma Application pages: Home, `/logos` (sticky,
   details, bundle, Download all, no results), `/logos/<slug>` (1,981 static pages), `/docs` with the seven package
   pages, `/packages`, Request a logo, Trademarks, License, Terms, Privacy, `/changelog`, search, 404.
3. **C5 — tests and checks:** unit, e2e and axe (TESTING.md), CHANGELOG 0.0.0 written by hand, every check, push
   `dev`, CI green, then Rahman reviews the preview.

Later: Figma plugin code; the release (stage 10) together with Lite and Lite Icons.

## Decided on 17 Dec 2026

- **License, like logos.lndev.me (the benchmark):** no license and no credit required for the logos. They stay
  trademarks of their owners; Lite Logos grants no rights to them and implies no affiliation or endorsement; check
  each brand's guidelines before use. The site code and tooling stay closed source (© Rahman HP). `/license` and the
  footer say this; the footer line "Free to use with credit" in the Figma Application pages becomes the trademark
  note.
- **Requests and removals:** through `rahmanhp/litefeedback` (Discussions for logo requests; owners ask for a
  removal there too) for now.

## Open

- **Broken in Figma (fix the components, then re-extract):** the icons of Antigravity, Meta AI and Million render
  empty or nearly empty in the Figma file itself (groups without visible content), so their SVGs are blank too.
- **Light logos:** some logos are white or light by design (Game Analytics wordmark, Kiro, the Appcircle wordmark
  text) and vanish on a light background; the site shows them on a dark tile, or the brand's dark version is added.
- **Raster and filters:** 7 logos hold a raster image (Amar Bank, digibank, DJP Online, Maxstream, Motion Pay,
  Payoneer, Toyota Astra Financial) and 26 use a blur filter (Google, Vite family and others); they work as SVG but
  are larger and can't be mono. Redrawing them as vectors is optional.
