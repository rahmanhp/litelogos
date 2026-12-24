/**
 * Extracts every logo from Figma exports of the Lite Logos file into clean SVG files.
 *
 * Usage: npm run logos:extract -- <export folder>
 *
 * The folder holds what the snippets in scripts/figma/ produce (see DEVELOPMENT.md, "Adding or changing logos"):
 * - meta.svg: one rectangle per component set, named `M#### ¦ category ¦ name ¦ description ¦ types ¦ layer path`.
 * - sizes.txt: every variant's size in document order (`I` = a 48×48 icon, a number = a wordmark that wide, 32 tall).
 * - pack0.svg, pack1.svg …: an instance of every variant, named `V####-icon|wordmark`, packed into frames of
 *   4000×4000 at most, so Figma exports them at 1:1 (it scales down anything over 4096px).
 *
 * Output: logos/icon/<slug>.svg, logos/wordmark/<slug>.svg and logos/manifest.json. It also lists the logos that
 * hold a raster image or a filter, to look at by hand.
 */
import fs from "node:fs";
import path from "node:path";
import { optimize } from "svgo";
import { flattenGradients } from "./flatten-gradients";

/** Same values as scripts/figma/pack.js. */
const PACK = { width: 4000, height: 4000, gap: 16, row: 48 };
const ICON = { width: 48, height: 48 };
const WORDMARK_HEIGHT = 32;

type LogoType = "icon" | "wordmark";

type Source = { source: string; license: string | null; addedAt: string };
const GLOBAL: Source = { source: "SVG Logos collection", license: "CC0-1.0", addedAt: "2026-12-08" };
const INDONESIAN: Source = { source: "Lite Indonesian logo collection", license: null, addedAt: "2026-12-09" };

type LogoEntry = {
  slug: string;
  name: string;
  code: string;
  category: string;
  group?: string;
  types: LogoType[];
  website?: string;
  colors: string[];
  mono: boolean;
  raster: boolean;
  source: string;
  license: string | null;
  addedIn: string;
  addedAt: string;
};

const dir = process.argv[2];
if (!dir) {
  console.error("Usage: npm run logos:extract -- <export folder>");
  process.exit(1);
}
const OUT = path.join(process.cwd(), "logos");

// ---------------------------------------------------------------- a small XML tree (Figma's SVG is well formed)

type Node = { tag: string; attrs: string; children: Node[]; text?: string };

function parse(src: string): Node {
  const root: Node = { tag: "#root", attrs: "", children: [] };
  const stack = [root];
  const tagRe = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:.-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = tagRe.exec(src))) {
    const between = src.slice(last, m.index);
    if (between.trim()) stack.at(-1)!.children.push({ tag: "#text", attrs: "", children: [], text: between });
    last = tagRe.lastIndex;
    if (!m[2]) continue;
    if (m[1]) {
      stack.pop();
      continue;
    }
    const node: Node = { tag: m[2], attrs: m[3], children: [] };
    stack.at(-1)!.children.push(node);
    if (!m[4]) stack.push(node);
  }
  return root;
}

const attr = (n: Node, name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(n.attrs)?.[1];

function walk(n: Node, fn: (n: Node) => void) {
  fn(n);
  for (const c of n.children) walk(c, fn);
}

function serialize(n: Node): string {
  if (n.tag === "#text") return n.text ?? "";
  if (!n.children.length) return `<${n.tag}${n.attrs}/>`;
  return `<${n.tag}${n.attrs}>${n.children.map(serialize).join("")}</${n.tag}>`;
}

/** Figma writes layer names as UTF-8 bytes in numeric entities (`&#194;&#166;` is "¦"). */
function decodeName(s: string): string {
  const latin1 = s.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
  const text = Buffer.from(latin1, "latin1").toString("utf8");
  const entities = (t: string) =>
    t.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  return entities(entities(text));
}

/** `CirrusCiLogo` → `cirrus-ci`, `GithubLogo` → `github`. */
function codeToSlug(code: string): string {
  return code
    .replace(/Logo$/, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();
}

// ---------------------------------------------------------------- metadata and positions

type Meta = { category: string; name: string; description: string; types: LogoType[] };
const metas: Meta[] = [];
walk(parse(fs.readFileSync(path.join(dir, "meta.svg"), "utf8")), (n) => {
  const id = attr(n, "id");
  if (!id?.startsWith("M")) return;
  const parts = decodeName(id).split(" ¦ ");
  if (parts.length < 5 || !/^M\d{4}$/.test(parts[0])) return;
  metas[Number(parts[0].slice(1))] = {
    category: parts[1],
    name: parts[2],
    description: parts[3],
    types: parts[4].split("+").map((t) => t.toLowerCase() as LogoType),
  };
});
if (!metas.length || [...metas].some((m) => !m)) throw new Error("meta.svg has gaps in its M#### rows");

const sizes = fs.readFileSync(path.join(dir, "sizes.txt"), "utf8").trim().split(",");

// Replays the packing of scripts/figma/pack.js to know where each instance sits in its frame.
type Box = { frame: number; x: number; y: number; w: number; h: number };
const boxes: Box[] = [];
{
  let frame = 0;
  let x = 0;
  let y = 0;
  for (const s of sizes) {
    const w = s === "I" ? ICON.width : Number(s);
    const h = s === "I" ? ICON.height : WORDMARK_HEIGHT;
    if (!(w > 0)) throw new Error(`Unexpected size "${s}" in sizes.txt`);
    if (x + Math.ceil(w) > PACK.width) {
      x = 0;
      y += PACK.row + PACK.gap;
    }
    if (y + PACK.row > PACK.height) {
      frame++;
      x = 0;
      y = 0;
    }
    boxes.push({ frame, x, y, w, h });
    x += Math.ceil(w) + PACK.gap;
  }
}

/** Every variant in document order: its layer name in the packs and its box. */
const variants = metas.flatMap((meta, index) =>
  meta.types.map((type) => ({ id: `V${String(index).padStart(4, "0")}-${type}`, type, index })),
);
if (variants.length !== boxes.length)
  throw new Error(`meta.svg lists ${variants.length} variants, sizes.txt ${boxes.length}`);

// ---------------------------------------------------------------- the packed exports

type Pack = { groups: Map<string, Node>; ids: Map<string, Node>; dx: number; dy: number };
const packs: Pack[] = [];
for (let i = 0; fs.existsSync(path.join(dir, `pack${i}.svg`)); i++) {
  const groups = new Map<string, Node>();
  const ids = new Map<string, Node>();
  walk(parse(fs.readFileSync(path.join(dir, `pack${i}.svg`), "utf8")), (n) => {
    const id = attr(n, "id");
    if (!id) return;
    if (/^V\d{4}-(icon|wordmark)$/.test(id)) groups.set(id, n);
    else if (!ids.has(id)) ids.set(id, n);
  });
  packs.push({ groups, ids, dx: 0, dy: 0 });
}
if (!packs.length) throw new Error(`No pack0.svg in ${dir}`);

/**
 * An export starts at the top-left of everything it renders, so a shadow that spills past the frame's edge
 * shifts the origin. Logos clipped to their own box by a mask or clip path show the shift: take the most common.
 */
packs.forEach((pack, frame) => {
  const votes = new Map<string, number>();
  variants.forEach((variant, v) => {
    const box = boxes[v];
    const g = box.frame === frame ? pack.groups.get(variant.id) : undefined;
    if (!g) return;
    walk(g, (n) => {
      if (n.tag !== "mask" && n.tag !== "clipPath") return;
      const [mx, my, mw, mh] = ["x", "y", "width", "height"].map((a) => Number(attr(n, a)));
      if (Number.isNaN(mx) || Math.abs(mw - Math.ceil(box.w)) > 1 || Math.abs(mh - box.h) > 1) return;
      const key = `${mx - box.x},${my - box.y}`;
      votes.set(key, (votes.get(key) ?? 0) + 1);
    });
  });
  const best = [...votes.entries()].sort((a, b) => b[1] - a[1])[0];
  if (best) [pack.dx, pack.dy] = best[0].split(",").map(Number);
});

function variantSvg(id: string, box: Box): string {
  const pack = packs[box.frame];
  const g = pack?.groups.get(id);
  if (!g) throw new Error(`Variant ${id} is missing from pack${box.frame}.svg`);
  const inside = new Set<string>();
  walk(g, (n) => {
    const own = attr(n, "id");
    if (own) inside.add(own);
  });
  const defs = new Map<string, Node>();
  const collect = (node: Node) =>
    walk(node, (n) => {
      for (const m of n.attrs.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g)) {
        const ref = m[1] ?? m[2];
        if (inside.has(ref) || defs.has(ref)) continue;
        const def = pack.ids.get(ref);
        if (!def) throw new Error(`${id} uses #${ref}, which pack${box.frame}.svg doesn't define`);
        defs.set(ref, def);
        collect(def);
      }
    });
  collect(g);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ` +
    `width="${box.w}" height="${box.h}" viewBox="0 0 ${box.w} ${box.h}" fill="none">` +
    (defs.size ? `<defs>${[...defs.values()].map(serialize).join("")}</defs>` : "") +
    `<g transform="translate(${-(box.x + pack.dx)} ${-(box.y + pack.dy)})">${g.children.map(serialize).join("")}</g></svg>`
  );
}

// Figma names filter results after the export's page (`effect1_dropShadow_121_19`); drop that suffix so an export
// from another temp page gives the same files.
const FILTER_RESULT_RE = /\b(effect\d+_[A-Za-z]+)_\d+_\d+\b/g;

function clean(svg: string, prefix: string): string {
  return optimize(flattenGradients(svg.replace(FILTER_RESULT_RE, "$1")), {
    multipass: true,
    floatPrecision: 3,
    plugins: [
      "preset-default",
      { name: "removeAttrs", params: { attrs: ["data-name"] } },
      { name: "prefixIds", params: { prefix, delim: "-" } },
    ],
  }).data;
}

// ---------------------------------------------------------------- colors and mono

const COLOR_RE = /(?:fill|stroke|stop-color|flood-color)(?:="|:)(#[0-9a-fA-F]{3,8}\b|white|black)/g;
const normalize = (c: string) => {
  c = c.toLowerCase();
  if (c === "white") return "#ffffff";
  if (c === "black") return "#000000";
  return /^#[0-9a-f]{3}$/.test(c) ? "#" + [...c.slice(1)].map((d) => d + d).join("") : c;
};

function colorsOf(svg: string): string[] {
  const counts = new Map<string, number>();
  for (const m of svg.matchAll(COLOR_RE)) {
    const c = normalize(m[1]);
    counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([c]) => c);
}

/** One flat color, no gradients, images, masks, filters, opacity or white knock-outs: safe as currentColor. */
function canBeMono(svg: string): boolean {
  if (/<(linearGradient|radialGradient|image|pattern|mask|filter)\b/.test(svg)) return false;
  if (/opacity/.test(svg)) return false;
  const colors = colorsOf(svg);
  return colors.length === 1 && colors[0] !== "#ffffff";
}

// ---------------------------------------------------------------- write

for (const type of ["icon", "wordmark"]) {
  fs.rmSync(path.join(OUT, type), { recursive: true, force: true });
  fs.mkdirSync(path.join(OUT, type), { recursive: true });
}

const descRe = /^.+ logo\. Code: (\w+) \(type=[^)]*\)\. (?:Website: (\S+)|Group: (.+)\.)$/;
const manifest: LogoEntry[] = [];
const notes: string[] = [];
const slugs = new Set<string>();
let v = 0;
for (const meta of metas) {
  const m = descRe.exec(meta.description);
  if (!m) throw new Error(`"${meta.name}" has a description in an unexpected form: ${meta.description}`);
  const [, code, website, group] = m;
  const slug = codeToSlug(code);
  if (slugs.has(slug)) throw new Error(`Two sets share the slug "${slug}"`);
  slugs.add(slug);
  const colors = new Set<string>();
  let mono = true;
  let raster = false;
  for (const type of meta.types) {
    const svg = clean(variantSvg(variants[v].id, boxes[v]), `${slug}-${type}`);
    v++;
    fs.writeFileSync(path.join(OUT, type, `${slug}.svg`), svg + "\n");
    colorsOf(svg).forEach((c) => colors.add(c));
    mono &&= canBeMono(svg);
    if (/<image\b/.test(svg)) {
      raster = true;
      notes.push(`${type}/${slug}.svg holds a raster image`);
    }
    if (/<filter\b/.test(svg)) notes.push(`${type}/${slug}.svg uses a filter`);
  }
  manifest.push({
    slug,
    name: meta.name,
    code,
    category: meta.category,
    ...(group ? { group } : {}),
    types: meta.types,
    ...(website ? { website } : {}),
    colors: [...colors],
    mono,
    raster,
    ...(group ? INDONESIAN : GLOBAL),
    addedIn: "0.0.0",
  });
}

manifest.sort((a, b) => a.slug.localeCompare(b.slug));
fs.writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
const offsets = packs.map((p, i) => `pack${i} ${p.dx},${p.dy}`).join(", ");
console.log(`Wrote ${manifest.length} brands and ${v} logos to logos/ (export offsets: ${offsets}).`);
if (notes.length) console.log(`\nTo look at by hand:\n${notes.sort().join("\n")}`);
