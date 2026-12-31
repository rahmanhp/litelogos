import { DOCS, type NavPage, PAGES, SETUP, WEB_SETUP } from "@/content/nav";
import { isPlatform, type PlatformId } from "./platforms";

/** A section of the site. Its name always leads to its page. */
export type NavSection = { slug: string; label: string; href: string };

/** One ready page with its URL and where its MDX file lives. */
export type NavEntry = {
  kind: "docs" | "setup" | "page";
  /** MDX file under `src/content/`, without the extension (`docs/faq`, `setup/web/react`, `pages/license`). */
  file: string;
  href: string;
  page: NavPage;
  /** The section it is in. The setup page of a platform has none: it is on its own in the sidebar. */
  group: NavSection | null;
};

const docHrefOf = (page: NavPage) => page.href ?? `/${page.slug}`;

const sectionOf = ({ slug, label, pages }: (typeof DOCS)[number]): NavSection => ({ slug, label, href: docHrefOf(pages.find((page) => page.lead)!) });

/** Every ready docs page in sidebar order, links to other pages (Logos, Download, Changelog, License) included. */
export const DOC_ENTRIES: NavEntry[] = DOCS.flatMap((group) =>
  group.pages
    .filter((page) => page.ready)
    .map((page) => ({ kind: "docs" as const, file: `docs/${page.slug}`, href: docHrefOf(page), page, group: sectionOf(group) })),
);

/** The setup page of each platform. */
export const SETUP_ENTRIES: NavEntry[] = SETUP.filter((page) => page.ready).map((page) => ({
  kind: "setup" as const,
  file: `setup/${page.slug}`,
  href: `/setup/${page.slug}`,
  page,
  group: null,
}));

const WEB = SETUP_ENTRIES.find((entry) => entry.page.slug === "web")!;

/** The page of each framework, and of JavaScript and SVG, under the setup of the web. */
export const WEB_ENTRIES: NavEntry[] = WEB_SETUP.filter((page) => page.ready).map((page) => ({
  kind: "setup" as const,
  file: `setup/web/${page.slug}`,
  href: `/setup/web/${page.slug}`,
  page,
  group: { slug: "setup", label: WEB.page.title!, href: WEB.href },
}));

/** Every ready site page (Download, Request a logo, Trademarks, License, Terms, Privacy, Changelog), with its place in the sidebar. */
export const PAGE_ENTRIES: NavEntry[] = PAGES.filter((page) => page.ready).map((page) => {
  const { href, group } = DOC_ENTRIES.find((entry) => entry.page.slug === page.slug)!;
  return { kind: "page" as const, file: `pages/${page.slug}`, href, page, group };
});

/** Docs pages with their own MDX file (not the links to other pages such as the Changelog). */
export const OWN_DOCS = DOC_ENTRIES.filter((entry) => !entry.page.href);

export function getDocEntry(slug: string) {
  return OWN_DOCS.find((entry) => entry.page.slug === slug) ?? null;
}

export function getSetupEntry(platform: string) {
  return SETUP_ENTRIES.find((entry) => entry.page.slug === platform) ?? null;
}

export function getWebEntry(framework: string) {
  return WEB_ENTRIES.find((entry) => entry.page.slug === framework) ?? null;
}

export function getPageEntry(slug: string) {
  return PAGE_ENTRIES.find((entry) => entry.page.slug === slug) ?? null;
}

/** Previous and Next go through the sidebar from top to bottom. The logo browser is not a page to read, so it is left out. */
export type PagerItem = { label: string; href: string };
const toItem = (entry: NavEntry): PagerItem => ({ label: entry.page.label, href: entry.href });
const READ = DOC_ENTRIES.filter((entry) => entry.group?.slug !== "logos");
const SETUP_AT = READ.findLastIndex((entry) => entry.group?.slug === "start") + 1;
/** The pages of the picked platform sit right after Get Started; on the web that is Setup and its frameworks. */
const pagerWith = (setup: NavEntry[]) => [...READ.slice(0, SETUP_AT), ...setup, ...READ.slice(SETUP_AT)].map(toItem);
const WEB_PAGER = pagerWith([WEB, ...WEB_ENTRIES]);
/** Every other page: `PlatformLink` turns the web setup page into the one of the picked platform. */
const PAGER = pagerWith([WEB]);

export function getPager(href: string): { prev: PagerItem | null; next: PagerItem | null } {
  const web = href === WEB.href || href.startsWith(`${WEB.href}/`);
  const list = web ? WEB_PAGER : PAGER;
  const own = !web && href.startsWith("/setup/") ? WEB.href : href;
  const index = list.findIndex((item) => item.href === own);
  return { prev: list[index - 1] ?? null, next: (index >= 0 && list[index + 1]) || null };
}

/** The URL of a page, a framework or a platform's setup page if it is ready, otherwise `null` (so nothing links to a missing page). */
export function hrefOf(slug: string | PlatformId) {
  return (isPlatform(slug) ? SETUP_ENTRIES : [...DOC_ENTRIES, ...WEB_ENTRIES]).find((entry) => entry.page.slug === slug)?.href ?? null;
}

/** The sidebar: its sections with their pages. The page of the section itself (`href`) is on its name, not in the list. */
export type SidebarItem = { label: string; href: string };
export type SidebarGroup = NavSection & { items: SidebarItem[] };

export const SIDEBAR: SidebarGroup[] = DOCS.map((group) => ({
  ...sectionOf(group),
  items: group.pages.filter((page) => page.ready && !page.lead).map((page) => ({ label: page.label, href: docHrefOf(page) })),
}));

/** What is under Setup when the platform is Web. */
export const WEB_ITEMS: SidebarItem[] = WEB_ENTRIES.map(toItem);

/** The sections in the header, on every page. Support and Legal are only in the sidebar and the footer. */
export const HEADER_SECTIONS = SIDEBAR.filter(({ slug }) => slug !== "support" && slug !== "legal");

/** Whether a page is the page of the section or one of the pages in it. The page of a logo is in Logos. */
export const inSection = (section: SidebarGroup, href: string) =>
  section.href === href || section.items.some((item) => item.href === href) || (section.slug === "logos" && href.startsWith(`${section.href}/`));
