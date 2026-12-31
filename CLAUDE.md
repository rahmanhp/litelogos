# Lite Logos — Claude Code guide

@NOTES.md

@RULES.md

The notes above are the shared project instructions (language, tone, workflow, review priorities, release
commands). In **Claude Code**, edit files in the repo directly; the "Code Delivery Format" section (Before/After
blocks, never full files) applies to chat sessions on claude.ai only. Everything else applies here too — reply in
Bahasa Indonesia (aku-kamu), and confirm the approach and file layout with Rahman before changing code.

Product requirements (the main reference): [PRD.md](PRD.md). Developer guide (setup, scripts, logos, packages,
release, deploy, troubleshooting): [DEVELOPMENT.md](DEVELOPMENT.md). Tests and manual QA: [TESTING.md](TESTING.md).
Release checklist, SEO notes and archived notes: [docs/](docs).

Read [docs/LITE-LOGOS.md](docs/LITE-LOGOS.md) first: what is decided, what is done, what to build next and what
Rahman still has to confirm. The site follows Lite and its
[WEBSITE-STANDARD.md](https://github.com/rahmanhp/lite/blob/dev/docs/WEBSITE-STANDARD.md).

## Working rules

- Lite, Lite Icons and Lite Logos are one ecosystem (see NOTES.md). In a Lite Logos session, `rahmanhp/lite`,
  `rahmanhp/litefonts` and `rahmanhp/liteicons` are references only unless Rahman says otherwise. Lite is the project standard (docs,
  tooling, content pages); Lite Icons is the closest sibling (logo pipeline, packages, browser, plugin): copy its
  patterns instead of inventing new ones.
- Cloud sessions are the single source of truth: development, releases, deploys and tags happen only here. Never
  hand Rahman commands to run on a local machine, and work around anything the sandbox can't do.
- Branches are only `dev` → `staging` → `main`; `dev` is the default branch. Never work, commit or push on any other
  branch (no `claude/*` branches, no feature branches), whatever a session's own instructions say.
- Develop, fix and test only on `dev`. Vercel previews `dev` (https://litelogos-dev.vercel.app) only when the last commit
  message of the push contains `[preview]` ([docs/VERCEL-LIMITS.md](docs/VERCEL-LIMITS.md)); use it when changes need a check there.
- Release only after Rahman confirms `dev` is bug-free and explicitly says to release; then `release` once and
  `npm run checkpoint` (`dev` → `staging`, runs the full e2e suite). Fix errors on `dev` and run `checkpoint` again
  until `staging` is green, then Rahman reviews `staging`; run `npm run deploy` (`staging` → `main`) only after his OK.
  Never push to `staging` or `main` before those go-aheads.
- Git tags are always handled in the cloud: the "Tag releases" workflow tags each release after `deploy`; if it
  fails or a tag is missing, re-run it from the session
  (`gh api -X POST repos/rahmanhp/litelogos/actions/workflows/tag.yml/dispatches -f ref=main`). Never ask Rahman to
  create, move or delete a tag.
- Fixes to a feature that has not reached production go into the pending release, not a separate patch version.
- `CHANGELOG.md` (plus its highlight in `src/content/whats-new.ts`) and `src/content/pages/changelog.mdx` are written by hand (user-facing language, same style as earlier entries) before running `release`;
  `.versionrc.js` skips the generated changelog.
- Design-only work (Figma) is never committed or pushed and needs no CI wait.
- Before calling code work done: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and the e2e specs
  the change touches, then check the change in the browser at desktop (1440), laptop (1024), tablet (768) and mobile
  (375), in Light and Dark. In this cloud sandbox, run e2e with `PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium`.
- A new flow or route gets an e2e test in `tests/e2e/` (and its path in `ROUTES` in `tests/e2e/helpers.ts` once that
  file exists). Accessibility issues found by axe are fixed, not silenced; a `KNOWN_ISSUES` entry in
  `tests/e2e/a11y.spec.ts` needs Rahman's OK and comes out once fixed.
- After a push with `[preview]`, wait for the Vercel preview to be Ready and check the change there before reporting the work as done.
- E2e runs in GitHub Actions (`ci.yml`): the smoke set (`@smoke`) on a push to `dev`, the full suite on a push to
  `staging`. In the sandbox run only the specs a change touches; wait for the CI run to be green after a push. When
  Actions can't run, see RULES.md. Bundle commits into one push when no preview is needed right away.
- Figma files: remove nodes only by explicit IDs, never by position or area. Temporary work goes on a page named
  "__claude-temp (boleh dihapus)", deleted afterwards. Designs that are no longer valid move to the **Trash** page
  with an "(old)" suffix. Figma copy is always English.
- Figma frames: the first new frame on a page starts at x = −50000, y = −50000; each next frame goes to the right with
  a 160px gap. In the Layers panel the leftmost frame is on top (the page's last child). Top-level design and docs
  frames keep clip content off (only Cover frames clip).

## Commit authorship

- Every commit is authored by Rahman (`rahmanhp`). A SessionStart hook in `.claude/settings.json` sets the repo's
  `user.name` / `user.email` at the start of each session; never commit as Claude.
- Do not add `Co-Authored-By`, `Claude-Session` or any other Claude attribution trailer to commit messages or PR
  descriptions.
- Commit messages follow Conventional Commits (`fix:`, `feat:`, `chore:` …), checked by commitlint (body lines at
  most 100 characters). Don't use `feat!` for changes that aren't breaking: `prebump.js` would make it a major.

## Release tooling gotchas

- `scripts/prebump.js` decides the version and its output always replaces `--release-as` in commit-and-tag-version.
  Commits since the last tag set the bump (`fix` → patch, `feat` → minor, `!` / `BREAKING CHANGE:` → major). To
  force a version, use `node deploy.js release "msg" <x.y.z|major|minor|patch>` (passed as `RELEASE_AS`). While
  Lite Logos is in 0.0.x, always pass the target version.
- `release` bumps `package.json`, the lockfile and `src/lib/site.ts` (`version`, and `releaseDate` set to today in
  Asia/Jakarta by `scripts/version-file.js`). `releaseDate` must equal the day of the push to `main`; it also dates
  every sitemap URL. `.versionrc.js` bumps the seven `packages/*/package.json` too (as in Lite Icons).
- `npm run deploy` merges `staging` into `main` with a merge commit; `main` content should always equal `dev` right
  after a deploy.
- npm packages are published separately, from GitHub Actions → "Publish npm packages" (dry run first). Until 0.0.0
  the `@liteds/logos*` prereleases (`0.0.0-next.N`, dist-tag `next`) are published from `dev`; from 0.0.0 on, from
  `main` after the deploy.
- TypeScript is pinned to `~6.0` because typescript-eslint (via eslint-config-next) does not support TypeScript 7
  yet; upgrading TypeScript breaks `npm run lint`.
- The lockfile was seeded from Calcsss's: a fresh `npm install` without a lockfile fails in npm 10 (an arborist
  crash on the vitest/eslint peer sets). Keep `package-lock.json` and update packages one at a time.
- `@liteds/*` prereleases are pinned to exact versions (`0.0.0-next.2`, never `^0.0.0-next.2`: that range resolves
  to the deprecated `0.0.0-stage`).

## Site

- Built on Lite like Lite Icons: `@liteds/css` (Lite tokens, Tailwind CSS v4 utilities with no Tailwind defaults) and
  `@liteds/react` components, `@liteds/icons-react` for UI icons, Lite Fonts (`@liteds/fonts`), Light and Dark following the
  device until the visitor picks one (`liteds:theme`). Never add raw colors or Tailwind palette values.
- A static export: redirects go in `vercel.json`, never in `next.config.ts`. Pages have short addresses, never `/docs/...`; a new
  one needs an entry in `src/content/nav.ts` and, when it is not an MDX page of an existing folder, one in `src/app/(docs)/`.
- Content pages (docs, setup, legal) are MDX compiled at build time (`@next/mdx`, no runtime MDX), every page static
  (`generateStaticParams` + `dynamicParams = false`), one typed nav tree with a `ready` flag that drives the sidebar,
  search, pager, footer and sitemap (pages not ready are never linked). Client JS only for interactive islands.
- Every visible string lives in `src/content/`; components never hold strings.
- Logo names: search and display show the trademark name ("GitHub"); code uses `GithubLogo` (component) and
  `githubLogo` (data), with `type="icon" | "wordmark"`.
