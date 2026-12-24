import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { flattenGradients } from "../../scripts/flatten-gradients";

/** Checks the logos written by `npm run logos:extract` (scripts/extract-logos.ts). */
const ROOT = path.join(process.cwd(), "logos");
type Entry = {
  slug: string;
  name: string;
  code: string;
  category: string;
  group?: string;
  types: ("icon" | "wordmark")[];
  website?: string;
  colors: string[];
  mono: boolean;
  raster: boolean;
  source: string;
  license: string | null;
  addedIn: string;
  addedAt: string;
};
const manifest: Entry[] = JSON.parse(fs.readFileSync(path.join(ROOT, "manifest.json"), "utf8"));
const files = (type: string) => fs.readdirSync(path.join(ROOT, type)).filter((f) => f.endsWith(".svg"));
const read = (type: string, slug: string) => fs.readFileSync(path.join(ROOT, type, `${slug}.svg`), "utf8");

describe("logo manifest", () => {
  it("holds every brand of the Figma file once", () => {
    expect(manifest).toHaveLength(1981);
    expect(manifest.flatMap((e) => e.types)).toHaveLength(2516);
    expect(new Set(manifest.map((e) => e.category)).size).toBe(23);
    expect(new Set(manifest.map((e) => e.slug)).size).toBe(manifest.length);
    expect(new Set(manifest.map((e) => e.code)).size).toBe(manifest.length);
  });

  it("is sorted by slug, with slugs that follow the code name", () => {
    expect(manifest.map((e) => e.slug)).toEqual(manifest.map((e) => e.slug).sort((a, b) => a.localeCompare(b)));
    for (const e of manifest) {
      expect(e.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(e.code).toMatch(/^[A-Z][A-Za-z0-9]*Logo$/);
      expect(e.slug.replaceAll("-", "")).toBe(e.code.replace(/Logo$/, "").toLowerCase());
    }
  });

  it("records the source, license and date of every brand", () => {
    for (const e of manifest) {
      expect(e.name.trim()).not.toBe("");
      expect(e.types.length).toBeGreaterThan(0);
      expect(e.addedIn).toBe("0.0.0");
      expect(e.addedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      if (e.group) expect(e.license).toBeNull();
      else {
        expect(e.license).toBe("CC0-1.0");
        expect(e.website).toMatch(/^https?:\/\//);
      }
      for (const c of e.colors) expect(c).toMatch(/^#[0-9a-f]{6}([0-9a-f]{2})?$/);
    }
  });
});

describe("logo files", () => {
  it("match the manifest one to one", () => {
    for (const type of ["icon", "wordmark"] as const) {
      const listed = manifest.filter((e) => e.types.includes(type)).map((e) => `${e.slug}.svg`);
      expect(files(type).sort()).toEqual(listed.sort());
    }
  });

  it("are clean, self-contained SVGs at the logo sizes", () => {
    for (const e of manifest)
      for (const type of e.types) {
        const svg = read(type, e.slug);
        expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true);
        const where = `${type}/${e.slug}.svg`;
        expect(/<script|<foreignObject|<metadata|\son[a-z]+=|data-name=|href="(?!#|data:image\/)/i.test(svg), where).toBe(false);
        const box = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg);
        expect(box, where).not.toBeNull();
        if (type === "icon") expect([box![1], box![2]]).toEqual(["48", "48"]);
        else expect(box![2]).toBe("32");
        // ids are prefixed per file, so two logos inline on one page never clash.
        for (const [, id] of svg.matchAll(/\sid="([^"]+)"/g)) expect(id.startsWith(`${e.slug}-${type}-`), where).toBe(true);
      }
  });

  it("have no gradient squashed into a line, which browsers don't draw", () => {
    const squashed = '<radialGradient id="a" gradientTransform="matrix(0 9 0 -5 1 2)"><stop stop-color="#111"/><stop offset="1" stop-color="#222" stop-opacity=".5"/></radialGradient>';
    expect(flattenGradients(`${squashed}<path fill="url(#a)"/>`)).toContain('<path fill="#222" fill-opacity=".5"/>');
    for (const e of manifest) for (const type of e.types) expect(flattenGradients(read(type, e.slug)) === read(type, e.slug), `${type}/${e.slug}.svg`).toBe(true);
  });

  it("flag raster images and keep mono to flat one-color logos", () => {
    for (const e of manifest) {
      const svgs = e.types.map((t) => read(t, e.slug));
      expect(e.raster).toBe(svgs.some((s) => /<image\b/.test(s)));
      if (e.mono) for (const s of svgs) expect(s).not.toMatch(/Gradient|<image|<mask|<filter|opacity/);
    }
  });
});
