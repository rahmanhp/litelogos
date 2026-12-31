import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { LOGO_CODE } from "@/generated/logo-code";
import { FRAMEWORKS, KINDS, type ColoredLines, frameworkSnippet, installSnippet, kindOf, mainType, previewSnippet, promptFor, usageSnippet, withNames } from "@/lib/logo-code";
import { BRANDS, type Brand } from "@/lib/logos";
import { PLATFORMS } from "@/lib/platforms";
import { SITE } from "@/lib/site";

/** One brand of every kind: icon, wordmark or both, with and without mono. */
const some = KINDS.map((kind) => BRANDS.find((brand) => kindOf(brand) === kind)!);
const dir = "native/apple/Sources/LiteDSLogos/Generated";
const swift = fs.readdirSync(dir).map((file) => fs.readFileSync(`${dir}/${file}`, "utf8")).join("\n");

describe("code on the logo pages", () => {
  it("colors the same code as the page copies, with the names of the brand in it", () => {
    const text = (lines: ColoredLines, brand: Brand) => lines.map((line) => withNames(line.map(([part]) => part).join(""), brand)).join("\n");
    for (const brand of some) {
      const type = mainType(brand);
      for (const { id } of PLATFORMS) {
        expect(text(LOGO_CODE.preview[kindOf(brand)][id].lines, brand)).toBe(previewSnippet(brand)[id].code);
        expect(text(LOGO_CODE.usage[type][id].lines, brand)).toBe(usageSnippet(brand)[id].code);
      }
      for (const id of FRAMEWORKS) expect(text(LOGO_CODE.framework[type][id].lines, brand)).toBe(frameworkSnippet(brand, id).code);
    }
  });

  it("uses names the Swift package has, for every brand", () => {
    const names = new Set([...swift.matchAll(/static let `?(\w+)`? = LiteLogo\(/g)].map(([, name]) => name));
    expect(names.size).toBe(BRANDS.length);
    for (const brand of BRANDS) expect(names, brand.slug).toContain(/LiteLogoView\(\.(\w+)/.exec(usageSnippet(brand).apple.code)![1]);
  });

  it("installs the released version", () => {
    for (const id of ["apple", "android"] as const) expect(installSnippet[id].code).toContain(SITE.version);
  });

  it("writes a prompt for every platform, with the setup page, the code and the rules of a trademark", () => {
    for (const brand of some) {
      for (const { id } of PLATFORMS) {
        const prompt = promptFor(brand, id);
        expect(prompt).toContain(`${SITE.url}/setup/${id}`);
        expect(prompt).toContain(usageSnippet(brand)[id].code);
        expect(prompt).toContain("trademarks of their owner");
        expect(prompt).not.toMatch(/undefined|%VERSION%|qxz/i);
        // It has to fit in the link of "Open in".
        expect(encodeURIComponent(prompt).length).toBeLessThan(3000);
      }
    }
  });
});
