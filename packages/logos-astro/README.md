# Lite Logos for Astro

Brand logos as Astro components, rendered to plain SVG with no client JavaScript. 1,981 brands, 2,516 logos (icon and wordmark). Browse and search them at **[litelogos.vercel.app](https://litelogos.vercel.app)**.

```bash
npm install @liteds/logos-astro
```

## Usage

```astro
---
import { GithubLogo } from "@liteds/logos-astro";
---

<GithubLogo type="wordmark" size={24} />
```

Names come from the brand page on the website: `/logos/github` → `GithubLogo`. Only the logos you import end up in your bundle.

## Props

| Prop    | Default          | Notes                                                                                   |
| ------- | ---------------- | --------------------------------------------------------------------------------------- |
| `type`  | `"icon"`         | `"icon"` or `"wordmark"`. Falls back to the type the brand has.                          |
| `size`  | `32`             | Height (number or CSS length). A number also sets the width from the logo's proportions. |
| `mono`  | `false`          | One color (`currentColor`). Only for logos with `mono: true` in `logos.json`.            |
| `title` | the brand name   | Accessible name. `""` makes the logo decorative (`aria-hidden`).                         |

Other attributes (`class`, `style`, `aria-*`) pass through to the `<svg>`.

## Trademarks

Every logo is a trademark of its owner. Lite Logos doesn't own the logos and grants no rights to them, and showing
a logo implies no affiliation or endorsement. Use a logo only to refer to its brand and follow the brand's
guidelines. See [LICENSE](./LICENSE) and the [Trademarks page](https://litelogos.vercel.app/trademarks).

The packages are free to use in personal and commercial projects. They may not be sold or published as a logo library of
your own.
