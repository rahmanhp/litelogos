# Lite Logos

A free library of brand logos as clean SVGs — 2,516 logos of 1,981 brands in 23 categories, each an Icon or a
Wordmark in the brand's own colors — with a website to browse, copy and download them, npm packages for seven
frameworks, native packages for [Swift](native/apple/README.md), [Android](native/android/logos/README.md) and
[Windows](native/windows/LiteDS.Logos/README.md), a CDN, a Figma Community file and a Figma plugin (coming soon). Part of the Lite ecosystem with
[Lite Design System](https://litedesignsystem.vercel.app), [Lite Icons](https://liteicons.vercel.app) and
[Lite Fonts](https://litefonts.vercel.app).

**Live:** [litelogos.vercel.app](https://litelogos.vercel.app).

All logos are trademarks of their respective owners. Lite Logos provides them for identification only; no
endorsement is implied.

## Tech Stack

| Aspect | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| Styling | Lite: `@liteds/css` (Lite tokens, Tailwind CSS v4) and `@liteds/react`, Lite Fonts (`@liteds/fonts`) |
| UI icons | `@liteds/icons-react` |
| Testing | Vitest (unit), Playwright + axe-core (end-to-end, accessibility) |
| Hosting | Vercel, static export |
| Design | Figma |

## Getting Started

```bash
npm ci        # Node version from .nvmrc
npm run dev   # http://localhost:3000
```

## Pages

`/` home · `/logos` logo browser · `/logos/<slug>` one page per brand · `/get-started` · `/setup/<platform>` · `/download` ·
`/brands` · `/resources` · `/support` · `/legal`. The full map is in [docs/LITE-LOGOS.md](docs/LITE-LOGOS.md).

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build && npm run test:e2e
```

CI in GitHub Actions runs these on every push to `dev` (e2e: the smoke set) and `staging` (the full suite); see
TESTING.md.

## Project Structure

```
src/app/         # Routes, sitemap, robots, manifest, OG image, 404
src/components/  # Site pieces (shell, home, logo browser, docs, pages)
src/content/     # Copy (en.ts), nav tree, docs and page MDX
src/generated/   # Logo data for the site, from logos/ (npm run logos:data, git-ignored)
src/lib/         # Site facts (site.ts), logos, search, bundle, SEO / JSON-LD
logos/           # Logo source: icon/<slug>.svg, wordmark/<slug>.svg, manifest.json
native/          # Swift, Android and Windows packages, with data generated from logos/ (npm run native:build)
packages/        # @liteds/logos* npm packages, generated from logos/ (npm run package:build)
scripts/         # Release tooling; logo extraction, site data, Download all ZIPs, package builds
tests/           # Vitest unit tests and Playwright e2e/accessibility tests
docs/            # Plan and decisions, release checklist, SEO notes, archived notes
```

## Documentation

| File | What it holds |
|---|---|
| [`PRD.md`](./PRD.md) | Product requirements (the main reference) |
| [`docs/LITE-LOGOS.md`](./docs/LITE-LOGOS.md) | What is decided, what is done, what to build next |
| [`DEVELOPMENT.md`](./DEVELOPMENT.md) | Setup, scripts, logos, packages, branches, release, deploy, troubleshooting |
| [`TESTING.md`](./TESTING.md) | Automated tests and the manual checklist |
| [`CHANGELOG.md`](./CHANGELOG.md) | Release notes |
| [`docs/RELEASE-CHECKLIST.md`](./docs/RELEASE-CHECKLIST.md) | Checklist for the next release |
| [`docs/SEO.md`](./docs/SEO.md) | Metadata, structured data, sitemap, IndexNow, Search Console |
| [`docs/VERCEL-LIMITS.md`](./docs/VERCEL-LIMITS.md) | Static export, redirects and previews |
| [`SECURITY.md`](./SECURITY.md), [`CONTRIBUTING.md`](./CONTRIBUTING.md) | Reporting a security problem, sending a change |
| `CLAUDE.md`, `NOTES.md` | Working rules for Claude |

## Feedback

[Request a logo](https://litelogos.vercel.app/request-a-logo), or [open an issue](https://github.com/rahmanhp/litelogos/issues/new/choose)
to report a bug, make a suggestion or ask for the removal of a logo you own. Questions and ideas go to [Discussions](https://github.com/rahmanhp/litelogos/discussions).
Security problems go to a [private report](SECURITY.md). Before you send code, read [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Every logo is a trademark of its owner; Lite Logos grants no rights to it. The code of the npm packages is free to use
in personal and commercial projects, and may not be resold. The website code is public to read, not to reuse. See
[LICENSE](LICENSE), © Rahman HP, and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
