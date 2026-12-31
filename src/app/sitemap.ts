import type { MetadataRoute } from "next";
import { BRANDS } from "@/lib/logos";
import { OWN_DOCS, PAGE_ENTRIES, SETUP_ENTRIES, WEB_ENTRIES } from "@/lib/nav";
import { SITE, absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

/**
 * Home, the browser, every ready page of the nav tree and every brand page. `lastModified` is the live release's date
 * (`SITE.releaseDate`), so pages only look changed when a release ships, not on every build.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(`${SITE.releaseDate}T00:00:00Z`);
  const entry = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({ url: absoluteUrl(path), lastModified, priority });
  return [
    entry("/", 1),
    entry("/logos", 0.9),
    ...[...SETUP_ENTRIES, ...WEB_ENTRIES, ...OWN_DOCS].map((doc) => entry(doc.href, doc.group?.slug === "legal" ? 0.3 : 0.7)),
    ...PAGE_ENTRIES.map((page) => entry(page.href, ["download", "request-a-logo"].includes(page.page.slug) ? 0.7 : 0.3)),
    ...BRANDS.map((brand) => entry(`/logos/${brand.slug}`, 0.6)),
  ];
}
