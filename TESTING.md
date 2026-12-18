# Testing — Lite Logos

| Layer      | Tool       | Command             | What it covers |
| ---------- | ---------- | ------------------- | -------------- |
| Lint       | ESLint     | `npm run lint`      | Next.js and React rules |
| Types      | TypeScript | `npm run typecheck` | Whole project |
| Unit       | Vitest     | `npm test`          | Release tooling, SEO files |
| End-to-end | Playwright | `npm run test:e2e`  | The page, SEO files, accessibility (desktop + mobile) |

CI runs all of them on every push and pull request to `dev`, `staging` and `main` (`.github/workflows/ci.yml`).

## Unit tests

- **`scripts/__tests__/prebump.test.ts`**: the release version from commit types and `RELEASE_AS`.
- **`tests/unit/seo.test.ts`**: every sitemap URL carries `SITE.releaseDate`, previews are blocked in `robots.txt`,
  JSON-LD types and escaping, and `SITE.version` equals `package.json`.

- **`tests/unit/logos.test.ts`**: the logo data from `npm run logos:extract`: 1,981 brands, 2,516 logos, 23
  categories; unique slugs and code names; every manifest entry has its SVG files and the other way round; clean,
  self-contained SVGs (no scripts, handlers, external refs or layer names; ids prefixed per file) at 48×48 or 32 tall;
  source, license and valid colors; `raster` and `mono` agree with the files.
- **`tests/unit/package.test.ts`**: builds `@liteds/logos` and `@liteds/logos-react` into `node_modules/.cache`:
  export names match the manifest's code; one export per brand; the rendered paths equal the source SVG (icon and
  wordmark, fallback to the type a brand has); the brand name as title, `title=""` decorative, size by height;
  mono only on logos that allow it; unique ids per render; every kind of logo (filter, mask, gradients, image,
  pattern, use) renders without React warnings; `require()`, TypeScript and tree-shaking (two logos stay under 40 KB).
- **`tests/unit/frameworks.test.ts`**: builds the Vue, React Native (against a stand-in react-native-svg), Svelte,
  Astro and Angular packages: they render (or compile, for every Astro and Svelte file) with the same props, titles
  and unique ids, work with `require()` where they ship CommonJS, and type-check.

## End-to-end tests — `tests/e2e`

Playwright starts the production server (`npm run start`), so build first:

```bash
npm run build
npm run test:e2e
```

- **`pages.spec.ts`**: title, canonical, description, Open Graph/Twitter and JSON-LD on `/`; trademark note and Lite
  family links; 404; `sitemap.xml`, `robots.txt`, manifest, favicon, share image and the IndexNow key file; no
  horizontal scroll at 1440, 768 and 375px.
- **`a11y.spec.ts`**: axe-core WCAG 2.1 A/AA on `/` and the 404 page.

Each test runs on a desktop (1440×900) and a mobile (Pixel 7) viewport. Traces are off locally; to debug a failure,
run it again with `--trace on` and open the trace with `npx playwright show-trace`.

## With the full site (stages C4–C5)

Same layers and layout as Lite and Lite Icons; each new route or flow gets its test with it:

| Area | File (planned) | What it covers |
| ---- | -------------- | -------------- |
| Docs nav | `tests/unit/docs-nav.test.ts` | Nav tree, `ready` flags and MDX files agree; pager; pages not ready are never linked |
| Components | `tests/unit/components/*.test.tsx` (jsdom) | Browser filters and Mono toggle, details panel, bundle, search, theme toggle |
| Routes | `tests/e2e/pages.spec.ts` | Every route in `ROUTES` (`tests/e2e/helpers.ts`): title, one H1, canonical, description, OG image, JSON-LD, no page errors; brand pages; 404 |
| Browser | `tests/e2e/logos.spec.ts` | Search, filters, shareable URLs, keyboard, details panel and copy, bundle and Download all, no results |
| Layout | `tests/e2e/layout.spec.ts` | No horizontal scroll at 1440, 1024, 768 and 375px on every route |
| Accessibility | `tests/e2e/a11y.spec.ts` | axe on every route in Light and Dark, open search, menu and details panel; `KNOWN_ISSUES` only with Rahman's OK |

## Manual checks before promoting to `main`

- Open the preview on a phone and on desktop (1440, 1024, 768, 375), in Light and Dark.
- Paste the preview URL into a link preview (Slack, X, LinkedIn) and check the share image.
