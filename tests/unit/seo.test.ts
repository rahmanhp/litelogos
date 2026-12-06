import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { SITE } from "@/lib/site";
import { homeJsonLd, jsonLdScript } from "@/lib/structured-data";

describe("sitemap", () => {
  it("dates every URL with the live release, not the build time", () => {
    const entries = sitemap();
    expect(entries.length).toBeGreaterThan(0);
    for (const entry of entries) {
      expect(entry.url.startsWith(SITE.url)).toBe(true);
      expect(entry.lastModified).toEqual(new Date(`${SITE.releaseDate}T00:00:00Z`));
    }
  });
});

describe("robots", () => {
  it("blocks Vercel previews and allows production", () => {
    const before = process.env.VERCEL_ENV;
    try {
      process.env.VERCEL_ENV = "preview";
      expect(robots().rules).toEqual({ userAgent: "*", disallow: "/" });
      process.env.VERCEL_ENV = "production";
      expect(robots().sitemap).toBe(`${SITE.url}/sitemap.xml`);
    } finally {
      if (before === undefined) delete process.env.VERCEL_ENV;
      else process.env.VERCEL_ENV = before;
    }
  });
});

describe("structured data", () => {
  it("describes the WebSite and the Organization", () => {
    const types = homeJsonLd()["@graph"].map((node) => node["@type"]);
    expect(types).toEqual(["WebSite", "Organization"]);
  });

  it("can't close its <script> tag", () => {
    expect(jsonLdScript({ text: "</script><script>alert(1)</script>" })).not.toContain("</script>");
  });
});

describe("site", () => {
  it("keeps the version in step with package.json", async () => {
    const pkg = await import("../../package.json");
    expect(SITE.version).toBe(pkg.version);
    expect(SITE.releaseDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
