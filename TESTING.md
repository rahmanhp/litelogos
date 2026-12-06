# Testing

| Layer      | Tool       | Command             | What it covers |
| ---------- | ---------- | ------------------- | -------------- |
| Lint       | ESLint     | `npm run lint`      | Next.js and React rules |
| Types      | TypeScript | `npm run typecheck` | Whole project |
| Unit       | Vitest     | `npm test`          | Release tooling, Notify me validation and storage, SEO files |
| End-to-end | Playwright | `npm run test:e2e`  | The page, Notify me, SEO files, accessibility (desktop + mobile) |

CI runs all of them on every push and pull request to `dev`, `staging` and `main` (`.github/workflows/ci.yml`).

## Unit tests

- **`scripts/__tests__/prebump.test.ts`**: the release version from commit types and `RELEASE_AS`.
- **`tests/unit/notify.test.ts`**: email validation and normalization, the honeypot, and `saveEmail` against an
  in-memory Redis (first sign-up date kept, repeat answers the same, rate limit per visitor, no raw IP in keys, 503
  without Upstash).
- **`tests/unit/seo.test.ts`**: every sitemap URL carries `SITE.releaseDate`, previews are blocked in `robots.txt`,
  JSON-LD types and escaping, and `SITE.version` equals `package.json`.

## End-to-end tests — `tests/e2e`

Playwright starts the production server (`npm run start`), so build first:

```bash
npm run build
npm run test:e2e
```

- **`pages.spec.ts`**: title, canonical, description, Open Graph/Twitter and JSON-LD on `/`; trademark note and Lite
  family links; 404; `sitemap.xml`, `robots.txt`, manifest, favicon, share image and the IndexNow key file; no
  horizontal scroll at 1440, 768 and 375px.
- **`notify.spec.ts`**: sign-up success (sent once, normalized, double submit ignored), invalid email caught before
  sending (focus back on the field, error clears while typing), server errors, and the API (400 invalid, fake 200
  for the honeypot, 403 cross-site, 503 without Upstash).
- **`a11y.spec.ts`**: axe-core WCAG 2.1 A/AA on `/` and the 404 page, and on the Notify me error and success states.

Each test runs on a desktop (1440×900) and a mobile (Pixel 7) viewport. Traces are off locally; to debug a failure,
run it again with `--trace on` and open the trace with `npx playwright show-trace`.

## Manual checks before promoting to `main`

- Open the preview on a phone and on desktop (1440, 768, 375).
- Sign up with a real address on the `dev` preview, then check it in the Upstash console under `ll:preview:notify`.
- Paste the preview URL into a link preview (Slack, X, LinkedIn) and check the share image.
