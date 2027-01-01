/** Site-wide facts. New names use the `liteds` prefix (npm `@liteds/*`, storage keys `liteds:`). */
export const SITE = {
  name: "Lite Logos",
  url: "https://litelogos.vercel.app",
  author: "Rahman Haryanto",
  /** BCP 47 language of the site: English only for now. */
  locale: "en-US",
  lang: "en",
  version: "0.0.3",
  /** Date of the latest push to `main` (YYYY-MM-DD, Asia/Jakarta). Updated on every release; see DEVELOPMENT.md. */
  releaseDate: "2027-01-01",
  /** "Support" link (PayPal.me, so no email address is published). */
  supportUrl: "https://paypal.me/rahmanhape",
  /**
   * Feedback goes to the Issues and Discussions of this product's own GitHub repo. `issues` opens the
   * form picker (bug, suggestion, requests); `discussions` is for questions, ideas and brand owners' requests;
   * `logoRequest` is the Request a logo form (prefilled by `/request-a-logo`).
   */
  feedback: {
    issues: "https://github.com/rahmanhp/litelogos/issues/new/choose",
    discussions: "https://github.com/rahmanhp/litelogos/discussions",
    bug: "https://github.com/rahmanhp/litelogos/issues/new?template=bug.yml",
    questions: "https://github.com/rahmanhp/litelogos/discussions/categories/q-a",
    ideas: "https://github.com/rahmanhp/litelogos/discussions/categories/ideas",
    logoRequest: "https://github.com/rahmanhp/litelogos/issues/new?template=logo-request.yml",
  },
  /** The Lite Logos plugin on Figma Community; `null` until its first publish gives it an address. */
  figmaPluginUrl: null as string | null,
  repo: "https://github.com/rahmanhp/litelogos",
  /** Every logo as Figma components (Type variant), on Figma Community. */
  figmaFileUrl: "https://www.figma.com/community/file/1715973647923027196",
  /** The other members of the Lite ecosystem. */
  ecosystem: {
    lite: "https://litedesignsystem.vercel.app",
    liteFonts: "https://litefonts.vercel.app",
    liteIcons: "https://liteicons.vercel.app",
  },
  npm: (name: string) => `https://www.npmjs.com/package/${name}`,
  /** The native packages: Swift Package Manager reads the repo itself, Android is on Maven Central, Windows on NuGet. */
  swiftPackageUrl: "https://github.com/rahmanhp/litelogos",
  mavenUrl: "https://central.sonatype.com/artifact/io.github.rahmanhp/liteds-logos",
  mavenId: "io.github.rahmanhp:liteds-logos",
  nugetUrl: "https://www.nuget.org/packages/LiteDS.Logos",
  cdn: "https://cdn.jsdelivr.net/npm/@liteds/logos",
} as const;

/** Absolute URL for a path on the site ("/" stays the bare origin, like the canonical). */
export function absoluteUrl(path = "/") {
  return path === "/" ? SITE.url : `${SITE.url}${path}`;
}

/** Where "Figma plugin" links go: the plugin once it is live, otherwise its docs page. */
export const FIGMA_PLUGIN_HREF = SITE.figmaPluginUrl ?? "/figma-plugin";
