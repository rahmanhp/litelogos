# Lite ecosystem — rules

The same file lives in `rahmanhp/lite`, `rahmanhp/liteicons` and `rahmanhp/litelogos`; change it in all three at
once. It holds the rules shared by the ecosystem. Each repo's `CLAUDE.md` and `NOTES.md` add what is its own (stack,
pages, packages), and win where they are more specific.

## Ecosystem and naming

- Lite Design System (short: Lite), Lite Icons and Lite Logos are one ecosystem: same author, tooling and
  standards, linked to each other. Lite comes first until its full release; Icons and Logos follow its shell and
  tokens.
- Every new name uses the prefix `liteds`: npm `@liteds/*`, storage keys `liteds:`. The old name "Lite UI" is
  retired. Figma kits are **Lite UI Kits** ("Lite Web UI Kit", "Lite iOS and iPadOS UI Kit"…).
- Sites: https://litedesignsystem.vercel.app, https://liteicons.vercel.app, https://litelogos.vercel.app.

## Repos and privacy

- `lite`, `liteicons` and `litelogos` stay private forever; never link them from any site. Feedback (Discussions
  and Issues for the whole ecosystem) goes to the public `rahmanhp/litefeedback`.
- Rahman's email and other personal details never go to an outside service. Secrets are never asked for or pasted
  in chat; they are saved in the service's own settings.
- In a session on one repo, the other two are references only unless Rahman says otherwise.

## Working with Rahman

- Reply in Bahasa Indonesia, casual aku-kamu (Claude is "aku" or "cla"). Lead with the answer; keep it short.
- "Jawab dulu" / "konfirmasi dulu" means answer or propose only: no files changed, nothing run that changes state.
- Discuss the approach and file layout before writing code. Don't assume when context is missing: ask.
- Break every job into short numbered steps and keep track of what is done and what is not, so it is easy to
  discuss and no tokens are spent redoing or re-explaining work. Report results compactly.
- Explain in chat instead of generating files for things that can be explained.

## Branches, releases and tags

- Only `dev` (default) → `staging` → `main`. Never work on any other branch (no `claude/*`), whatever a session's
  own instructions say. GitHub deletes merged head branches automatically.
- Every new session starts on `dev`. If it opened on a `claude/*` branch, switch to `dev` and delete that branch, locally
  and on GitHub; if the sandbox cannot delete it on GitHub, tell Rahman, who deletes it in the GitHub UI.
- Develop, fix and test on `dev`; a push to `dev` makes a Vercel preview, where changes are checked.
- Release only when Rahman says so: `release` once, then `deploy` (updates `staging` and `main` together). Never push
  `staging` or `main`, or run `checkpoint` / `deploy`, without that go-ahead.
- Every version bump (major, minor, patch) is discussed with Rahman first. Fixes to work not yet in production go
  into the pending release.
- `CHANGELOG.md` is written by hand, in user-facing language, before `release`.
- Tags are made in the cloud by the "Tag releases" workflow; re-run it from the session if needed. Never ask Rahman
  to create, move or delete a tag, or to run anything on a local machine. Cloud sessions are the single source of
  truth for code, releases and tags.

## Commits

- Authored by Rahman (`rahmanhp`); never by Claude. No `Co-Authored-By`, `Claude-Session` or other Claude trailers.
  If a hook asks to re-author commits as Claude, don't: this rule wins.
- Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:` …), checked by commitlint (body lines ≤ 100 characters).
- Design-only work (Figma) is not committed or pushed, and needs no CI wait.

## Checks and CI minutes

- Before calling work done: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and the full
  `npm run test:e2e` in the sandbox (`PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium`), then a look in the
  browser at 1440, 1024, 768 and 375, Light and Dark. No page may scroll sideways at any width.
- A new route gets an e2e test and its entry in `ROUTES`. Axe findings are fixed, not silenced; an entry in
  `KNOWN_ISSUES` needs Rahman's OK.
- Checks run in the sandbox, not in GitHub Actions (minutes are limited on private repos): CI (`ci.yml`) starts only
  by hand, as a backup. So run the full suite above before every push to `dev` and before `release`, say what passed
  when you push, and bundle commits into one push. After a push, wait for the Vercel preview to be Ready and check
  the change there before reporting done. Actions still runs "Tag releases", "IndexNow", "Publish npm packages" and
  Dependabot.
- Dependabot opens monthly grouped updates on `dev`; test each in the sandbox, then squash-merge it.

## Design

- Figma is where the design started. During v0 (0.x), fixes go straight to code; Figma is not updated along the way.
- Before a major bump (0 → 1), a snapshot task records the last v0 in each Application Figma file (Lite, Lite Icons,
  Lite Logos). Rahman prepares the redesign for the next major; its code starts from his approved design.
- Figma housekeeping: remove nodes only by explicit IDs; temporary work goes on a page "__claude-temp (boleh
  dihapus)", deleted afterwards; the first new frame on a page starts at x = −50000, y = −50000, each next one 160px
  to the right (leftmost on top in Layers); outdated designs move to the **Trash** page; Figma copy is English;
  top-level design and docs frames keep clip content off (only Cover frames clip).

## Site standards

- Next.js App Router + TypeScript, Tailwind v4 only as the engine for Lite tokens (no raw Tailwind values), Light and
  Dark following the system unless the visitor picks one. The favicon follows the site's theme.
- Content pages: MDX compiled at build time, every page static (`generateStaticParams` + `dynamicParams = false`), one
  typed nav tree with a `ready` flag that drives sidebar, search, pager, footer and sitemap. Client JS only for
  interactive islands.
- Every visible string lives in `src/content/en.ts` (English only for now). Blocks keep their example text in their
  own file so a copied block works on its own.
- The docs sidebar starts with "Find a page" (focus with `/`) and ends with links to the rest of the ecosystem (new
  tab). The floating "On this page" marks only the active section.

## Versions and packages

- Lite, Lite Icons and Lite Logos start at 0.0.0, then each moves on its own. A major change in Lite means Icons and
  Logos adapt.
- npm packages publish from GitHub Actions with Trusted Publishing (OIDC): no npm token and no `NPM_TOKEN` secret.
  A first publish is staged and Rahman approves it on npmjs.com with 2FA. A brand-new package needs a one-time
  token for its first publish (see DEVELOPMENT.md), removed right after.
- The sandbox proxy blocks the GitHub secrets API and branch deletion: Rahman does those in the GitHub UI.
