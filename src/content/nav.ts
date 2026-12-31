import type { PlatformId } from "@/lib/platforms";

/**
 * The site's one nav tree. `label` is the sidebar text, `title` the H1 (falls back to `label`) and `description` the
 * lead and meta description. `ready: true` marks a page whose MDX file exists (`docs/<slug>.mdx`, `setup/<slug>.mdx`,
 * `setup/web/<slug>.mdx` or `pages/<slug>.mdx`); only ready pages are linked, so the site never links to a missing page.
 * The header, sidebar, search, pager, footer and sitemap all read this tree.
 */
export type NavPage = {
  slug: string;
  label: string;
  title?: string;
  description: string;
  ready?: boolean;
  /** A page without a file in `docs/` (such as the logo browser or Download) that is listed in the sidebar. */
  href?: string;
  /** The page of the section itself, first in every section: the name in the sidebar, the header and the breadcrumb opens it. */
  lead?: boolean;
};

/** `slug` picks the icon of a group. Every group starts with its `lead` page. */
export type NavGroup = { slug: string; label: string; pages: NavPage[] };

/** The sections, in sidebar order. Every page is at `/<slug>`, without a `/docs` in front; `vercel.json` leads the old links there. The setup of the picked platform (SETUP) sits after Get Started. */
export const DOCS: NavGroup[] = [
  {
    slug: "logos",
    label: "Logos",
    pages: [{ slug: "logos", label: "Logos", description: "", ready: true, href: "/logos", lead: true }],
  },
  {
    slug: "start",
    label: "Get Started",
    pages: [
      {
        slug: "get-started",
        label: "Get Started",
        title: "Get started with Lite Logos",
        description: "Lite Logos has 2,516 logos from 1,981 brands, as icons and wordmarks. Use them as components, as plain SVG files, in an app or straight from Figma.",
        ready: true,
        lead: true,
      },
      { slug: "icon-and-wordmark", label: "Icon and wordmark", description: "Brands come as a square icon, a full wordmark or both. Pick the one that fits the space.", ready: true },
      { slug: "size-and-color", label: "Size & color", description: "Logos keep their brand colors and proportions. Set the height, and turn on mono for one color.", ready: true },
      { slug: "accessibility", label: "Accessibility", description: "Name the brand for screen readers, or hide a logo that only repeats the text next to it.", ready: true },
      { slug: "figma-plugin", label: "Figma plugin", description: "Search every logo inside Figma and place it on the canvas as a clean vector, in the brand’s own colors.", ready: true },
      { slug: "download", label: "Download", description: "", ready: true, href: "/download" },
    ],
  },
  {
    slug: "brands",
    label: "Brands",
    pages: [
      { slug: "brands", label: "Brands", description: "Find a brand by what it does, ask for one that is missing, and use every logo the way its owner allows.", ready: true, lead: true },
      { slug: "categories", label: "Categories", description: "Logos are grouped by what the brand does, so you find the right one faster.", ready: true },
      { slug: "request-a-logo", label: "Request a logo", description: "", ready: true, href: "/request-a-logo" },
      { slug: "trademarks", label: "Trademarks", description: "", ready: true, href: "/trademarks" },
    ],
  },
  {
    slug: "resources",
    label: "Resources",
    pages: [
      { slug: "resources", label: "Resources", description: "Everything around the logos: common questions, every release, the Figma file and the rest of the Lite ecosystem.", ready: true, lead: true },
      { slug: "faq", label: "FAQ", title: "Questions and answers", description: "Trademarks, credit, requests, Figma and the rest of the Lite ecosystem.", ready: true },
      { slug: "changelog", label: "Changelog", description: "", ready: true, href: "/changelog" },
    ],
  },
  {
    slug: "support",
    label: "Support",
    pages: [{ slug: "support", label: "Support", description: "Request a logo, report a bug, ask a question or help Lite grow.", ready: true, lead: true }],
  },
  {
    slug: "legal",
    label: "Legal",
    pages: [
      { slug: "legal", label: "Legal", description: "How you can use Lite Logos, the terms of the site and what happens with your data, in plain words.", ready: true, lead: true },
      { slug: "license", label: "License", description: "", ready: true, href: "/legal/license" },
      { slug: "terms", label: "Terms of use", description: "", ready: true, href: "/legal/terms" },
      { slug: "privacy", label: "Privacy & cookies", description: "", ready: true, href: "/legal/privacy" },
    ],
  },
];

/** The setup page of each platform: `/setup/<platform>`. The sidebar lists the one of the picked platform. */
export const SETUP: (NavPage & { slug: PlatformId })[] = [
  { slug: "web", label: "Setup", title: "Web setup", description: "Add Lite Logos to a website: a package for your framework, plain JavaScript, or SVG files without a package.", ready: true },
  { slug: "apple", label: "Setup", title: "iOS, iPadOS, and macOS setup", description: "A Swift package with a SwiftUI view for every brand.", ready: true },
  { slug: "android", label: "Setup", title: "Android setup", description: "A Jetpack Compose library with every brand, from Maven Central. It works with or without Material.", ready: true },
  { slug: "windows", label: "Setup", title: "Windows setup", description: "A WinUI 3 control for every brand, from NuGet.", ready: true },
  { slug: "react-native", label: "Setup", title: "React Native and Expo setup", description: "Native components for iOS and Android, drawn with react-native-svg.", ready: true },
];

/** The ways to use the logos on the web, each at `/setup/web/<slug>` and listed under Setup when the platform is Web. */
export const WEB_SETUP: NavPage[] = [
  { slug: "react", label: "React", title: "Using React", description: "Tree-shakable React components, one per brand, with size, type, mono and title props. TypeScript types included.", ready: true },
  { slug: "vue", label: "Vue", title: "Using Vue", description: "Vue 3 components for every brand, rendered as inline SVG.", ready: true },
  { slug: "svelte", label: "Svelte", title: "Using Svelte", description: "Svelte components for every brand, rendered as inline SVG.", ready: true },
  { slug: "astro", label: "Astro", title: "Using Astro", description: "Astro components that render plain SVG on the server, with no client JavaScript.", ready: true },
  { slug: "angular", label: "Angular", title: "Using Angular", description: "A standalone <lite-logo> component plus the logo data. Import only the logos you use.", ready: true },
  { slug: "javascript", label: "JavaScript", title: "Using JavaScript", description: "Plain JavaScript for any framework: logo data with helpers that turn it into markup or a DOM element.", ready: true },
  { slug: "svg", label: "SVG", title: "Using SVG", description: "Every logo is also a plain SVG file, 2,516 in all. Copy it, download it, or link to it on the CDN.", ready: true },
];

/** Site pages. Their address and section are in DOCS, where they are listed by `slug`. */
export const PAGES: NavPage[] = [
  { slug: "download", label: "Download", description: "Every logo in one ZIP with SVG and PNG files, the CDN, the Figma file, and a package for the web, iOS, Android, Windows and React Native.", ready: true },
  { slug: "request-a-logo", label: "Request a logo", description: "Missing a brand? Tell us which one. We add requested logos in each release, as long as the brand lets others use its logo.", ready: true },
  { slug: "trademarks", label: "Trademarks", description: "Every logo in Lite Logos belongs to its owner. You can use a logo to refer to its brand, as long as you follow that brand’s rules.", ready: true },
  { slug: "license", label: "License", description: "How you can use the Lite Logos site, its code and the logo files. Lite Logos is part of the Lite Design System.", ready: true },
  { slug: "terms", label: "Terms of use", description: "These terms cover the Lite Logos website. The logos stay with their owners; the Trademarks page explains how to use them.", ready: true },
  { slug: "privacy", label: "Privacy & cookies", description: "Lite Logos collects as little as possible: no account, no ads and no tracking cookies.", ready: true },
  { slug: "changelog", label: "Changelog", description: "What changed in Lite Logos, newest first. Versions follow Semantic Versioning.", ready: true },
];
