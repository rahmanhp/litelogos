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
| C1 | Docs rewritten to the current decisions on the Lite standard (this file, PRD, CLAUDE, NOTES, DEVELOPMENT, TESTING, README); `tag.yml` gets `retag`; CI actions updated to the versions Lite uses |

## Next (stage C, on `dev`, no release)

1. **C2 — logo data:** export each category frame of the Community file, `scripts/extract-logos.ts` writes
   `logos/icon|wordmark/<slug>.svg` and `logos/manifest.json`; validation tests (counts, unique slugs and code
   names, clean SVGs, mono check).
2. **C3 — packages:** seven packages at `0.0.0-next.0` generated from `logos/`; `publish-npm.yml` from Lite Icons;
   first publish with `NPM_TOKEN` (dry run first, after Rahman's go), then Trusted Publishing, then delete the
   `lite-publish` token and the `NPM_TOKEN` secrets in `lite`, `liteicons` and `litelogos` and set "disallow bypass
   2fa tokens" on every package.
3. **C4 — site:** rebuild on the Lite Icons shell from the Figma Application pages: Home, `/logos` (sticky,
   details, bundle, Download all, no results), `/logos/<slug>` (1,981 static pages), `/docs` with the seven package
   pages, `/packages`, Request a logo, Trademarks, License, Terms, Privacy, `/changelog`, search, 404.
4. **C5 — tests and checks:** unit, e2e and axe (TESTING.md), CHANGELOG 0.0.0 written by hand, every check, push
   `dev`, CI green, then Rahman reviews the preview.

Later: Figma plugin code; the release (stage 10) together with Lite and Lite Icons.

## To confirm with Rahman

- License wording (`LICENSE` and `/license`): the footer says "Free to use with credit"; what the credit covers
  (Lite Logos' curation and files) while the logos stay their owners' trademarks.
- Removal requests: a `litefeedback` Issue template or Discussions category for trademark owners.
