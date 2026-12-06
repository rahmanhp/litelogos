# Lite Logos — Claude Code guide

@NOTES.md

The notes above are the shared project instructions (language, tone, workflow, review priorities, release
commands). In **Claude Code**, edit files in the repo directly; the "Code Delivery Format" section (Before/After
blocks, never full files) applies to chat sessions on claude.ai only. Everything else applies here too — reply in
Bahasa Indonesia (aku-kamu), and confirm the approach with Rahman before changing code.

Product requirements: [PRD.md](PRD.md) — the main reference for every decision. Developer guide (setup, scripts,
release, deploy, troubleshooting): [DEVELOPMENT.md](DEVELOPMENT.md). Tests and manual QA: [TESTING.md](TESTING.md).
Release checklist, SEO notes and archived notes: [docs/](docs).

## Working rules

- Cloud sessions are the single source of truth: development, releases, deploys and tags happen only here. Never
  hand Rahman commands to run on a local machine, and work around anything the sandbox can't do.
- Branches are `dev` (default) → `staging` → `main`, nothing else. Never create or push any other branch (no
  `claude/*` session branches, no feature branches); if a session starts on one, switch to `dev` and delete it.
- Develop, fix and test only on `dev`. A push to `dev` only creates a Vercel preview
  (https://litelogos-dev.vercel.app) — that preview is where changes get checked.
- Release only after Rahman confirms `dev` is bug-free and explicitly says to release; then `release` once and
  `deploy` (updates `staging` and `main` together). Never push to `staging` or `main` on your own, and never run
  `npm run checkpoint` / `npm run deploy` before that go-ahead.
- Git tags are always handled in the cloud: the "Tag releases" workflow tags each release after `deploy`; if it
  fails or a tag is missing, re-run it from the session
  (`gh api -X POST repos/rahmanhp/litelogos/actions/workflows/tag.yml/dispatches -f ref=main`). Never ask Rahman to
  create, move or delete a tag.
- Fixes to a feature that has not reached production go into the pending release, not a separate patch version.
- **0.0.0 exception:** the coming-soon release stays at 0.0.0 until Rahman says otherwise; changes before then
  update 0.0.0 instead of bumping the version.
- `CHANGELOG.md` is written by hand (user-facing language, same style as earlier entries) before running `release`;
  `.versionrc.js` skips the generated changelog.
- Before calling work done: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`,
  then check the change in the browser at desktop (1440), tablet (768) and mobile (375). 0.0.0 is dark only; from
  the full release on, check light and dark too. In this cloud sandbox, run e2e with
  `PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium`.
- After a push, wait for CI to be green before reporting the work as done.
- A new flow or route gets an e2e test in `tests/e2e/`. Accessibility issues found by axe are fixed, not silenced,
  unless Rahman says otherwise.
- Lite Logos follows the Calcsss reference setup (tooling, CI, docs structure) and Lite Icons' patterns (Tailwind,
  tokens, browser, per-item SEO pages, `/stats`); keep them consistent.
- Figma: the design runs in parallel with development and is discussed separately; Rahman shares the file link.
  Remove nodes only by explicit IDs, never by position or area. Temporary work goes on a page named
  "__claude-temp (boleh dihapus)", deleted afterwards.

## Commit authorship

- Every commit is authored by Rahman (`rahmanhp`). A SessionStart hook in `.claude/settings.json` sets the repo's
  `user.name` / `user.email` at the start of each session; never commit as Claude.
- Do not add `Co-Authored-By`, `Claude-Session` or any other Claude attribution trailer to commit messages or PR
  descriptions.
- Commit messages follow Conventional Commits (`fix:`, `feat:`, `chore:` …), checked by commitlint.

## Release tooling gotchas

- `scripts/prebump.js` decides the version and its output always replaces `--release-as` in commit-and-tag-version.
  Commits since the last tag set the bump (`fix` → patch, `feat` → minor, `!` / `BREAKING CHANGE:` → major). To
  force a version, use `node deploy.js release "msg" <x.y.z|major|minor|patch>` (passed as `RELEASE_AS`). While
  Lite Logos is in 0.0.x, always pass the target version.
- `release` bumps `package.json`, the lockfile and `src/lib/site.ts` (`version`, and `releaseDate` set to today in
  Asia/Jakarta by `scripts/version-file.js`). `releaseDate` must equal the day of the push to `main`; it also dates
  every sitemap URL.
- `npm run deploy` merges `staging` into `main` with a merge commit; `main` content should always equal `dev` right
  after a deploy.
- TypeScript is pinned to `~6.0` because typescript-eslint (via eslint-config-next) does not support TypeScript 7
  yet; upgrading TypeScript breaks `npm run lint`.
- The lockfile was seeded from Calcsss's: a fresh `npm install` without a lockfile fails in npm 10 (an arborist
  crash on the vitest/eslint peer sets). Keep `package-lock.json` and update packages one at a time.

## 0.0.0 — coming soon

- One page at `/` (`src/app/page.tsx`): name, tagline, description, "Notify me", what's coming, Lite family links,
  footer with the trademark note. No logo yet (Rahman's call), no sample-logo strip yet (the logo set is decided
  later), no theme toggle: `<html data-theme="dark">` is fixed in `layout.tsx`. The light tokens stay in
  `globals.css` for the full release.
- Tokens use Lite Icons' names (`--bg`, `--surface`, `--muted`, `--line`, `--fg`, `--fg-muted`, …), which Lite UI will
  keep; switching to Lite UI later is a swap of `globals.css`, not a redesign. Font: Inter. UI icons:
  `lite-icons-react`.
- "Notify me" (`src/components/notify-form.tsx` → `src/app/api/notify/route.ts` → `src/lib/notify-server.ts`):
  emails in the Upstash hash `ll:<env>:notify` (email → first sign-up time), same-origin only, honeypot field
  `company`, 5 sign-ups per hashed IP per 10 minutes, double-submit guard. Without Upstash env vars the API answers
  503 and the form says sign-ups are paused. Emails are never shown on the site.
- `/stats` and analytics beyond Vercel Web Analytics are not built yet: they're discussed separately first.
- `src/app/icon.svg` is a temporary favicon (two "L" strokes) until the logo exists.
