import { describe, expect, it } from "vitest";
import { BUNDLE_MAX, bundleFileName, bundleReadme, sanitize } from "../../src/lib/bundle";

describe("bundle", () => {
  it("keeps only known logos in a type the brand has, and mono only where allowed", () => {
    const items = sanitize([
      { slug: "github", type: "icon", mono: true },
      { slug: "not-a-brand", type: "icon", mono: false },
      { slug: "github", type: "badge", mono: false },
      { slug: "figma", type: "icon", mono: "yes" },
      "junk",
    ]);
    expect(items).toEqual([
      { slug: "github", type: "icon", mono: true },
      { slug: "figma", type: "icon", mono: false },
    ]);
  });

  it("allows one entry per logo and type, the last one wins", () => {
    const items = sanitize([
      { slug: "github", type: "icon", mono: false },
      { slug: "github", type: "wordmark", mono: false },
      { slug: "github", type: "icon", mono: true },
    ]);
    expect(items).toEqual([
      { slug: "github", type: "icon", mono: true },
      { slug: "github", type: "wordmark", mono: false },
    ]);
  });

  it("caps the bundle size and survives garbage", () => {
    expect(sanitize(null)).toEqual([]);
    expect(sanitize({})).toEqual([]);
    const many = Array.from({ length: BUNDLE_MAX + 50 }, () => ({ slug: "github", type: "icon", mono: false }));
    expect(sanitize(many)).toHaveLength(1);
  });

  it("names files by brand, type and mono", () => {
    expect(bundleFileName({ slug: "github", type: "icon", mono: false })).toBe("github-icon");
    expect(bundleFileName({ slug: "github", type: "wordmark", mono: true })).toBe("github-wordmark-mono");
  });

  it("writes a README with every file and the trademark note", () => {
    const text = bundleReadme([{ slug: "github", type: "icon", mono: true }], "https://litelogos.vercel.app");
    expect(text).toContain("(1 logo)");
    expect(text).toContain("github-icon-mono");
    expect(text).toContain("GitHub · Icon · Mono");
    expect(text).toContain("https://litelogos.vercel.app");
    expect(text).toContain("trademark of its owner");
  });
});
