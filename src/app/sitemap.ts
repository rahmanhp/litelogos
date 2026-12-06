import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/**
 * Every indexable page. `lastModified` is the live release's date (`SITE.releaseDate`, set by `release`), so pages
 * only look changed when a release ships, not on every build. 0.0.0 has one page; brand pages join in the full release.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(`${SITE.releaseDate}T00:00:00Z`);
  return [{ url: SITE.url, lastModified, changeFrequency: "weekly", priority: 1 }];
}
