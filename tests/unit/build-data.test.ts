import { describe, expect, it } from "vitest";
import { hasDarkText, isInk, toDarkText } from "../../scripts/build-data";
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

describe("wordmarks with black lettering (a white-lettering copy for Dark)", () => {
  it("are color wordmarks with near-black paints and no near-white ones", () => {
    expect(hasDarkText('<svg><path fill="#000"/><path fill="#e01e5a"/></svg>', false)).toBe(true);
    expect(hasDarkText('<svg><path fill="#000"/><path fill="#fff"/></svg>', false)).toBe(false);
    expect(hasDarkText('<svg><path fill="#1955ff"/></svg>', false)).toBe(false);
    expect(hasDarkText('<svg><path fill="#000"/></svg>', true)).toBe(false);
    expect(hasDarkText('<svg><path fill="url(#g)"/><path fill="#000"/></svg>', false)).toBe(false);
  });

  it("turn only the near-black paints white", () => {
    expect(toDarkText('<svg><path fill="#000"/><path style="fill: #0a0a0a"/><path fill="#e01e5a"/></svg>')).toBe(
      '<svg><path fill="#fff"/><path style="fill: #fff"/><path fill="#e01e5a"/></svg>',
    );
  });

  it("include the Slack wordmark, not its icon or GitHub's ink wordmark", () => {
    const logo = (slug: string, type: "icon" | "wordmark") => LOGOS.find((l) => l.brand.slug === slug && l.type === type)!;
    expect(logo("slack", "wordmark").darkText).toBe(true);
    expect(logo("slack", "icon").darkText).toBe(false);
    expect(logo("github", "wordmark").darkText).toBe(false);
  });
});
