/**
 * The site's one nav tree, in the order of the Figma Application page. `label` is the sidebar text, `title` the H1
 * (falls back to `label`) and `description` the lead and meta description. `ready: true` marks a page whose MDX file
 * exists (`docs/<slug>.mdx` or `pages/<slug>.mdx`); only ready pages are linked, so the site never links to a missing
 * page. The sidebar, search, pager, footer and sitemap all read this tree.
 */
export type NavPage = {
  slug: string;
  label: string;
  title?: string;
  description: string;
  ready?: boolean;
  /** A page that lives outside the docs (such as the Changelog) but is listed in the docs sidebar. */
  href?: string;
};

export type NavGroup = { label: string; pages: NavPage[] };

/** Docs: `/docs` (Overview) and `/docs/<slug>`, with the sidebar. */
export const DOCS: NavGroup[] = [
  {
    label: "Getting started",
    pages: [
      {
        slug: "",
        label: "Overview",
        title: "Getting started",
        description:
          "Lite Logos has 2,516 logos from 1,981 brands in 23 categories, as icons and wordmarks. Use them as React components, as plain SVG files, or straight from Figma.",
        ready: true,
      },
      {
        slug: "icon-and-wordmark",
        label: "Icon and wordmark",
        description: "Most brands come as a square icon and a full wordmark. Pick the one that fits the space.",
        ready: true,
      },
      {
        slug: "size-and-color",
        label: "Size & color",
        description: "Logos keep their brand colors and proportions. Set the height, and turn on mono for one color.",
        ready: true,
      },
      { slug: "svg", label: "SVG", title: "Using SVG", description: "Every logo is also a plain SVG file. Copy it, download it, or link to it on the CDN.", ready: true },
      {
        slug: "figma-plugin",
        label: "Figma plugin",
        description: "Search every logo inside Figma and place it on the canvas as a clean vector, in color or mono.",
        ready: true,
      },
    ],
  },
  {
    label: "Packages",
    pages: [
      {
        slug: "javascript",
        label: "JavaScript",
        title: "Using JavaScript",
        description: "Plain JavaScript for any framework: logo data with helpers that turn it into markup or a DOM element.",
        ready: true,
      },
      {
        slug: "react",
        label: "React",
        title: "Using React",
        description: "Tree-shakable React components, one per brand, with size, type, mono and title props. TypeScript types included.",
        ready: true,
      },
      { slug: "vue", label: "Vue", title: "Using Vue", description: "Vue 3 components for every brand, rendered as inline SVG.", ready: true },
      {
        slug: "react-native",
        label: "React Native",
        title: "Using React Native",
        description: "Native components for iOS and Android, drawn with react-native-svg.",
        ready: true,
      },
      { slug: "svelte", label: "Svelte", title: "Using Svelte", description: "Svelte components for every brand, rendered as inline SVG.", ready: true },
      {
        slug: "astro",
        label: "Astro",
        title: "Using Astro",
        description: "Astro components that render plain SVG on the server, with no client JavaScript.",
        ready: true,
      },
      {
        slug: "angular",
        label: "Angular",
        title: "Using Angular",
        description: "A standalone <lite-logo> component plus the logo data. Import only the logos you use.",
        ready: true,
      },
      {
        slug: "swift",
        label: "Swift",
        title: "Using Swift",
        description: "A Swift package for iOS, iPadOS and macOS, with a SwiftUI view for every brand.",
        ready: true,
      },
      {
        slug: "android",
        label: "Android",
        title: "Using Android",
        description: "A Jetpack Compose library with every brand, from Maven Central. It works with or without Material.",
        ready: true,
      },
      {
        slug: "windows",
        label: "Windows",
        title: "Using Windows",
        description: "A WinUI 3 control for every brand, from NuGet.",
        ready: true,
      },
    ],
  },
  {
    label: "Brands",
    pages: [
      { slug: "categories", label: "Categories", description: "Logos are grouped by what the brand does, so you find the right one faster.", ready: true },
      { slug: "request-a-logo", label: "Request a logo", description: "", ready: true, href: "/request-a-logo" },
      { slug: "trademarks", label: "Trademarks", description: "", ready: true, href: "/trademarks" },
    ],
  },
  {
    label: "More",
    pages: [
      { slug: "accessibility", label: "Accessibility", description: "Name the brand for screen readers, or hide a logo that only repeats the text next to it.", ready: true },
      { slug: "faq", label: "FAQ", title: "Questions and answers", description: "Trademarks, credit, requests, Figma and the rest of the Lite ecosystem.", ready: true },
      { slug: "changelog", label: "Changelog", description: "", ready: true, href: "/changelog" },
    ],
  },
];

/** Site pages: `/<slug>`, without the sidebar. Their pager follows this order. */
export const PAGES: NavPage[] = [
  {
    slug: "packages",
    label: "Packages & tools",
    description:
      "Use Lite Logos the way your project works: React components, plain SVG files, a Figma plugin and library, or one ZIP with everything.",
    ready: true,
  },
  {
    slug: "request-a-logo",
    label: "Request a logo",
    description:
      "Missing a brand? Tell us which one. We add requested logos in each release, as long as the brand lets others use its logo.",
    ready: true,
  },
  {
    slug: "trademarks",
    label: "Trademarks",
    description:
      "Every logo in Lite Logos belongs to its owner. You can use a logo to refer to its brand, as long as you follow that brand’s rules.",
    ready: true,
  },
  {
    slug: "license",
    label: "License",
    description: "How you can use the Lite Logos site, its code and the logo files. Lite Logos is part of the Lite Design System.",
    ready: true,
  },
  {
    slug: "terms",
    label: "Terms of use",
    description: "These terms cover the Lite Logos website. The logos stay with their owners; the Trademarks page explains how to use them.",
    ready: true,
  },
  {
    slug: "privacy",
    label: "Privacy & cookies",
    description: "Lite Logos collects as little as possible: no account, no ads and no tracking cookies.",
    ready: true,
  },
  {
    slug: "changelog",
    label: "Changelog",
    description: "What changed in Lite Logos, newest first. Versions follow Semantic Versioning.",
    ready: true,
  },
];
