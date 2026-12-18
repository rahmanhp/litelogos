import "server-only";
import manifest from "../../logos/manifest.json";

/** The full manifest entry of a brand (build time only: sources, website, dates). */
export type BrandDetails = {
  slug: string;
  name: string;
  category: string;
  website?: string;
  raster: boolean;
  source: string;
  license: string | null;
  addedAt: string;
  addedIn: string;
};

const DETAILS = new Map((manifest as BrandDetails[]).map((entry) => [entry.slug, entry]));

export function brandDetails(slug: string): BrandDetails | undefined {
  return DETAILS.get(slug);
}

/** The newest brands, for "Recently added" (newest first, then A–Z). */
export function recentlyAdded(count: number): BrandDetails[] {
  return [...DETAILS.values()].sort((a, b) => b.addedAt.localeCompare(a.addedAt) || a.name.localeCompare(b.name, "en")).slice(0, count);
}

/** Every source with its license and number of brands, for the License page. */
export function sources(): { source: string; license: string | null; count: number }[] {
  const map = new Map<string, { source: string; license: string | null; count: number }>();
  for (const entry of DETAILS.values()) {
    const row = map.get(entry.source) ?? { source: entry.source, license: entry.license, count: 0 };
    row.count++;
    map.set(entry.source, row);
  }
  return [...map.values()].sort((a, b) => b.count - a.count);
}
