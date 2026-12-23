# Lite Logos for React Native

Brand logos as React Native components, drawn with [react-native-svg](https://github.com/software-mansion/react-native-svg). 1,981 brands, 2,516 logos (icon and wordmark). Browse and search them at **[litelogos.vercel.app](https://litelogos.vercel.app)**.

```bash
npm install @liteds/logos-react-native
```

Install `react-native-svg` 15 or later too.

## Usage

```jsx
import { GithubLogo } from "@liteds/logos-react-native";

export const Header = () => <GithubLogo type="wordmark" size={24} />;
```

Names come from the brand page on the website: `/logos/github` → `GithubLogo`. Only the logos you import end up in your bundle.

## Props

| Prop    | Default          | Notes                                                                                   |
| ------- | ---------------- | --------------------------------------------------------------------------------------- |
| `type`  | `"icon"`         | `"icon"` or `"wordmark"`. Falls back to the type the brand has.                          |
| `size`  | `32`             | Height in points. The width follows the logo's proportions.          |
| `mono`  | `false`          | One color (`currentColor`). Only for logos with `mono: true` in `logos.json`.            |
| `title` | the brand name   | Accessible name. `""` makes the logo decorative (`aria-hidden`).                         |

The title becomes the accessibility label. Other `Svg` props pass through. Blur and blend effects in a few logos
depend on what your react-native-svg version supports.

## Trademarks

Every logo is a trademark of its owner. Lite Logos doesn't own the logos and grants no rights to them, and showing
a logo implies no affiliation or endorsement. Use a logo only to refer to its brand and follow the brand's
guidelines. See [LICENSE](./LICENSE) and the [Trademarks page](https://litelogos.vercel.app/trademarks).

The packages are free to use in personal and commercial projects. They may not be sold or published as a logo library of
your own.
