# Testing — Lite Logos

| Layer      | Tool       | Command             | What it covers |
| ---------- | ---------- | ------------------- | -------------- |
| Lint       | ESLint     | `npm run lint`      | Next.js and React rules |
| Types      | TypeScript | `npm run typecheck` | Whole project |
| Unit       | Vitest     | `npm test`          | Release tooling, SEO files, logo data, packages, site logic and components (jsdom) |
| End-to-end | Playwright | `npm run test:e2e`  | Every route, the logo browser, bundle, search, SEO files, accessibility (desktop + mobile) |

E2e runs in GitHub Actions (`.github/workflows/ci.yml`), next to lint, typecheck, unit tests and build:

| When | E2e tests |
| ---- | --------- |
| Push to `dev` | The smoke set, tests tagged `@smoke` (`npm run test:e2e:smoke`) |
| Push to `staging` | The full suite; it must be green before `main` is updated |
| By hand (Actions → CI → Run workflow) | The full suite, on any branch |

Pushes that change only `*.md` files (except `CHANGELOG.md`) or `docs/` start no run. The smoke set covers one route
per kind of page (`SMOKE_ROUTES` in `tests/e2e/helpers.ts`) and the main flows; keep it small. In the cloud session run
only the specs a change touches. When Actions can't run (billing or quota), run the smoke set there before a push to
`dev` and the full suite before `checkpoint`.

## Unit tests

- **`scripts/__tests__/prebump.test.ts`**: the release version from commit types and `RELEASE_AS`.
- **`tests/unit/seo.test.ts`**: previews are blocked in `robots.txt`,
  JSON-LD types and escaping, and `SITE.version` equals `package.json`.

- **`tests/unit/build-data.test.ts`**: which logos are "ink" (one dark color) and render in `currentColor`.
- **`tests/unit/search.test.ts`**, **`bundle.test.ts`**, **`content.test.ts`**, **`sitemap.test.ts`**: logo search
  ranking, the bundle store and its ZIP layout (`lite-logos-bundle/`), the nav tree against the MDX files, and the
  sitemap's paths and dates.
- **`vercel.test.ts`**: the redirects of `vercel.json` lead to pages that exist, and which pushes Vercel builds.
- **`logo-code.test.ts`**: the code and the prompt of a logo page, per platform and per kind of logo.
- **`whats-new.test.ts`**, **`keyboard.test.ts`**, **`figma-plugin.test.ts`**: a highlight for every version, no keyboard by itself
  on touch, and a plugin panel that is up to date with its source.
- **`tests/unit/components/*.test.tsx`** (jsdom): Add to bundle, the bundle dialog and the logo panel.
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
- **`tests/unit/native.test.ts`**: the data of the Swift, Android and Windows packages: every logo compiles into
  drawing steps the players know, names are unique, and the committed Swift files are up to date. Each package also has
  its own tests in `native/` (XCTest, JUnit with Robolectric, and a small WinUI app) that draw every logo, run by
  `native.yml` on macOS, Ubuntu and Windows.

## End-to-end tests — `tests/e2e`

Playwright serves the static export (`npm run start`, which follows `vercel.json` too), so build first (`prebuild` runs `logos:data` and
`logos:downloads`). In the cloud sandbox:

```bash
npm run build
PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium npm run test:e2e -- --trace off
```

- **`pages.spec.ts`**: every route in `ROUTES` (`helpers.ts`) has one H1, a description and the canonical URL; 404
  for unknown pages and brands; the brand page (types, downloads, install, eight more brands); Request a logo (required name, the
  prefilled GitHub issue); Download (ZIPs, packages, guides); old addresses; sitemap with every brand page, robots,
  IndexNow key; the version chip.
- **`browser.spec.ts`**: search, no results, type and category filters, details panel (sheet on phones), copy SVG,
  the "/" shortcut, Download all, the filters that stay put, and the sections per category.
- **`home.spec.ts`**: the moving rows of logos on Home, also with Reduce Motion and the keyboard.
- **`logo-page.spec.ts`**: the preview, code per platform, Copy prompt, Copy page, share, Previous and Next.
- **`platform.spec.ts`**, **`install-command.spec.ts`**, **`scroll-bars.spec.ts`**: the platform picker, the npm, pnpm, yarn and bun
  tabs, and the floating scroll bars.
- **`bundle.spec.ts`**: adds logos in Color and Mono and checks the ZIP's files.
- **`figma-plugin.spec.ts`**: the Figma plugin panel (`figma-plugin/ui.html`): loads the list, type switch, height, select,
  detail bar, Insert, Copy name, no results.
- **`site.spec.ts`**: search finds logos, categories, pages and offers a request; header links; favicon follows the
  site theme; "Find a page", the sections that start open and the Lite ecosystem links in the sidebar and drawer; theme
  toggle.
- **`layout.spec.ts`**: no route scrolls sideways at 1440, 1024, 768 or 375px (desktop project).
- **`a11y.spec.ts`**: axe-core WCAG A/AA on every route in Light and Dark, plus the open details panel, no results,
  list view with Mono and the 404 page.

Each test runs on a desktop (1440×900) and a mobile (Pixel 7) viewport. Traces are off locally; to debug a failure,
run it again with `--trace on` and open the trace with `npx playwright show-trace`.

## Manual checks before promoting to `main`

- Open the preview on a phone and on desktop (1440, 1024, 768, 375), in Light and Dark.
- Paste the preview URL into a link preview (Slack, X, LinkedIn) and check the share image.
