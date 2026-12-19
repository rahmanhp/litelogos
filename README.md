# Lite Logos

A free library of brand logos as clean SVGs — 2,516 logos of 1,981 brands in 23 categories, each an Icon or a
Wordmark in the brand's own colors — with a website to browse, copy and download them, npm packages for seven
frameworks, a CDN, a Figma plugin and a Figma Community file. Part of the Lite ecosystem with
[Lite Design System](https://litedesignsystem.vercel.app) and [Lite Icons](https://liteicons.vercel.app).

**Live:** [litelogos.vercel.app](https://litelogos.vercel.app) — coming soon until the full release (built on `dev`).

All logos are trademarks of their respective owners. Lite Logos provides them for identification only; no
endorsement is implied.

## Tech Stack

| Aspect | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| Styling | Lite: `@liteds/css` (Lite tokens, Tailwind CSS v4) and `@liteds/react`, Manrope |
| UI icons | `@liteds/icons-react` |
| Testing | Vitest (unit), Playwright + axe-core (end-to-end, accessibility) |
| Hosting | Vercel |
| Design | Figma |

## Getting Started

```bash
npm ci        # Node version from .nvmrc
npm run dev   # http://localhost:3000
```

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build && npm run test:e2e
```

Every check, e2e included, runs in the cloud session before each push; CI in GitHub Actions runs only by hand (see
TESTING.md).

## Project Structure

```
src/app/         # Routes, sitemap, robots, manifest, OG image, 404
src/components/  # Site pieces (shell, home, logo browser, docs, pages)
src/content/     # Copy (en.ts), nav tree, docs and page MDX
src/generated/   # Logo data for the site, from logos/ (npm run logos:data, git-ignored)
src/lib/         # Site facts (site.ts), logos, search, bundle, SEO / JSON-LD
logos/           # Logo source: icon/<slug>.svg, wordmark/<slug>.svg, manifest.json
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
| `CLAUDE.md`, `NOTES.md` | Working rules for Claude |

© Rahman HP. Closed source; the site code and tooling are not licensed for reuse.
