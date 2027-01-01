# Lite Logos — Figma plugin

Search the 1,981 brands of Lite Logos and insert their logos into Figma or FigJam: pick a type (All, Icon or
Wordmark) and a category, click a logo to select it (the detail bar shows its code name, such as `GithubLogo`, with Copy name), then
press **Insert**, double-click it or drag it onto the canvas. The height is in the footer (the width follows). Logos
arrive as editable vectors in the brand's own colors, named like `GitHub / Icon`, in the selected frame, next to the
selection, or in the middle of the view.

As on the site, all logos come in sections by category, everything from A to Z, with the icon of a brand right before its
wordmark. A category or a search is one list, and a search puts the best matches first.

The window (360 × 640) follows the design in the Lite Logos Figma file (page Plugin, `Plugin / Design`): Lite tokens,
Lite Sans, floating scroll bars, Light and Dark with the Figma theme. As on the site, one-color black or white logos are shown in the text
color, and wordmarks with black lettering show their white-lettering copy in Dark; what is inserted is always the
brand's file.

The plugin loads the list (`/data/logos.json`) and the logo files (`/svg/…`, `/svg-dark/…`) from the live website
(`https://litelogos.vercel.app`), so it always matches the site and stays small. It works once the full site is live
on `main`.

## Files

| File | What it is |
| --- | --- |
| `manifest.json` | Plugin settings (name, network access to litelogos.vercel.app). `id` is filled in at the first publish. |
| `code.js` | Runs inside Figma: places the SVG the panel sends, and handles drag-and-drop. |
| `src/ui.html` | The panel's source: search, type, category, grid, detail bar, height, Insert. Edit this one. |
| `src/parts.ts`, `src/select.ts` | The Lite dropdown (same as in the Lite plugins) and the floating scroll bars for the panel. |
| `assets/` | Community listing images: `icon.png` (128 × 128, the Lite mark), `cover.png` and `carousel/carousel-01…05.png` (1920 × 1080), the same as in `Plugin / Carousel` in the Lite Logos Figma file. |
| `ui.html` | The panel Figma loads, built from `src/ui.html` by `npm run plugin:build` (Lite tokens, Lite Sans, `src/select.ts`, `src/lib/scroll-bars.ts`, the logo and UI icons inlined, since the panel can't load them). Never edit it by hand; a unit test fails when it is out of date. |

## Try it in Figma (Desktop app)

1. Get this folder on your computer: on GitHub, **Code → Download ZIP** (or clone the repo) and unzip it.
2. In the Figma **Desktop app**, open any design file.
3. Menu **Plugins → Development → Import plugin from manifest…** and choose `figma-plugin/manifest.json`.
4. Run it from **Plugins → Development → Lite Logos**.

## Publish to Figma Community

The listing (name, tagline, description, tags, images, data security) is in the Lite Logos Figma file, page Plugin,
`Plugin / Listing` and `Plugin / Carousel`. In Figma Desktop: **Plugins → Development → Manage plugins in
development**, find **Lite Logos**, then **⋯ → Publish**, and fill in the form from `Plugin / Listing` (images from `assets/`). After the
first publish, put the plugin ID Figma gives into `manifest.json` (`id`) so every update goes to the same listing.

## Updating

Change `src/ui.html` (then `npm run plugin:build`) or `code.js`, test with **Import plugin from manifest**, then
**Publish → Publish new version**. New logos on the website show up in the plugin without republishing.
