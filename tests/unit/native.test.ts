import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { nativeLogos, pascalName, swiftFiles, swiftName } from "../../scripts/build-native";

const root = path.resolve(__dirname, "../..");
const SWIFT_DIR = path.join(root, "native/apple/Sources/LiteDSLogos/Generated");
const logos = nativeLogos();
const scenes = logos.flatMap((l) => Object.entries(l.scenes).map(([type, scene]) => ({ id: `${type}/${l.slug}`, scene })));

const NUMBER = String.raw`-?[\d.]+(?:e-?\d+)?`;
const LIST = (n: number) => `${NUMBER}(?:,${NUMBER}){${n - 1}}`;
const COLOR = "(?:[0-9A-F]{8}|[0-9A-F]{6})";
const PAINT = `(?:${COLOR}|(?:L${LIST(4)}|R${LIST(6)})(?:;${NUMBER},${COLOR})+)`;
const PATH = String.raw`m[-\d. mlhvcqz]+`;
/** Every step the Swift, Kotlin and C# players know; see scripts/native/scene.ts. */
const STEP = new RegExp(
  `^(?:[fe] ${PAINT} ${PATH}|s ${LIST(4)} ${PAINT} ${PATH}|p ${LIST(2)} [A-Za-z0-9+/=]+|t ${LIST(6)}|[ck] ${PATH}|g ${NUMBER},[0-5]|b ${NUMBER}|d ${LIST(3)},${COLOR}(?:;${LIST(3)},${COLOR})*|i ${LIST(3)},${COLOR}|m [01]|n|x)$`,
);

describe("native packages", () => {
  it("has every logo", () => {
    expect(logos).toHaveLength(1981);
    expect(scenes).toHaveLength(2516);
  });

  it("writes only the drawing steps the Swift, Kotlin and C# code reads, with every group closed", () => {
    const wrong: string[] = [];
    for (const { id, scene } of scenes) {
      const [size, ...steps] = scene.split("|");
      let depth = 0;
      let ok = /^[\d.]+ [\d.]+$/.test(size) && steps.length > 0;
      for (const step of steps) {
        // Bitmaps are long: check their start only, so the pattern stays fast.
        if (!STEP.test(step.startsWith("p ") ? step.slice(0, 200) : step)) ok = false;
        if (/^[tckgbdim] /.test(step)) depth++;
        if (step === "x") depth--;
        if (depth < 0) ok = false;
      }
      if (!ok || depth !== 0) wrong.push(id);
    }
    expect(wrong).toEqual([]);
  });

  it("gives every brand a unique name in each language", () => {
    for (const name of [swiftName, pascalName]) expect(new Set(logos.map((l) => name(l.slug))).size).toBe(logos.length);
  });

  it("has up-to-date Swift files (run `npm run native:build`)", () => {
    const files = swiftFiles(logos);
    expect(fs.readdirSync(SWIFT_DIR).sort()).toEqual(Object.keys(files).sort());
    // Not toEqual: a diff of megabytes helps nobody.
    for (const [name, text] of Object.entries(files)) expect(fs.readFileSync(path.join(SWIFT_DIR, name), "utf8") === text, name).toBe(true);
  });

  it("reads the version from package.json only", () => {
    const gradle = fs.readFileSync(path.join(root, "native/android/logos/build.gradle.kts"), "utf8");
    const props = fs.readFileSync(path.join(root, "native/windows/Directory.Build.props"), "utf8");
    expect(gradle).toContain("package.json");
    expect(props).toContain("package.json");
    expect(gradle + props).not.toContain(JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version);
  });
});
