import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { stamp } = require("../../scripts/stamp-packages.js");

const ROOT = join(__dirname, "../..");
const dirs = readdirSync(join(ROOT, "packages")).filter((d) => existsSync(join(ROOT, "packages", d, "package.json")));

describe("published package metadata", () => {
  it.each(dirs)("%s carries the license and repository links npm checks", (dir) => {
    const pkg = JSON.parse(readFileSync(join(ROOT, "packages", dir, "package.json"), "utf8"));
    expect(pkg).toEqual(stamp(pkg, dir));
  });

  it("replaces an older license and keeps the rest", () => {
    const out = stamp({ name: "@liteds/x", version: "0.0.1", license: "MIT" }, "x");
    expect(out).toMatchObject({ name: "@liteds/x", version: "0.0.1", license: "SEE LICENSE IN LICENSE" });
    expect(out.repository.url).toMatch(/^git\+https:\/\/github\.com\/rahmanhp\/lite(icons|logos)?\.git$/);
  });
});
