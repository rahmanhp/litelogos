# Development

Lite Logos has a single author, Rahman HP. The repository is public to read, not open source (see
[LICENSE](LICENSE)); nothing is merged without the author's review. Every commit is authored by Rahman (`rahmanhp`).
Cloud sessions are the single source of truth: development, releases, deploys and tags run only in Claude Code
cloud sessions. The logos themselves are trademarks of their owners and are not licensed by Lite Logos. Part of
the Lite ecosystem: tooling and docs follow Lite (`rahmanhp/lite`); the logo pipeline and packages follow Lite Icons
(`rahmanhp/liteicons`).

## Branches

```
dev ──▶ staging ──▶ main
```

| Branch    | Purpose           | Deploys to |
| --------- | ----------------- | ---------- |
| `dev`     | Integration (default branch) | https://litelogos-dev.vercel.app (preview) |
| `staging` | Release candidate | https://litelogos-staging.vercel.app (preview) |
| `main`    | Production        | https://litelogos.vercel.app |

Vercel builds a preview of `dev` only when the message of the last commit of a push contains `[preview]` (`ignoreCommand` in
`vercel.json`); `staging` and `main` always build. The site is a static export (`out/`), so redirects live in `vercel.json` and
`npm start` serves `out/`. Why: [docs/VERCEL-LIMITS.md](docs/VERCEL-LIMITS.md).

These are the only branches. Develop, fix and test only on `dev`; a `[preview]` push makes a Vercel preview,
which is where changes get checked. `staging` is
updated only by `checkpoint` and `main` only by `deploy`, each after Rahman's go-ahead. Fixes to
a feature that has not reached production go into the pending release, not a separate patch version.

## Setup

```bash
nvm use        # Node 24
npm ci
npm run dev    # http://localhost:3000
```

Environment variables (Vercel → litelogos → Settings → Environment Variables; none are needed to run locally):

| Name | Where | Used for |
| ---- | ----- | -------- |
| `GOOGLE_SITE_VERIFICATION` | Production | Google Search Console meta tag (see [docs/SEO.md](docs/SEO.md)) |

## Scripts

| Script | What it does |
| ------ | ------------ |
| `npm run dev` | Development server |
| `npm run build` / `npm run start` | Production build (`out/`) and a local server for it |
| `npm run lint` | ESLint (Next.js rules) |
| `npm run typecheck` | Route types + `tsc --noEmit` |
| `npm test` | Vitest unit tests |
| `npm run test:e2e` | Playwright end-to-end and accessibility tests (build first) |
| `npm run test:e2e:smoke` | Only the tests tagged `@smoke`, as CI does on `dev` |
| `npm run checkpoint` | Push `dev`, merge it into `staging`, push `staging` |
| `npm run deploy` | After Rahman's OK on `staging`: merge `staging` into `main` and push |
| `npm run release` | Bump the version (`commit-and-tag-version`) and push `dev` |

| `npm run logos:extract` | Figma export → `logos/` (see below) |
| `npm run logos:data` | `src/generated/` (brand data for the site), `public/data/*.json` and `public/svg/` from `logos/`; run by `predev` and `prebuild` |
| `npm run logos:downloads` | The three Download all ZIPs and `manifest.json` in `public/downloads/`, cached in `.next/cache` by logo files and version; run by `prebuild` |
| `npm run package:build` / `package:pack` | The `@liteds/logos*` packages |
| `npm run native:build` | The logo data of the Swift, Android and Windows packages, from `logos/` (see [Native packages](#native-packages-native)) |
| `npm run plugin:build` | The Figma plugin panel, `figma-plugin/ui.html`, from `figma-plugin/src/ui.html` |

`src/generated/`, `public/svg/`, `public/data/` and `public/downloads/` are generated and git-ignored. CI
(`ci.yml`) runs `logos:data` before lint and tests, caches `.next/cache` and hands the generated public files to the e2e job.

## Adding or changing logos

Logos are designed and curated in Figma (Lite Logos (Community), page Logos: one frame per category, every brand a
component set with a Type variant) and extracted into `logos/`. No Figma token is needed: the export runs through the
Figma MCP tools, with the snippets in `scripts/figma/` (see its README):

1. `use_figma` with `scripts/figma/meta.js`: a temp page "__claude-temp (boleh dihapus)" with one rectangle per set,
   its metadata in the layer name. Export the `meta` frame with `download_assets` (`defaultFormat: "svg"`) as
   `meta.svg`, then delete the page by its ID.
2. `use_figma` with `scripts/figma/pack.js`: a temp page with an instance of every variant packed into 4000×4000
   frames (Figma scales down exports over 4096px). Export each frame as `pack0.svg`, `pack1.svg` …, then delete the
   page by its ID.
3. `use_figma` with `scripts/figma/sizes.js`: save the returned string as `sizes.txt`.
4. Run `npm run logos:extract -- <folder with those files>`: it writes `logos/icon/<slug>.svg`,
   `logos/wordmark/<slug>.svg` and `logos/manifest.json` (name, code, category, group, types, website, colors, mono,
   raster, source, license, `addedIn` / `addedAt`), optimized with SVGO and with ids prefixed per file. It lists the
   logos that hold a raster image or a filter, to check by hand.
5. Run `npm run native:build` (the Swift files are committed), then `npm test` (counts, unique slugs and code names, clean SVGs, mono check) and review the diff in `logos/`.
   New brands need their `addedIn` / `addedAt` in the script.
6. Run `npm run build`: it regenerates the site data and the Download all ZIPs (both git-ignored).

Rules: the brand's own colors only; each logo is an Icon or a Wordmark; the display name is the trademark as the
brand writes it ("GitHub"), the code name comes from the slug (`GithubLogo`, `githubLogo`). Mono is generated
(fills become `currentColor`) only for one-color logos with no white knock-outs.

## Before pushing

```bash
npm run lint && npm run typecheck && npm test
npm run build && npx playwright test <file>   # only the e2e specs the change touches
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
Don't use `feat!` for changes that aren't breaking. The full site ships as a re-released **0.0.0** (see
[Reset version](#reset-version)).

## Release and deploy

`release`, `checkpoint` and `deploy` are separate: `release` only bumps the version and commits
`chore(release): X.Y.Z` on `dev`; `checkpoint` ships `dev` to `staging` for the full tests and Rahman's review;
`deploy` ships `staging` to production. Run `release` once, only after Rahman confirms `dev` is bug-free and says to
release, and `deploy` only after he approves `staging`, on the same day as `release`. Follow [docs/RELEASE-CHECKLIST.md](docs/RELEASE-CHECKLIST.md).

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

- `release` bumps `package.json`, `package-lock.json`, the seven `packages/*/package.json` and `src/lib/site.ts`,
  where `scripts/version-file.js` also sets `releaseDate` to today in Asia/Jakarta. `releaseDate` is the day of the push to `main` (and the sitemap's
  `lastModified`); if `deploy` runs on another day, fix it first.
- **First release (0.0.0):** `package.json` is already at 0.0.0, so there is nothing to bump; set the seven
  `packages/*/package.json` from `0.0.0-next.N` to `0.0.0` by hand and drop their `publishConfig.tag`. Set `releaseDate` in
  `src/lib/site.ts` to the deploy day, then commit `chore(release): 0.0.0` by hand (`git commit --allow-empty` if
  nothing else changed) and run `deploy`. The "Tag releases" workflow tags it `v0.0.0`.
- Git tags: cloud sessions can't push tags, so `release` creates none (`skip.tag` in `.versionrc.js`). After
  `deploy` pushes `main`, `.github/workflows/tag.yml` tags every new `chore(release): X.Y.Z` commit as `vX.Y.Z`. It then gives every tag without one a GitHub Release, with that version's notes from the site's changelog (`scripts/release-notes.js`). To
  re-run it: `gh api -X POST repos/rahmanhp/litelogos/actions/workflows/tag.yml/dispatches -f ref=main`.
- `checkpoint` merges `dev` into `staging` and pushes it: CI runs the full e2e suite there. Fix any error on `dev` and
  run `checkpoint` again. Once CI is green, Rahman reviews `staging`.
- `deploy` runs only after his OK: it merges the pushed `staging` into `main` with a merge commit and pushes it, so
  only what was tested and reviewed ships; the push to `main` triggers Vercel. `main` content always equals `dev` right after a deploy. It then checks
  the Vercel CLI login and runs `vercel --yes`; that step is optional, because the push already deploys.

## npm packages (`packages/*`)

Seven packages, all generated from `logos/` by `npm run package:build` (`scripts/build-package.ts` for the core and
React, `scripts/build-frameworks.ts` for the rest; same setup as Lite Icons): `@liteds/logos` (core: one data object
per brand such as `githubLogo`, `toSvg`, `createSvgElement`, `logos.json` and every SVG under `icon/` and
`wordmark/`), `@liteds/logos-react`, `-vue`, `-react-native`, `-svelte`, `-astro` (`GithubLogo` components) and
`-angular` (`<lite-logo [logo]="githubLogo">` plus the data). One export per brand holds every type it has; the props
are the same everywhere: `type` (`"icon"` default, falls back to the type the brand has), `size` (the height,
default 32), `mono` (only for logos with `mono: true`) and `title` (the brand name by default; `""` makes the logo
decorative). Only `packages/*/package.json`, the READMEs and `packages/LICENSE` (copied into each package at build)
are committed; `dist/` and the core's SVG folders are generated. `npm run package:pack` shows what would be
published. `tests/unit/package.test.ts` and `frameworks.test.ts` build every package, render it, `require()` it,
type-check it and check tree-shaking.

- They were prereleases `0.0.0-next.N` (dist-tag `next`) until 0.0.0 (18 Dec 2026), which is on `latest`; from now on, `release` moves the package versions with the site (`.versionrc.js`) and publishing goes
  back to `main` after the deploy.
- Publish only after Rahman's go, by dispatching "Publish npm packages" (`.github/workflows/publish-npm.yml`, copied
  from Lite Icons), dry run first:
  `gh api -X POST repos/rahmanhp/litelogos/actions/workflows/publish-npm.yml/dispatches -f ref=dev -f 'inputs[dry_run]=false'`.
  It skips versions already on npm, so a run that stopped halfway can simply run again.
- Publishing uses npm Trusted Publishing (OIDC) only: every package lists GitHub Actions · `rahmanhp/litelogos` ·
  `publish-npm.yml` as its trusted publisher (publish and dist-tag allowed), and its Publishing access is "disallow
  bypass 2fa tokens". There is no npm token and no `NPM_TOKEN` secret (removed 18 Dec 2026). A brand-new package can
  only get a trusted publisher once it exists on npm: for its first publish, Rahman creates a short-lived granular token
  and saves it as the `NPM_TOKEN` secret, the Publish step gets `NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}` for that one
  run, then the trusted publisher is added and the token, the secret and the env line are removed. npm may hold a
  brand-new package as staged: Rahman approves it in npmjs.com → Staged Packages (2FA). The repository is
  public, so npm adds a provenance statement and checks that `repository.url` in every `packages/*/package.json` is this
  repo. The workflow stamps the license and those links after the build (`scripts/stamp-packages.js`).
- To publish an older release, dispatch from `dev` with that release as the source (`-f 'inputs[source]=<tag or commit>'`),
  always oldest first: each publish takes the `latest` dist-tag.
- npm never accepts the same version twice: bump every `packages/*/package.json` before publishing again.

## Native packages (`native/`)

| Package | Where | For |
| ------- | ----- | --- |
| `LiteDSLogos` | `Package.swift` (repo root), `native/apple` | SwiftUI |
| `io.github.rahmanhp:liteds-logos` | `native/android/logos` | Jetpack Compose |
| `LiteDS.Logos` | `native/windows/LiteDS.Logos` | WinUI 3, drawn with Win2D |

- `npm run native:build` turns `logos/` into Swift, Kotlin and C# data (`scripts/build-native.ts`). None of these
  platforms draws SVG by itself, so `scripts/native/scene.ts` compiles each logo into a short list of drawing steps (the
  format is described at its top) and a small player per platform draws them: `ScenePlayer.swift`, `LogoScene.kt` and
  `ScenePlayer.cs`. A new kind of step has to be added to all three. An SVG feature the compiler doesn't know stops
  the build.
- The Swift files are committed because Swift Package Manager reads the repository; the Kotlin and C# files are
  built where they are needed.
- The version is the one in `package.json`: Gradle and MSBuild read it, and Swift uses the release tag.
- The Android library is built with older versions of Kotlin and Compose on purpose: apps need at least the versions a
  library is built with. Raise them only for a reason.
- `native.yml` compiles and tests all three when their code or the logos change, and draws every logo on each system
  (the `renders-*` artifacts). The cloud sandbox can run the Swift data tests, the Android tests and the Windows
  compile on Linux; SwiftUI and WinUI drawing only run in that workflow.
- Publish after the deploy: Actions → **Publish native packages** on `main`, *Dry run* first. Maven Central needs the
  four secrets of the `release` environment; NuGet uses Trusted Publishing. Swift has no publish step: it is out as soon
  as the release tag exists.

## Figma plugin (`figma-plugin/`)

- `manifest.json`, `code.js` and the panel, `ui.html`, built from `src/ui.html` by `npm run plugin:build`
  (`scripts/build-plugin-ui.tsx` inlines the Lite tokens, Lite Sans, the Lite select and scroll bars, the logo and the UI icons; a unit test fails when
  `ui.html` is stale). It fetches `/data/logos.json` and the logo files from https://litelogos.vercel.app, so
  publish it only after the full site is live on `main`.
- Test and publish steps are in `figma-plugin/README.md`.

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

**`deploy` fails halfway.** `staging` is already pushed and nothing needs cleaning up; go back to `dev` and re-run
`deploy`.

**Version came out wrong.** `prebump.js` output always wins, so `--release-as` passed straight to
`commit-and-tag-version` has no effect. Check `node deploy.js preview`, then pass the target with
`node deploy.js release "..." X.X.X`.

**`npm run lint` breaks after a TypeScript upgrade.** TypeScript is pinned to `~6.0` because typescript-eslint
(via eslint-config-next) does not support TypeScript 7 yet.

**An `@liteds/*` prerelease resolves to `0.0.0-stage`.** A caret range such as `^0.0.0-next.2` matches the
deprecated `0.0.0-stage`; pin exact versions.

**npm publish fails with 403 "temporarily suspended".** npm locked the account after security changes; it blocks
token publishing too. Wait, or ask npm Support, then run the publish workflow again.

**E2E tests fail locally with "Executable doesn't exist".** Run `npx playwright install chromium`, or point to an
installed Chromium: `PLAYWRIGHT_CHROMIUM_PATH=/path/to/chrome npm run test:e2e`.

## Reset version

The full site ships as a re-released **0.0.0**. Runs in a cloud session, only when Rahman says to release. Cloud
sessions can't push, delete or create tags (the GitHub API refuses tag writes too), so the "Tag releases" workflow
moves the tag with its `retag` input:

```bash
# rewrite the CHANGELOG 0.0.0 entry by hand, set releaseDate in src/lib/site.ts to the deploy day, commit, then:
git commit --allow-empty -m "chore(release): 0.0.0"
git push origin dev
npm run checkpoint   # wait for green CI on staging and Rahman's OK, then:
npm run deploy
gh api -X POST repos/rahmanhp/litelogos/actions/workflows/tag.yml/dispatches -f ref=main -f "inputs[retag]=0.0.0"
```

`retag` deletes `v0.0.0` and makes it again on the newest `chore(release): 0.0.0` commit. The release commit must
come after any change to `.github/workflows/`: GitHub refuses (403) a workflow token that tags a commit whose
workflow files differ from `dev`, so after such a change make the empty release commit again and re-run `retag`.
