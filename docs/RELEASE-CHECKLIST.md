# Release checklist — next

Tick `[x]` when an item is done; write a note under an item when something needs changing. After each release, copy
its part of this file to `docs/history/RELEASE-<version>.md` and remove it here.

- **0.0.0** (released Dec 6, 2026): see [history/RELEASE-0.0.0.md](history/RELEASE-0.0.0.md).

**Links**

- Production: https://litelogos.vercel.app · `staging`: https://litelogos-staging.vercel.app · `dev`:
  https://litelogos-dev.vercel.app
- Figma: Lite Logos (working file, `XsmjDsLgVj96kQJgCSDSUZ`) and Lite Logos (Community, `TIDSrxh8JPtbFbaQ7eI5Ug`)
- Plan and stages: [LITE-LOGOS.md](LITE-LOGOS.md)

---

## Not tied to a version

- [ ] Search Console: verify (HTML file is live), submit `sitemap.xml`, request indexing for `/`
- [ ] Check that IndexNow starts on its own after the next Production deployment (`deployment_status`); if not, run
      it by hand after each deploy (see [SEO.md](SEO.md#indexnow))

---

## 0.0.0 again — full release (re-released 0.0.0)

- [ ] C2–C5 done on `dev` (see [LITE-LOGOS.md](LITE-LOGOS.md)), CI is green on `staging` (full e2e suite), Rahman reviewed the preview
- [ ] `@liteds/logos*` at 0.0.0 published after the deploy; Trusted Publishing on every package, token removed
- [ ] CHANGELOG 0.0.0 rewritten by hand; Reset version (DEVELOPMENT.md), `retag` 0.0.0
- [ ] Sitemap lists every ready page and brand page; IndexNow run green; Search Console sitemap resubmitted
- [ ] Figma Community file published; plugin card stays "Coming soon" until the plugin is approved

## Later

- [x] Figma plugin code (`figma-plugin/`, built on `dev`; first publish after the site is live on `main`)
- [ ] More logos in batches (target about 15,000)
