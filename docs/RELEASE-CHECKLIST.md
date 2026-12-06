# Release checklist — 0.0.0 (coming soon)

Tick `[x]` when an item is done; write a note under an item when something needs changing. After each release, copy
its part of this file to `docs/history/RELEASE-<version>.md` and remove it here.

**Links**

- Production: https://litelogos.vercel.app · `staging`: https://litelogos-staging.vercel.app · `dev`:
  https://litelogos-dev.vercel.app
- Figma: link from Rahman (design runs in parallel)

---

## Before

- [ ] Vercel project `litelogos` connected to `rahmanhp/litelogos`, Production Branch `main`
- [ ] Branch domains `litelogos-dev.vercel.app` (`dev`) and `litelogos-staging.vercel.app` (`staging`)
- [ ] GitHub default branch set to `dev`
- [ ] Upstash Redis connected to the project (`KV_REST_API_URL`, `KV_REST_API_TOKEN` for Production and Preview)
- [ ] A test sign-up on the `dev` preview shows up in Upstash under `ll:preview:notify`

## Scope

- [x] Coming-soon page: name, tagline, description, Notify me, what's coming, Lite family links, trademark note
- [x] SEO: metadata, canonical, OG/Twitter image, JSON-LD, sitemap, robots, favicon, manifest, IndexNow
- [x] Tooling: CI, tag releases, IndexNow workflow, husky + commitlint, release/deploy scripts, tests, docs
- [ ] Google Search Console HTML file in `public/` (after Rahman adds the property)

## Release

- [ ] `CHANGELOG.md` entry dated on the deploy day
- [ ] `releaseDate` in `src/lib/site.ts` = the deploy day; commit `chore(release): 0.0.0`
- [ ] `deploy` (with Rahman's go-ahead)
- [ ] CI green on `main`, Vercel production READY, "Tag releases" created `v0.0.0`
- [ ] First IndexNow run green
- [ ] Search Console: verify, submit `sitemap.xml`, request indexing for `/`
- [ ] This part copied to `docs/history/RELEASE-0.0.0.md`

---

## Later

- [ ] Phase 1 (full release, 300–500 logos): see PRD section 6
- [ ] Logo set and sources (benchmark: logos.lndev.me), `/stats` and analytics: separate discussions first
