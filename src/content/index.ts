import type { MDXContent } from "mdx/types";

/**
 * The MDX file of every ready page in `nav.ts`, loaded only when its page is built. Explicit imports keep each page
 * its own chunk; a unit test checks that this list, `ready` in nav.ts and the files on disk always agree.
 */
export const CONTENT: Record<string, () => Promise<{ default: MDXContent }>> = {
  "docs/get-started": () => import("./docs/get-started.mdx"),
  "docs/icon-and-wordmark": () => import("./docs/icon-and-wordmark.mdx"),
  "docs/size-and-color": () => import("./docs/size-and-color.mdx"),
  "docs/accessibility": () => import("./docs/accessibility.mdx"),
  "docs/figma-plugin": () => import("./docs/figma-plugin.mdx"),
  "docs/brands": () => import("./docs/brands.mdx"),
  "docs/categories": () => import("./docs/categories.mdx"),
  "docs/resources": () => import("./docs/resources.mdx"),
  "docs/faq": () => import("./docs/faq.mdx"),
  "pages/request-a-logo": () => import("./pages/request-a-logo.mdx"),
  "pages/trademarks": () => import("./pages/trademarks.mdx"),
  "docs/support": () => import("./docs/support.mdx"),
  "docs/legal": () => import("./docs/legal.mdx"),
  "setup/web": () => import("./setup/web.mdx"),
  "setup/web/react": () => import("./setup/web/react.mdx"),
  "setup/web/vue": () => import("./setup/web/vue.mdx"),
  "setup/web/svelte": () => import("./setup/web/svelte.mdx"),
  "setup/web/astro": () => import("./setup/web/astro.mdx"),
  "setup/web/angular": () => import("./setup/web/angular.mdx"),
  "setup/web/javascript": () => import("./setup/web/javascript.mdx"),
  "setup/web/svg": () => import("./setup/web/svg.mdx"),
  "setup/apple": () => import("./setup/apple.mdx"),
  "setup/android": () => import("./setup/android.mdx"),
  "setup/windows": () => import("./setup/windows.mdx"),
  "setup/react-native": () => import("./setup/react-native.mdx"),
  "pages/license": () => import("./pages/license.mdx"),
  "pages/terms": () => import("./pages/terms.mdx"),
  "pages/privacy": () => import("./pages/privacy.mdx"),
  "pages/changelog": () => import("./pages/changelog.mdx"),
};
