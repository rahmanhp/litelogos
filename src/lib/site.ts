/** Site-wide facts. New names use the `liteds` prefix (npm `@liteds/*`, storage keys `liteds:`). */
export const SITE = {
  name: "Lite Logos",
  url: "https://litelogos.vercel.app",
  author: "Rahman Haryanto",
  /** BCP 47 language of the site: English only for now. */
  locale: "en-US",
  lang: "en",
  version: "0.0.0",
  /** Date of the latest push to `main` (YYYY-MM-DD, Asia/Jakarta). Updated on every release; see DEVELOPMENT.md. */
  releaseDate: "2026-12-18",
  /** "Support" link (PayPal.me, so no email address is published). */
  supportUrl: "https://paypal.me/rahmanhape",
  /** Where "Give feedback", logo requests and removal requests go: the public feedback repo (the code repo is private). */
  feedback: "https://github.com/rahmanhp/litefeedback/issues/new",
  /** The Lite Logos plugin on Figma Community; `null` until it is published. */
  figmaPluginUrl: null as string | null,
  /** Every logo as Figma components (Type variant), on Figma Community; `null` until it is published. */
  figmaFileUrl: null as string | null,
  /** The other members of the Lite ecosystem. */
  ecosystem: {
    lite: "https://litedesignsystem.vercel.app",
    liteIcons: "https://liteicons.vercel.app",
  },
  npm: (name: string) => `https://www.npmjs.com/package/${name}`,
  cdn: "https://cdn.jsdelivr.net/npm/@liteds/logos",
} as const;

/** Absolute URL for a path on the site ("/" stays the bare origin, like the canonical). */
export function absoluteUrl(path = "/") {
  return path === "/" ? SITE.url : `${SITE.url}${path}`;
}

/** Where "Figma plugin" links go: the plugin once it is live, otherwise its card on the Packages page. */
export const FIGMA_PLUGIN_HREF = SITE.figmaPluginUrl ?? "/packages#figma-plugin";
/** Where "Figma Community" links go: the file once it is live, otherwise its card on the Packages page. */
export const FIGMA_FILE_HREF = SITE.figmaFileUrl ?? "/packages#figma-library";
