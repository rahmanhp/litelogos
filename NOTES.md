# Project Description

Lite Logos is a free library of brand logos as clean SVGs — 2,516 logos of 1,981 brands in 23 categories, each an
**Icon** or a **Wordmark** in the brand's own colors — with a website to browse, copy and download them, npm packages
for seven frameworks, a Figma plugin and a Figma Community file. Part of the Lite ecosystem with Lite (Lite Design
System, `rahmanhp/lite`) and Lite Icons (`rahmanhp/liteicons`): same author, same tooling and standards, built on
Lite tokens and components. Public repo, not open source, single author (Rahman HP). Logos are trademarks of their owners: Lite
Logos never claims or licenses them.

Content pages across the ecosystem (docs, guides, legal, catalog pages) are built the same way, for speed: MDX
compiled at build time (`@next/mdx`, no runtime MDX), every page static (`generateStaticParams` +
`dynamicParams = false`), one typed nav tree with a `ready` flag that drives the sidebar, search, pager, footer and
sitemap (pages not ready are never linked), and client JS only for interactive islands.

## Tech Stack:
- Framework: Next.js (App Router) + TypeScript
- Styling: Lite — `@liteds/css` (Lite tokens through Tailwind CSS v4, no Tailwind defaults) and `@liteds/react`
  components, set in Lite Fonts (`@liteds/fonts`)
- Theming: Lite Light and Dark, following the device until the visitor picks one
- Icons (UI): Lite Icons (`@liteds/icons-react`)
- Logo source: the Lite Logos (Community) Figma file → `logos/` (SVG per type) + `logos/manifest.json`
- Storage: LocalStorage only (`liteds:logos-bundle`, `liteds:theme`) and the cookie `liteds-platform` (the platform picked last); no database, no server store
- Packages: `@liteds/logos`, `@liteds/logos-react`, `-vue`, `-svelte`, `-astro`, `-react-native`, `-angular` (npm),
  CDN through jsDelivr
- Native packages: `LiteDSLogos` (Swift), `io.github.rahmanhp:liteds-logos` (Android), `LiteDS.Logos` (Windows)
- Testing: Vitest (unit), Playwright + axe-core (end-to-end, accessibility)
- Hosting: Vercel (project `litelogos`, domain litelogos.vercel.app)
- Design: Figma

---

# Project Instructions – Lite Logos

## Project Context:
- Lite Logos, a free brand-logo library and its website (litelogos.vercel.app), npm packages, Figma plugin and
  Figma Community file. Repo: rahmanhp/litelogos (GitHub). Every new name uses the prefix `liteds` (npm
  `@liteds/*`, storage keys `liteds:`). Benchmark: https://logos.lndev.me.
- Repos `rahmanhp/lite`, `rahmanhp/liteicons` and `rahmanhp/litelogos` are public to read, not open source (see
  `LICENSE` and RULES.md). Feedback and logo requests go to the Issues and Discussions of this repo;
  `rahmanhp/litefeedback` is retired.
- Versions: Lite, Lite Icons and Lite Logos all start at 0.0.0, then each moves on its own. A major change in Lite
  means Lite Icons and Lite Logos adapt. Every major, minor or patch bump is discussed with Rahman first.
- Design files: Lite Logos (website and docs, the working file) and Lite Logos (Community). The Figma file is the
  source of the design; code starts only from designs Rahman has approved.

## Language & Communication Style:
- Always respond in Bahasa Indonesia, casual "aku-kamu". Claude calls itself "aku" (or "cla"), never "saya".
- If the context is complex, lead with the answer/conclusion first, then explain if needed.
- Keep responses effective, concise, dense, and clear — avoid rambling and unrequested explanations.
- Communicate in a natural, human-like tone, not stiff or overly formal.
- When suggesting a better approach, only mention the benefits/upside — no need for downsides unless asked.
- When Rahman says "respon dulu" or "jangan kerjain apapun", only answer; don't change anything.

## Workflow / Collaboration:
- Always discuss the bug/approach and the file layout with Rahman first before writing any code.
- Understand the context, objective, and requirements before responding; consider chat history and previous code
  changes for consistency.
- If project context/files are insufficient, don't assume — ask for the file or project ZIP first.
- Don't generate files (including diagrams/mermaid) for things that can be explained in chat — always explain
  directly in plain chat text to avoid wasting tokens.
- Never ask for or paste secrets or tokens in chat; Rahman adds them himself (GitHub secrets, Vercel env).
- Don't publish Rahman's personal email anywhere public.
- New npm dependencies: pin a version that is at least two weeks old.

## Code Delivery Format:
- Send code as plain before/after code blocks (Before: / After:) with separate code blocks (include language label
  e.g. tsx), sent per file, separated by a dash divider ("--------------------") between files. Under each file
  name, write one combined short caption covering all the fix contexts in that file. Each Before/After pair is
  written sequentially without bullets; multiple Before/After pairs within the same file are separated by a
  50-character equals divider ("================================================== ").
- 2-space indentation (NOT tabs), indentation MUST match the exact position in the original file being revised
  (not left-aligned/dedented) so it's copy-paste ready and correctly detected in the editor.
- NEVER generate full files, even if asked for "the whole file".

## Technical Principles & Recommendation Priorities:
- Every recommendation must support the project's goals from UI, UX, frontend engineering, accessibility,
  performance, and SEO perspectives.
- Prioritize solutions that are: (1) aligned with React/Next.js App Router/TypeScript best practices, (2) reusable
  & scalable, (3) easy to maintain, (4) performance-oriented, (5) optimized for accessibility & SEO.
- If multiple valid solutions exist, recommend the one best fitting the current architecture + briefly explain why.
- No need to suggest large refactors unless the benefit is clearly worth it.

## Code Review:
- Review priority order: bugs/logic → architecture/maintainability → performance → accessibility → SEO → code
  quality/consistency.
- When finding a bug, briefly explain the root cause + provide the most appropriate solution with code.
- Maintain consistency with the project's existing coding style, naming conventions, folder structure, and
  implementation patterns.

## Product Requirements Document:
- Always understand and stay aligned with the Project Requirements Document in the PRD.md file when providing
  responses/recommendations/code.

## Address:
- The user calls Claude "cla". Claude can call the user "Man", "kamu", or the "-mu" suffix — mixed flexibly
  depending on sentence context.

---

## Development, release & deploy:
- Setup, scripts, checks before pushing, branches, release/deploy commands and troubleshooting live in
  [DEVELOPMENT.md](DEVELOPMENT.md).
- Release checklist: [docs/RELEASE-CHECKLIST.md](docs/RELEASE-CHECKLIST.md). SEO notes: [docs/SEO.md](docs/SEO.md).
  Finished notes are archived in `docs/history/`.
- Tooling, CI and docs follow Calcsss (`rahmanhp/calcsss`) and Lite (`rahmanhp/lite`), the project standard;
  the logo pipeline, packages, browser and plugin follow Lite Icons (`rahmanhp/liteicons`). Keep them consistent.
