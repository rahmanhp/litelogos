# Lite Logos

Brand logos as clean SVGs for any JavaScript app. 1,981 brands, 2,516 logos (icon and wordmark). Browse and search them at **[litelogos.vercel.app](https://litelogos.vercel.app)**.

```bash
npm install @liteds/logos
```

## Usage

```js
import { githubLogo, toSvg, createSvgElement } from "@liteds/logos";

document.querySelector("#brand").innerHTML = toSvg(githubLogo, { type: "wordmark", size: 24 });
document.body.append(createSvgElement(githubLogo, { mono: true }));
```

Each brand is one export (`githubLogo`) holding every type it has: `{ name, slug, mono, icon?, wordmark? }`, where a
type is `{ width, height, body }`. Only the logos you import end up in your bundle.

`toSvg(logo, options)` and `createSvgElement(logo, options)` take `type` (`"icon"` by default or `"wordmark"`), `size`
(the height, default `32`), `mono`, `title` (the brand name by default; `""` makes the logo decorative) and
`className`.

## SVG files and CDN

Every logo is also a plain SVG file: `@liteds/logos/icon/github.svg` and `@liteds/logos/wordmark/github.svg`.

```html
<img src="https://cdn.jsdelivr.net/npm/@liteds/logos/icon/github.svg" alt="GitHub" height="32" />
```

`@liteds/logos/logos.json` lists every brand: name, slug, category, types, mono, website and its export name.

## Trademarks

Every logo is a trademark of its owner. Lite Logos doesn't own the logos and grants no rights to them, and showing
a logo implies no affiliation or endorsement. Use a logo only to refer to its brand and follow the brand's
guidelines. See [LICENSE](./LICENSE) and the [Trademarks page](https://litelogos.vercel.app/trademarks).

The packages are free to use in personal and commercial projects. They may not be sold or published as a logo library of
your own.
