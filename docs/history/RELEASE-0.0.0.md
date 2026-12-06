# Release 0.0.0 (coming soon) — Dec 6, 2026

Tick `[x]` when an item is done; write a note under an item when something needs changing. After each release, copy
its part of this file to `docs/history/RELEASE-<version>.md` and remove it here.

**Links**

- Production: https://litelogos.vercel.app · `staging`: https://litelogos-staging.vercel.app · `dev`:
  https://litelogos-dev.vercel.app
- Figma: link from Rahman (design runs in parallel)

---

## Before

- [x] Vercel project `litelogos` connected to `rahmanhp/litelogos`, Production Branch `main`
- [x] Branch domains `litelogos-dev.vercel.app` (`dev`) and `litelogos-staging.vercel.app` (`staging`)
- [x] GitHub default branch set to `dev`

## Scope

- [x] Coming-soon page: "Coming soon", tagline, description, what's coming, Lite family links, trademark note
- [x] SEO: metadata, canonical, OG/Twitter image, JSON-LD, sitemap, robots, favicon, manifest, IndexNow
- [x] Tooling: CI, tag releases, IndexNow workflow, husky + commitlint, release/deploy scripts, tests, docs
- [x] Google Search Console HTML file in `public/google15f00b94d0e2a82c.html`

## Release

- [x] `CHANGELOG.md` entry dated on the deploy day
- [x] `releaseDate` in `src/lib/site.ts` = the deploy day; commit `chore(release): 0.0.0`
- [x] `deploy` (with Rahman's go-ahead), Dec 6, 2026
- [x] CI green on `main`, Vercel production READY, "Tag releases" created `v0.0.0`
- [x] First IndexNow run green (started by hand: the Vercel `deployment_status` event did not trigger it)
- [ ] Search Console: verify, submit `sitemap.xml`, request indexing for `/`
- [x] This part copied to `docs/history/RELEASE-0.0.0.md`

---

## Later

- [ ] Phase 1 (full release, 300–500 logos): see PRD section 6
- [ ] Logo set and sources (benchmark: logos.lndev.me), `/stats` and analytics: separate discussions first
