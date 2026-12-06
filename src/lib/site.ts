export const SITE = {
  name: "Lite Logos",
  url: "https://litelogos.vercel.app",
  author: "Rahman HP",
  authorFullName: "Rahman Haryanto",
  version: "0.0.0",
  /** Date of the latest push to `main` (YYYY-MM-DD, Asia/Jakarta). Set by `release`; see DEVELOPMENT.md. */
  releaseDate: "2026-12-06",
  tagline: "Brand logos, clean and consistent.",
  description:
    "A free library of brand logos as clean, consistent SVGs: apps, dev tools, tech and everyday brands. Every logo on the same grid, in every variant the brand has. Coming soon.",
  keywords: [
    "logos",
    "brand logos",
    "svg logos",
    "logo svg",
    "free logos",
    "tech logos",
    "company logos",
    "react logos",
    "logo library",
    "Lite Logos",
  ],
  /** Sister projects in the Lite family. `null` until a project has a public URL. */
  family: {
    liteIcons: "https://liteicons.vercel.app",
    liteUi: null as string | null,
  },
} as const;
