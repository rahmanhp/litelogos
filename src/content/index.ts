import type { MDXContent } from "mdx/types";

/**
 * The MDX file of every ready page in `nav.ts`, loaded only when its page is built. Explicit imports keep each page
 * its own chunk; a unit test checks that this list, `ready` in nav.ts and the files on disk always agree.
 */
export const CONTENT: Record<string, () => Promise<{ default: MDXContent }>> = {
  "docs/overview": () => import("./docs/overview.mdx"),
  "docs/icon-and-wordmark": () => import("./docs/icon-and-wordmark.mdx"),
  "docs/size-and-color": () => import("./docs/size-and-color.mdx"),
  "docs/svg": () => import("./docs/svg.mdx"),
  "docs/figma-plugin": () => import("./docs/figma-plugin.mdx"),
  "docs/javascript": () => import("./docs/javascript.mdx"),
  "docs/react": () => import("./docs/react.mdx"),
  "docs/vue": () => import("./docs/vue.mdx"),
  "docs/react-native": () => import("./docs/react-native.mdx"),
  "docs/svelte": () => import("./docs/svelte.mdx"),
  "docs/astro": () => import("./docs/astro.mdx"),
  "docs/angular": () => import("./docs/angular.mdx"),
  "docs/swift": () => import("./docs/swift.mdx"),
  "docs/android": () => import("./docs/android.mdx"),
  "docs/windows": () => import("./docs/windows.mdx"),
  "docs/categories": () => import("./docs/categories.mdx"),
  "docs/accessibility": () => import("./docs/accessibility.mdx"),
  "docs/faq": () => import("./docs/faq.mdx"),
  "pages/request-a-logo": () => import("./pages/request-a-logo.mdx"),
  "pages/trademarks": () => import("./pages/trademarks.mdx"),
  "pages/license": () => import("./pages/license.mdx"),
  "pages/terms": () => import("./pages/terms.mdx"),
  "pages/privacy": () => import("./pages/privacy.mdx"),
  "pages/changelog": () => import("./pages/changelog.mdx"),
};
