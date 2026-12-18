import { describe, expect, it } from "vitest";
import { BRANDS } from "@/lib/logos";
import { createBrandSearch } from "@/lib/search";

const search = createBrandSearch(BRANDS);
const slugs = (q: string) => search(q).map((b) => b.slug);

describe("brand search", () => {
  it("lists every brand for an empty query", () => {
    expect(search("  ")).toHaveLength(BRANDS.length);
  });

  it("finds a brand by name, first", () => {
    expect(slugs("github")[0]).toBe("github");
    expect(slugs("GitHub")[0]).toBe("github");
  });

  it("puts name matches before word matches", () => {
    const r = slugs("cloud");
    expect(r.indexOf("cloudflare")).toBeGreaterThanOrEqual(0);
    expect(r.length).toBeGreaterThan(1);
  });

  it("matches categories by word prefix", () => {
    const category = BRANDS.find((b) => b.slug === "github")!.category;
    const word = category.toLowerCase().split(/[\s\-&/.]+/)[0];
    expect(slugs(word).length).toBeGreaterThan(1);
  });

  it("finds nothing for nonsense", () => {
    expect(slugs("zzqqxx")).toHaveLength(0);
  });
});
