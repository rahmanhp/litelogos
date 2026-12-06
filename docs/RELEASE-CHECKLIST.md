# Release checklist — next

Tick `[x]` when an item is done; write a note under an item when something needs changing. After each release, copy
its part of this file to `docs/history/RELEASE-<version>.md` and remove it here.

- **0.0.0** (released Dec 6, 2026): see [history/RELEASE-0.0.0.md](history/RELEASE-0.0.0.md).

**Links**

- Production: https://litelogos.vercel.app · `staging`: https://litelogos-staging.vercel.app · `dev`:
  https://litelogos-dev.vercel.app
- Figma: link from Rahman (design runs in parallel)

---

## Not tied to a version

- [ ] Search Console: verify (HTML file is live), submit `sitemap.xml`, request indexing for `/`
- [ ] Check that IndexNow starts on its own after the next Production deployment (`deployment_status`); if not, run
      it by hand after each deploy (see [SEO.md](SEO.md#indexnow))

---

## Later

- [ ] Phase 1 (full release, 300–500 logos): see PRD section 6
- [ ] Logo set and sources (benchmark: logos.lndev.me), `/stats` and analytics: separate discussions first
