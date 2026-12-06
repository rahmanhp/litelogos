# Development

Lite Logos is a closed-source project with a single author, Rahman HP. The repository is private and every change
comes from the author; outside contributions are not accepted. Every commit is authored by Rahman (`rahmanhp`).
Cloud sessions are the single source of truth: development, releases, deploys and tags run only in Claude Code
cloud sessions. The logos themselves are trademarks of their owners and are not licensed by Lite Logos.

## Branches

```
dev ──▶ staging ──▶ main
```

| Branch    | Purpose           | Deploys to |
| --------- | ----------------- | ---------- |
| `dev`     | Integration (default branch) | https://litelogos-dev.vercel.app (preview) |
| `staging` | Release candidate | https://litelogos-staging.vercel.app (preview) |
| `main`    | Production        | https://litelogos.vercel.app |

These are the only branches. Develop, fix and test only on `dev`; a push to `dev` only creates a Vercel preview,
which is where changes get checked. `staging` and `main` are updated only by `deploy`, once Rahman confirms `dev`
is bug-free and says to release. Fixes to a feature that has not reached production go into the pending release,
not a separate patch version.

## Setup

```bash
nvm use        # Node 24
npm ci
npm run dev    # http://localhost:3000
```

Environment variables (Vercel → litelogos → Settings → Environment Variables; none are needed to run locally):

| Name | Where | Used for |
| ---- | ----- | -------- |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Set by the Upstash integration (Vercel → Storage) | "Notify me" emails. `UPSTASH_REDIS_REST_URL` / `_TOKEN` work too. Without them `/api/notify` answers 503. |
| `GOOGLE_SITE_VERIFICATION` | Production | Google Search Console meta tag (see [docs/SEO.md](docs/SEO.md)) |

## Scripts

| Script | What it does |
| ------ | ------------ |
| `npm run dev` | Development server |
| `npm run build` / `npm run start` | Production build and server |
| `npm run lint` | ESLint (Next.js rules) |
| `npm run typecheck` | Route types + `tsc --noEmit` |
| `npm test` | Vitest unit tests |
| `npm run test:e2e` | Playwright end-to-end and accessibility tests (build first) |
| `npm run checkpoint` | Push `dev`, merge it into `staging`, push `staging` |
| `npm run deploy` | `checkpoint`, then merge `staging` into `main` and push |
| `npm run release` | Bump the version (`commit-and-tag-version`) and push `dev` |

## Before pushing

```bash
npm run lint && npm run typecheck && npm test
npm run build && npm run test:e2e
```

In the cloud sandbox, run e2e with the preinstalled browser:
`PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium npm run test:e2e`.

## Commits

Conventional Commits, checked by commitlint in a husky `commit-msg` hook (`npm ci` sets it up). Commits are authored
by `rahmanhp`, with no Claude attribution trailers. The type decides the next version:

| Type | Bump | Use for |
| ---- | ---- | ------- |
| `fix:` | patch | Bug fixes users notice |
| `feat:` | minor | New features users notice |
| `feat!:` or a `BREAKING CHANGE:` footer | major | Big changes, such as a redesign |
| `chore:`, `ci:`, `docs:`, `test:`, `refactor:`, `style:` | patch | Internal work |

While Lite Logos is in 0.0.x, pass the target version to `release` (see below) instead of relying on the type.
The coming-soon release stays at **0.0.0** until Rahman says otherwise.

## Release and deploy

`release` and `deploy` are separate: `release` only bumps the version and commits `chore(release): x.y.z` on `dev`;
`deploy` only syncs branches and ships to production. Run `release` once, then `deploy` on the same day, only after
Rahman confirms `dev` is bug-free and says to release. Follow [docs/RELEASE-CHECKLIST.md](docs/RELEASE-CHECKLIST.md).

```bash
node deploy.js build
node deploy.js push "fix:/feat:/feat!: commit message"
node deploy.js release ["fix:/feat:/feat!: commit message"] [target-version]
node deploy.js checkpoint ["fix:/feat:/feat!: commit message"]
node deploy.js deploy ["fix:/feat:/feat!: commit message"]
node deploy.js preview [target-version]
```

- `CHANGELOG.md` is written by hand (user-facing language, same style as earlier entries) before `release`;
  `.versionrc.js` skips the generated changelog.
- **Always run `preview` before `release`.** `scripts/prebump.js` decides the next full version, and
  `commit-and-tag-version` always uses what it prints: its output **replaces** any `--release-as` flag. To force a
  version, pass a full version or a bump level (handed to `prebump.js` as `RELEASE_AS`):

  ```bash
  node deploy.js preview 0.0.1
  node deploy.js release "chore: release 0.0.1" 0.0.1
  ```

- `release` bumps `package.json`, `package-lock.json` and `src/lib/site.ts`, where `scripts/version-file.js` also
  sets `releaseDate` to today in Asia/Jakarta. `releaseDate` is the day of the push to `main` (and the sitemap's
  `lastModified`); if `deploy` runs on another day, fix it first.
- **First release (0.0.0):** `package.json` is already at 0.0.0, so there is nothing to bump. Set `releaseDate` in
  `src/lib/site.ts` to the deploy day, then commit `chore(release): 0.0.0` by hand (`git commit --allow-empty` if
  nothing else changed) and run `deploy`. The "Tag releases" workflow tags it `v0.0.0`.
- Git tags: cloud sessions can't push tags, so `release` creates none (`skip.tag` in `.versionrc.js`). After
  `deploy` pushes `main`, `.github/workflows/tag.yml` tags every new `chore(release): X.Y.Z` commit as `vX.Y.Z`. To
  re-run it: `gh api -X POST repos/rahmanhp/litelogos/actions/workflows/tag.yml/dispatches -f ref=main`.
- `deploy` runs `checkpoint` (`dev` → `staging`), then merges `staging` into `main` with a merge commit and pushes
  it; the push to `main` triggers Vercel. `main` content always equals `dev` right after a deploy. It then checks
  the Vercel CLI login and runs `vercel --yes`; that step is optional, because the push already deploys.

## Vercel

- Project `litelogos`, connected to `rahmanhp/litelogos`; Production Branch `main`.
- Branch domains: `litelogos-dev.vercel.app` → `dev`, `litelogos-staging.vercel.app` → `staging` (Settings →
  Domains → Add → Git Branch).
- `vercel.json` turns off deployments for Dependabot branches.
- Previews answer `Disallow: /` in `robots.txt`, so only production is indexed.

## Troubleshooting

**`npm install` crashes with "Cannot read properties of null (reading 'edgesOut')".** npm 10 can't build the tree
from scratch for this dependency set. Keep `package-lock.json`, use `npm ci`, and add or update one package at a
time (`npm install <pkg>@<version>`).

**`deploy` fails at `git checkout main` or later.** `dev` and `staging` are already pushed and nothing needs
cleaning up; re-run `deploy`.

**Version came out wrong.** `prebump.js` output always wins, so `--release-as` passed straight to
`commit-and-tag-version` has no effect. Check `node deploy.js preview`, then pass the target with
`node deploy.js release "..." X.X.X`.

**E2E tests fail locally with "Executable doesn't exist".** Run `npx playwright install chromium`, or point to an
installed Chromium: `PLAYWRIGHT_CHROMIUM_PATH=/path/to/chrome npm run test:e2e`.

## "Notify me" (`/api/notify`)

- Emails live in Upstash Redis (Vercel → Storage), in the hash `ll:<env>:notify` (email → time of the first
  sign-up). Keys are prefixed with the Vercel environment, so preview sign-ups never mix with production. Read the
  list in the Upstash console (Data Browser); it is never shown on the site.
- Same-origin requests only, a hidden honeypot field (`company`), 5 sign-ups per visitor per 10 minutes (hashed
  IP, never stored raw). Details in `src/lib/notify-server.ts`.
