import { hrefOf } from "@/lib/nav";

/**
 * Inline code in the docs that links to where it is documented: each package to its page, and the logo data
 * (`githubLogo`) and its helpers to the JavaScript page. Component names stay plain, because every framework page
 * documents its own. Matched on the whole code text, so write the name alone (`@liteds/logos-react`) to get the link.
 * Pages that are not ready are never linked (`hrefOf`).
 */
const CODE_LINKS: Record<string, string> = {
  "@liteds/logos": "javascript",
  "@liteds/logos-react": "react",
  "@liteds/logos-vue": "vue",
  "@liteds/logos-react-native": "react-native",
  "@liteds/logos-svelte": "svelte",
  "@liteds/logos-astro": "astro",
  "@liteds/logos-angular": "angular",
  LiteDSLogos: "swift",
  "io.github.rahmanhp:liteds-logos": "android",
  "LiteDS.Logos": "windows",
  githubLogo: "javascript",
  toSvg: "javascript",
  createSvgElement: "javascript",
};

/** Where an inline code text links to, or `null`; a page never links to itself. */
export function codeHref(text: string, currentHref?: string) {
  const slug = CODE_LINKS[text];
  const href = slug === undefined ? null : hrefOf(slug);
  return href && href !== currentHref ? href : null;
}
