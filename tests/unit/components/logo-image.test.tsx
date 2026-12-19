// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { LOGO_LOADING_SCRIPT, LogoImage } from "@/components/logo-image";
import { BRANDS, logoOf } from "@/lib/logos";

afterEach(cleanup);

const color = BRANDS.find((brand) => !brand.mono && !logoOf(brand).ink && !logoOf(brand).darkText)!;

describe("LogoImage", () => {
  // The inline <head> script of the layout, which drops the skeletons for the whole page.
  beforeAll(() => {
    new Function(LOGO_LOADING_SCRIPT)();
  });

  it("shows a skeleton until a color logo has loaded", () => {
    const { container } = render(<LogoImage logo={logoOf(color)} height={24} />);
    const img = container.querySelector("img")!;
    expect(img).toHaveAttribute("data-loading");
    fireEvent.load(img);
    expect(img).not.toHaveAttribute("data-loading");
  });

  it("drops the skeleton of a masked logo when its file has loaded or failed", () => {
    const { container } = render(<LogoImage logo={logoOf(color)} height={24} mono={false} />);
    expect(container.querySelector("[data-loading]")).not.toBeNull();
    fireEvent.error(container.querySelector("img")!);
    expect(container.querySelector("[data-loading]")).toBeNull();

    cleanup();
    const mono = BRANDS.find((brand) => brand.mono)!;
    const masked = render(<LogoImage logo={logoOf(mono)} height={24} mono />).container;
    const box = masked.querySelector("[data-loading]")!;
    expect(box.tagName).toBe("SPAN");
    fireEvent.load(masked.querySelector("img[data-track]")!);
    expect(box).not.toHaveAttribute("data-loading");
  });
});
