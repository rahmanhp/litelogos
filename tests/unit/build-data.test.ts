import { describe, expect, it } from "vitest";
import { isInk } from "../../scripts/build-data";
import { LOGOS } from "@/lib/logos";

describe("ink logos (drawn in the text color on screen)", () => {
  it("are mono logos painted only in near-black or only in near-white", () => {
    expect(isInk('<svg><path fill="#000"/><path fill="#111111"/></svg>', true)).toBe(true);
    expect(isInk('<svg><path fill="#fff"/><path style="fill: #FAFAFA"/></svg>', true)).toBe(true);
    expect(isInk('<svg><path d=""/></svg>', true)).toBe(true);
  });

  it("are never color, mixed, raster or non-mono logos", () => {
    expect(isInk('<svg><path fill="#000"/></svg>', false)).toBe(false);
    expect(isInk('<svg><path fill="#000"/><path fill="#fff"/></svg>', true)).toBe(false);
    expect(isInk('<svg><path fill="#1955ff"/></svg>', true)).toBe(false);
    expect(isInk('<svg><image href="x.png"/></svg>', true)).toBe(false);
  });

  it("include GitHub and Vercel, not Figma", () => {
    const ink = (slug: string) => LOGOS.find((logo) => logo.brand.slug === slug && logo.type === "icon")!.ink;
    expect(ink("github")).toBe(true);
    expect(ink("vercel")).toBe(true);
    expect(ink("figma")).toBe(false);
  });
});
