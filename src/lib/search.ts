import Fuse from "fuse.js";
import type { Brand } from "./logos";

/**
 * Searches brands by name (fuzzy), then adds brands whose name, slug, group or category has a word starting with the
 * query. Name matches always come first, so "cloud" lists Cloudflare before the other Cloud brands.
 */
export function createBrandSearch(brands: Brand[]) {
  const fuse = new Fuse(brands, {
    keys: [
      { name: "name", weight: 3 },
      { name: "slug", weight: 1 },
    ],
    threshold: 0.25,
    ignoreLocation: true,
    minMatchCharLength: 2,
  });
  const words = new Map(brands.map((b) => [b.slug, [b.name, b.slug, b.group ?? "", b.category].join(" ").toLowerCase().split(/[\s\-&/.]+/)]));

  return function search(query: string): Brand[] {
    const q = query.trim().toLowerCase();
    if (!q) return brands;
    const byName = fuse.search(q).map((r) => r.item);
    const seen = new Set(byName.map((b) => b.slug));
    const byWord = q.length < 2 ? [] : brands.filter((b) => !seen.has(b.slug) && words.get(b.slug)!.some((w) => w.startsWith(q)));
    return [...byName, ...byWord];
  };
}
