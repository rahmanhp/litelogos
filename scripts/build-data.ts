/**
 * Generates the static data the site serves and reads from logos/:
 *   public/svg/<type>/<slug>.svg   the logo files, for <img>, copy and download (same paths as the CDN)
 *   public/svg-dark/wordmark/<slug>.svg  wordmarks with near-black text, that text in white, shown in Dark only
 *   public/data/logos.json         [{ slug, name, category, group?, types, mono, icon?, wordmark? }], featured brands
 *                                  first, then A–Z; icon / wordmark are [width, height, ink] (Figma plugin)
 *   src/generated/brands.ts        a compact brand list for the site (name, category, types, mono, each logo's size and
 *                                  whether it is drawn in the text color on screen); the full manifest stays server-side
 *   src/generated/license.ts       packages/LICENSE, for bundle ZIPs built in the browser
 * Runs automatically before `dev`, `build` and `test`.
 */
import fs from "node:fs";
import path from "node:path";
import { FEATURED } from "../src/lib/featured";

const root = path.resolve(__dirname, "..");
const TYPES = ["icon", "wordmark"] as const;
type Entry = { slug: string; name: string; category: string; group?: string; types: string[]; mono: boolean };
const manifest: Entry[] = JSON.parse(fs.readFileSync(path.join(root, "logos/manifest.json"), "utf8"));

/** Relative luminance (0 black … 1 white) of a #rgb / #rrggbb color, or null for anything else. */
function luminance(color: string): number | null {
  let hex = color.trim().toLowerCase();
  if (hex === "black") return 0;
  if (hex === "white") return 1;
  if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/.test(hex)) return null;
  if (hex.length === 4) hex = `#${[...hex.slice(1)].map((c) => c + c).join("")}`;
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Every paint (fill, stroke, gradient stop) in an SVG, without `none` and `url(...)` references. */
const paintsOf = (svg: string) =>
  [...svg.matchAll(/(?:fill|stroke|stop-color)(?:="|:\s*)([^";)\s]+)/g)].map((m) => m[1]).filter((v) => v !== "none" && !v.startsWith("url("));

/**
 * A logo is "ink" when it may be mono and every paint in it is near black (or every paint is near white): on screen it
 * then follows the text color, so it stays visible in Light and Dark. The files keep the brand's own colors.
 */
export function isInk(svg: string, mono: boolean) {
  if (!mono || /<image\b/.test(svg)) return false;
  const paints = paintsOf(svg);
  if (paints.length === 0) return true;
  const lum = paints.map(luminance);
  if (lum.some((l) => l === null)) return false;
  return lum.every((l) => l! < 0.04) || lum.every((l) => l! > 0.85);
}

/**
 * A wordmark (not ink) with near-black paints and no near-white ones, typically a colored mark beside black lettering
 * (Slack): unreadable on a dark background, so the site shows a copy with that black turned white in Dark. Icons are
 * left alone, since their dark parts are often a background tile.
 */
export function hasDarkText(svg: string, ink: boolean) {
  if (ink || /<image\b|url\(/.test(svg)) return false;
  const lum = paintsOf(svg).map(luminance);
  return lum.some((l) => l !== null && l < 0.04) && !lum.some((l) => l !== null && l > 0.85);
}

/** The Dark copy of a wordmark: near-black paints become white; every other color stays the brand's. */
export function toDarkText(svg: string) {
  return svg.replace(/((?:fill|stroke|stop-color)(?:="|:\s*))([^";)\s]+)/g, (match, prefix: string, value: string) => {
    const l = luminance(value);
    return l !== null && l < 0.04 ? `${prefix}#fff` : match;
  });
}

async function main() {
  const dataDir = path.join(root, "public/data");
  fs.mkdirSync(dataDir, { recursive: true });
  // ink: 1 drawn in the text color, 2 has a Dark copy (white text), 0 shown as is.
  type Art = [width: number, height: number, ink: 0 | 1 | 2];
  const art: Record<string, Partial<Record<(typeof TYPES)[number], Art>>> = {};
  const darkDir = path.join(root, "public/svg-dark/wordmark");
  fs.rmSync(path.join(root, "public/svg-dark"), { recursive: true, force: true });
  fs.mkdirSync(darkDir, { recursive: true });
  for (const type of TYPES) {
    const outDir = path.join(root, "public/svg", type);
    fs.rmSync(outDir, { recursive: true, force: true });
    fs.mkdirSync(outDir, { recursive: true });
    for (const logo of manifest) {
      if (!logo.types.includes(type)) continue;
      const svg = fs.readFileSync(path.join(root, "logos", type, `${logo.slug}.svg`), "utf8");
      fs.writeFileSync(path.join(outDir, `${logo.slug}.svg`), svg);
      const box = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
      if (!box) throw new Error(`${type}/${logo.slug}.svg has no viewBox`);
      const ink = isInk(svg, logo.mono);
      const darkText = type === "wordmark" && hasDarkText(svg, ink);
      if (darkText) fs.writeFileSync(path.join(darkDir, `${logo.slug}.svg`), toDarkText(svg));
      (art[logo.slug] ??= {})[type] = [Number(box[1]), Number(box[2]), ink ? 1 : darkText ? 2 : 0];
    }
  }

  // The Figma plugin's list: what its grid, search, detail bar and Dark view need, in the site's browse order.
  const rank = new Map(FEATURED.map((slug, i) => [slug, i]));
  const ordered = [...manifest].sort(
    (a, b) => (rank.get(a.slug) ?? Infinity) - (rank.get(b.slug) ?? Infinity) || a.name.localeCompare(b.name, "en"),
  );
  fs.writeFileSync(
    path.join(dataDir, "logos.json"),
    JSON.stringify(
      ordered.map(({ slug, name, category, group, types, mono }) => ({ slug, name, category, ...(group ? { group } : {}), types, mono, ...art[slug] })),
    ),
  );

  // Compact rows keep the client bundle small: [slug, name, category index, group, mono, icon, wordmark], where a
  // logo is [width, height, ink] or 0 when the brand has no logo of that type.
  const categories = [...new Set(manifest.map((l) => l.category))];
  const rows = manifest.map((l) => [
    l.slug,
    l.name,
    categories.indexOf(l.category),
    l.group ?? 0,
    l.mono ? 1 : 0,
    art[l.slug].icon ?? 0,
    art[l.slug].wordmark ?? 0,
  ]);
  fs.mkdirSync(path.join(root, "src/generated"), { recursive: true });
  fs.writeFileSync(
    path.join(root, "src/generated/brands.ts"),
    "// Generated by scripts/build-data.ts from logos/ — do not edit.\n" +
      "export type LogoArt = [width: number, height: number, ink: 0 | 1 | 2] | 0;\n" +
      "/** [slug, name, category index, group, mono, icon, wordmark]; ink: 1 text color on screen, 2 a white-text Dark copy. */\n" +
      "export type BrandRow = [string, string, number, string | 0, 0 | 1, LogoArt, LogoArt];\n" +
      `export const CATEGORY_NAMES: string[] = ${JSON.stringify(categories)};\n` +
      `export const BRAND_ROWS: BrandRow[] = ${JSON.stringify(rows)};\n`,
  );
  fs.writeFileSync(
    path.join(root, "src/generated/license.ts"),
    "// Generated by scripts/build-data.ts from packages/LICENSE — do not edit.\n" +
      `export const LICENSE_TEXT = ${JSON.stringify(fs.readFileSync(path.join(root, "packages/LICENSE"), "utf8"))};\n`,
  );
  // Loaded only now: it reads the names of the brands from the file written above.
  const { buildLogoCode } = await import("./logo-code");
  fs.writeFileSync(path.join(root, "src/generated/logo-code.ts"), await buildLogoCode());
  const arts = Object.values(art).flatMap((a) => Object.values(a));
  const inks = arts.filter((a) => a[2] === 1).length;
  const darks = arts.filter((a) => a[2] === 2).length;
  console.log(`logos data: ${manifest.length} brands, ${inks} logos drawn in the text color, ${darks} wordmarks with a Dark copy`);
}

if (require.main === module) void main();
