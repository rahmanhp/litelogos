# SEO

Phase 0 exists to get the domain indexed weeks before the full release, so every SEO basic ships with the
coming-soon page.

## What is in place

| Item | Where |
| ---- | ----- |
| Title, template `%s · Lite Logos`, description, keywords, canonical | `src/app/layout.tsx` |
| Structured data: `WebSite` + `Organization` | `src/lib/structured-data.ts`, rendered in `src/app/page.tsx` |
| `sitemap.xml`, `lastModified` = the live release's date (`SITE.releaseDate`) | `src/app/sitemap.ts` |
| `robots.txt` — production allows crawling (except `/api/`); Vercel previews return `Disallow: /` | `src/app/robots.ts` |
| Open Graph / Twitter image (1200×630, dark) | `src/app/opengraph-image.tsx` |
| Favicon (temporary until the logo exists) and web manifest | `src/app/icon.svg`, `src/app/manifest.ts` |
| Server-rendered static page, fast and fully crawlable | `src/app/page.tsx` |
| Google Search Console: HTML file (keep it forever) and the meta tag from `GOOGLE_SITE_VERIFICATION` | `public/google15f00b94d0e2a82c.html`, `src/app/layout.tsx` |
| IndexNow key and submission | `public/4d1897b518cc068b2558ce0335b9305d.txt`, `.github/workflows/indexnow.yml` |

From the full release: one page per brand at `/logos/<slug>` with a unique title and description, `ImageObject` and
`BreadcrumbList` JSON-LD, breadcrumbs and related brands (PRD 5.4); the sitemap lists them and every ready docs page
from the nav tree. The OG image and favicon move to the Lite Logos logo and Lite tokens.

## Sitemap `lastModified`

Every URL in `/sitemap.xml` carries the live release's date: `SITE.releaseDate` in `src/lib/site.ts`, which
`release` sets to the release day. A build without a release keeps the same date, so search engines only see pages
as changed when a release ships. `tests/unit/seo.test.ts` checks it.

## IndexNow

IndexNow tells Bing, Yandex, Seznam, Naver and the other participating engines that pages changed. Google doesn't
use IndexNow; it follows Search Console and the sitemap.

- **Key**: `4d1897b518cc068b2558ce0335b9305d`, served as plain text at
  `https://litelogos.vercel.app/4d1897b518cc068b2558ce0335b9305d.txt` from `public/`. It is public by design, not a
  secret.
- **When it runs**: on `deployment_status` when Vercel reports a successful Production deployment (previews are
  skipped), and by hand: `gh api -X POST repos/rahmanhp/litelogos/actions/workflows/indexnow.yml/dispatches -f ref=main`.
  GitHub runs both only from the workflow on the default branch, so check the Actions tab after the first deploy.
- **What it does**: checks the key file is live, reads every `<loc>` from the production `/sitemap.xml`, and POSTs
  them to `https://api.indexnow.org/indexnow`. HTTP 200 or 202 passes; anything else fails the run.
- **Changing the key**: replace the file, the workflow value and the key in `tests/e2e/pages.spec.ts` together.
- Same setup as Calcsss, Lite and Lite Icons; keep them consistent.

## Registering with Google Search Console (manual)

This needs Rahman's Google account, so it can't be automated from the repo.

1. Make sure `main` is deployed and https://litelogos.vercel.app shows the coming-soon page.
2. Open https://search.google.com/search-console, choose **Add property › URL prefix**, enter
   `https://litelogos.vercel.app/` (a *Domain* property needs DNS access, which `vercel.app` doesn't give).
3. **HTML file** method: download the `google….html` file and add it to `public/` (keep it forever; removing it
   un-verifies the site). As a backup, the **HTML tag** method: copy the `content` value into
   `GOOGLE_SITE_VERIFICATION` in Vercel (Production) and redeploy.
4. Click **Verify**, then **Sitemaps** › submit `sitemap.xml`.
5. Optional: **URL Inspection** on `/` › **Request indexing**.

Bing Webmaster Tools can import the property from Google Search Console in one step.

## Status

- [x] Search Console HTML file in `public/google15f00b94d0e2a82c.html` (shipped in 0.0.0)
- [ ] Search Console verified
- [ ] Sitemap submitted
- [x] First IndexNow run green (Dec 6, 2026, started by hand)
