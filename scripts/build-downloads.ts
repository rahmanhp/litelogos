/**
 * Builds the "Download all" archives from logos/:
 *   public/downloads/lite-logos-v<version>-color.zip        every logo in its brand colors
 *   public/downloads/lite-logos-v<version>-mono-black.zip   the logos that allow mono, in black (for light backgrounds)
 *   public/downloads/lite-logos-v<version>-mono-white.zip   the same in white (for dark backgrounds)
 *   public/downloads/manifest.json                          file names and sizes, read by the site
 *
 * Each archive holds lite-logos-v<version>/svg/<type>/<slug>.svg and png/<scale>/<type>/<slug>.png (1x, 2x and 4x of
 * the logo's own size: 48px icons, 32px-high wordmarks), plus README.txt and LICENSE.
 *
 * Runs before `build`. The result is cached in .next/cache (kept between Vercel builds), keyed by the logo files and
 * version, so unchanged logos don't re-render.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { zipSync, type Zippable } from "fflate";
import sharp from "sharp";

const root = path.resolve(__dirname, "..");
const TYPES = ["icon", "wordmark"] as const;
const SCALES = [1, 2, 4] as const;
const FILES = {
  color: { mono: null, label: "Color (brand colors)" },
  "mono-black": { mono: "#000000", label: "Mono, black (for light backgrounds)" },
  "mono-white": { mono: "#FFFFFF", label: "Mono, white (for dark backgrounds)" },
} as const;
type FileId = keyof typeof FILES;

const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")) as { version: string };
const version = pkg.version;
const manifest: { slug: string; types: string[]; mono: boolean }[] = JSON.parse(
  fs.readFileSync(path.join(root, "logos/manifest.json"), "utf8"),
);
const license = fs.readFileSync(path.join(root, "packages/LICENSE"));
const outDir = path.join(root, "public/downloads");
const cacheDir = path.join(root, ".next/cache/lite-logos-downloads");

const jobs = TYPES.flatMap((type) => manifest.filter((l) => l.types.includes(type)).map((l) => ({ type, slug: l.slug, mono: l.mono })));
const read = (type: string, slug: string) => fs.readFileSync(path.join(root, "logos", type, `${slug}.svg`), "utf8");

// Cache key: version + every logo file + the license + this script.
const hash = crypto.createHash("sha256").update(version).update(license).update(fs.readFileSync(__filename));
for (const { type, slug } of jobs) hash.update(read(type, slug));
const key = hash.digest("hex").slice(0, 16);

const folder = `lite-logos-v${version}`;
const names = Object.fromEntries((Object.keys(FILES) as FileId[]).map((id) => [id, `${folder}-${id}.zip`])) as Record<FileId, string>;

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(cacheDir, { recursive: true });
const cached = Object.values(names).every((f) => fs.existsSync(path.join(cacheDir, `${key}-${f}`)));
const started = Date.now();

/** Same rule as the packages' `mono`: every fill, stroke and stop color becomes one color. */
const toMono = (svg: string, color: string) =>
  svg
    .replace(/\b(fill|stroke|stop-color)="(?!none")[^"]*"/g, `$1="${color}"`)
    .replace(/\b(fill|stroke|stop-color):\s*(?!none)[^;"]+/g, `$1:${color}`);

async function build(id: FileId) {
  const mono = FILES[id].mono;
  const list = mono ? jobs.filter((j) => j.mono) : jobs;
  const tree: Zippable = {};
  const add = (p: string, data: Uint8Array, store = false) => {
    const parts = `${folder}/${p}`.split("/");
    let node = tree as Record<string, unknown>;
    for (const part of parts.slice(0, -1)) node = (node[part] ??= {}) as Record<string, unknown>;
    node[parts.at(-1)!] = store ? [data, { level: 0 }] : data;
  };
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.max(2, os.cpus().length * 2) }, async () => {
      while (next < list.length) {
        const { type, slug } = list[next++];
        const raw = read(type, slug);
        const svg = mono ? toMono(raw, mono) : raw;
        add(`svg/${type}/${slug}.svg`, new TextEncoder().encode(svg));
        const [, w, h] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)!.map(Number);
        for (const scale of SCALES) {
          const width = Math.round(w * scale);
          const height = Math.round(h * scale);
          const big = svg.replace(/^<svg([^>]*?)\swidth="[^"]*"\sheight="[^"]*"/, `<svg$1 width="${width}" height="${height}"`);
          const png = await sharp(Buffer.from(big), { density: 72 * scale }).resize(width, height).png({ compressionLevel: 9 }).toBuffer();
          add(`png/${scale}x/${type}/${slug}.png`, png, true); // PNG is already compressed
        }
      }
    }),
  );
  add(
    "README.txt",
    new TextEncoder().encode(
      [
        `Lite Logos v${version} — ${FILES[id].label}`,
        "",
        `${list.length} logos${mono ? " (the ones that allow a one-color version)" : ""}, as icons and wordmarks.`,
        "  svg/<type>/<brand>.svg          SVG",
        "  png/<1x|2x|4x>/<type>/<brand>.png  PNG (icons 48px, wordmarks 32px high at 1x)",
        "",
        "Browse and search the logos at https://litelogos.vercel.app",
        "No credit needed. Every logo is a trademark of its owner: use it only to refer to its brand (see LICENSE).",
        "",
      ].join("\n"),
    ),
  );
  add("LICENSE", license);
  fs.writeFileSync(path.join(cacheDir, `${key}-${names[id]}`), zipSync(tree, { level: 9 }));
}

async function main() {
  if (!cached) for (const id of Object.keys(FILES) as FileId[]) await build(id);

  for (const f of fs.readdirSync(outDir)) fs.rmSync(path.join(outDir, f));
  const info: Record<string, { file: string; bytes: number }> = {};
  for (const [id, file] of Object.entries(names)) {
    fs.copyFileSync(path.join(cacheDir, `${key}-${file}`), path.join(outDir, file));
    info[id] = { file: `/downloads/${file}`, bytes: fs.statSync(path.join(outDir, file)).size };
  }
  fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify({ version, logos: jobs.length, ...info }, null, 2));
  console.log(
    `downloads: ${Object.values(info).map((i) => `${i.file} ${(i.bytes / 1e6).toFixed(1)} MB`).join(", ")}` +
      ` (${cached ? "cached" : `${((Date.now() - started) / 1000).toFixed(0)}s`})`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
