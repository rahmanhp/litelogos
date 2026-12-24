/**
 * Builds the npm packages from logos/ (the other framework packages are in build-frameworks.ts):
 *
 *   @liteds/logos        (packages/logos)        plain JavaScript, any framework
 *     githubLogo … logo data, toSvg() and createSvgElement(), logos.json, and every SVG file under icon/ and
 *     wordmark/ (the CDN path: @liteds/logos/icon/github.svg)
 *   @liteds/logos-react  (packages/logos-react)  React components: GithubLogo …, createLogo
 *
 * One export per brand holds every type the brand has (icon, wordmark). Props everywhere: size (the height,
 * default 32), type ("icon" by default, or "wordmark"), mono (one color, `currentColor`, for logos that allow it)
 * and title (the brand name by default; "" makes the logo decorative). Every module is ESM (.js) and CommonJS (.cjs)
 * with TypeScript declarations. Run `npm run package:build`; `npm run package:pack` shows what would be published.
 */
import fs from "node:fs";
import path from "node:path";

export const root = path.resolve(__dirname, "..");
export const SITE_URL = "https://litelogos.vercel.app";
export const TYPES = ["icon", "wordmark"] as const;
export type LogoType = (typeof TYPES)[number];
export type Entry = { slug: string; name: string; category: string; group?: string; types: LogoType[]; website?: string; mono: boolean };
/** [tag, attributes, children] — attribute names as written in the SVG. */
export type Node = [string, Record<string, string>, Node[]?];
/** One logo type: the viewBox size and the markup inside the <svg>. */
export type Art = { width: number; height: number; body: string };

// ---------------------------------------------------------------- reading logos/

export function loadLogos() {
  const manifest: Entry[] = JSON.parse(fs.readFileSync(path.join(root, "logos/manifest.json"), "utf8"));
  const art = (type: LogoType, slug: string): Art => {
    const svg = fs.readFileSync(path.join(root, "logos", type, `${slug}.svg`), "utf8");
    const open = /^<svg[^>]*>/.exec(svg)?.[0] ?? "";
    const [, , w, h] = (/viewBox="([^"]+)"/.exec(open)?.[1] ?? "").split(/\s+/).map(Number);
    if (!w || !h) throw new Error(`logos/${type}/${slug}.svg has no viewBox`);
    const body = svg
      .slice(open.length)
      .replace(/<\/svg>\s*$/, "")
      // SVG 2 `href` works everywhere the packages run and needs no xmlns:xlink on the <svg>.
      .replace(/xlink:href=/g, "href=");
    return { width: w, height: h, body };
  };
  return { manifest, art };
}

/** Parses the SVG the extractor writes (elements and attributes, no text) into [tag, attrs, children]. */
export function parseBody(body: string): Node[] {
  const out: Node[] = [];
  const stack: Node[][] = [out];
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)([^>]*?)(\/?)>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(body))) {
    const [, closing, tag, rawAttrs, selfClosing] = m;
    if (closing) {
      stack.pop();
      continue;
    }
    const attrs: Record<string, string> = {};
    for (const a of rawAttrs.matchAll(/([a-zA-Z][a-zA-Z0-9:-]*)="([^"]*)"/g)) attrs[a[1]] = a[2];
    const node: Node = [tag, attrs];
    stack[stack.length - 1].push(node);
    if (!selfClosing) {
      node[2] = [];
      stack.push(node[2]);
    }
  }
  return out;
}

const camel = (s: string) => s.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

/** Attribute names and style the way React (and react-native-svg) want them: strokeWidth, style objects. */
export function reactNodes(nodes: Node[]): unknown[] {
  return nodes.map(([tag, attrs, children]) => {
    const out: Record<string, unknown> = {};
    for (const k in attrs) {
      if (k === "style") {
        const style: Record<string, string> = {};
        for (const decl of attrs[k].split(";")) {
          const [p, v] = decl.split(":").map((s) => s.trim());
          if (p && v) style[camel(p)] = v;
        }
        out.style = style;
      } else out[k.startsWith("data-") || k.startsWith("aria-") ? k : camel(k)] = attrs[k];
    }
    return children ? [tag, out, reactNodes(children)] : [tag, out];
  });
}

/** GithubLogo (components) */
export function componentName(slug: string) {
  return slug.split("-").map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join("") + "Logo";
}

/** githubLogo (data) */
export function dataName(slug: string) {
  return slug.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase()) + "Logo";
}

// ---------------------------------------------------------------- shared output

export const write = (file: string, text: string) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
};

/** Empties dist and copies the license next to it. */
export function fresh(outDir: string) {
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  fs.copyFileSync(path.join(root, "packages/LICENSE"), path.join(outDir, "..", "LICENSE"));
}

/** logos.json: the manifest fields a developer needs, plus the export names of this package. */
export function writeMeta(outDir: string, exportName: (slug: string) => string) {
  const { manifest } = loadLogos();
  const meta = manifest.map((l) => ({
    name: l.name,
    slug: l.slug,
    category: l.category,
    ...(l.group ? { group: l.group } : {}),
    types: l.types,
    mono: l.mono,
    ...(l.website ? { website: l.website } : {}),
    export: exportName(l.slug),
  }));
  write(path.join(outDir, "logos.json"), JSON.stringify(meta));
}

export const docComment = (l: Entry) => `/** ${l.name} (${l.types.join(", ")}) — ${SITE_URL}/logos/${l.slug} */`;

/** The [width, height, nodes] per type that the component packages store. */
export function artNodes(l: Entry, art: (t: LogoType, s: string) => Art, convert: (n: Node[]) => unknown = (n) => n) {
  const out: Record<string, unknown> = {};
  for (const t of l.types) {
    const a = art(t, l.slug);
    out[t] = [a.width, a.height, convert(parseBody(a.body))];
  }
  return out;
}

/** The runtime rules every package shares, as JavaScript source (no imports). */
export const RUNTIME_RULES = `/** The art for the asked type, or the type the brand has. */
function pick(art, type) {
  return art[type] || art.icon || art.wordmark;
}

/** Width for a height, keeping the logo's proportions. Lengths such as "2em" leave the width to the browser. */
function widthFor(size, w, h) {
  return typeof size === "number" ? Math.round((size * w * 100) / h) / 100 : undefined;
}

/** Makes ids unique per rendered logo, so several logos (or the same logo twice) can share a page. */
function scope(name, value, prefix) {
  if (name === "id") return prefix + value;
  if (typeof value !== "string") return value;
  if (value.startsWith("url(#")) return "url(#" + prefix + value.slice(5);
  if ((name === "href" || name === "xlinkHref") && value.charAt(0) === "#") return "#" + prefix + value.slice(1);
  return value;
}

/** In mono, every fill and stroke follows the text color. */
function paint(name, value, mono) {
  return mono && (name === "fill" || name === "stroke") && value !== "none" ? "currentColor" : value;
}
`;

// ---------------------------------------------------------------- @liteds/logos (core)

const HELPERS_ESM = `const SVG_NS = "http://www.w3.org/2000/svg";
let counter = 0;

const escape = (value) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/**
 * Returns the logo as SVG markup.
 * Options: type ("icon" by default, or "wordmark"; falls back to the type the brand has), size (the height, default
 * 32), mono (one color, currentColor, for logos that allow it), title (accessible name, the brand name by default;
 * "" makes the logo decorative) and className. Ids are made unique per call, so a logo can repeat on a page.
 */
export function toSvg(logo, options = {}) {
  const { type = "icon", size = 32, mono = false, title = logo.name, className } = options;
  const art = logo[type] || logo.icon || logo.wordmark;
  const prefix = "ll" + (++counter).toString(36) + "-";
  let body = art.body
    .replace(/ id="([^"]+)"/g, ' id="' + prefix + '$1"')
    .replace(/url\\(#/g, "url(#" + prefix)
    .replace(/ href="#/g, ' href="#' + prefix);
  if (mono && logo.mono) body = body.replace(/ (fill|stroke)="(?!none")[^"]*"/g, ' $1="currentColor"');
  const attrs = ['xmlns="' + SVG_NS + '"'];
  if (typeof size === "number") attrs.push('width="' + Math.round((size * art.width * 100) / art.height) / 100 + '"');
  attrs.push('height="' + escape(size) + '"', 'viewBox="0 0 ' + art.width + " " + art.height + '"', 'fill="none"');
  if (className) attrs.push('class="' + escape(className) + '"');
  attrs.push(title ? 'role="img"' : 'aria-hidden="true"', 'focusable="false"');
  return "<svg " + attrs.join(" ") + ">" + (title ? "<title>" + escape(title) + "</title>" : "") + body + "</svg>";
}

/** Returns the logo as an SVG element (browser only). Same options as toSvg. */
export function createSvgElement(logo, options = {}) {
  const template = document.createElement("template");
  template.innerHTML = toSvg(logo, options);
  return template.content.firstElementChild;
}
`;

const HELPERS_DTS = `export type LiteLogoType = "icon" | "wordmark";

/** One logo type: its viewBox size and the SVG markup inside the <svg>. */
export interface LiteLogoArt {
  width: number;
  height: number;
  body: string;
}

/** Data for one brand: every type it has. */
export interface LiteLogoData {
  /** The brand name as the trademark is written, e.g. "GitHub". */
  name: string;
  slug: string;
  /** Whether the logo has a one-color version. */
  mono: boolean;
  icon?: LiteLogoArt;
  wordmark?: LiteLogoArt;
}

export interface ToSvgOptions {
  /** "icon" (default) or "wordmark". Falls back to the type the brand has. */
  type?: LiteLogoType;
  /** Height (number or CSS length). Default 32. A number also sets the width from the logo's proportions. */
  size?: number | string;
  /** One color (currentColor). Only for logos whose \`mono\` is true; other logos keep their colors. */
  mono?: boolean;
  /** Accessible name. Default: the brand name. "" makes the logo decorative (aria-hidden). */
  title?: string;
  /** Added as the class attribute. */
  className?: string;
}

export declare function toSvg(logo: LiteLogoData, options?: ToSvgOptions): string;
export declare function createSvgElement(logo: LiteLogoData, options?: ToSvgOptions): SVGSVGElement;
`;

/** Plain SVG files next to dist (`@liteds/logos/icon/github.svg`), for the CDN and bundlers that import files. */
function copySvgFiles(pkgDir: string) {
  for (const type of TYPES) {
    const dir = path.join(pkgDir, type);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.cpSync(path.join(root, "logos", type), dir, { recursive: true });
  }
}

export function buildCore(outDir = path.join(root, "packages/logos/dist")) {
  const { manifest, art } = loadLogos();
  fresh(outDir);
  write(path.join(outDir, "helpers.js"), HELPERS_ESM);
  write(
    path.join(outDir, "helpers.cjs"),
    `"use strict";\n${HELPERS_ESM.replace(/^export function (\w+)/gm, "function $1")}\nexports.toSvg = toSvg;\nexports.createSvgElement = createSvgElement;\n`,
  );
  write(path.join(outDir, "helpers.d.ts"), HELPERS_DTS);
  write(path.join(outDir, "helpers.d.cts"), HELPERS_DTS);

  const esm = ['export { toSvg, createSvgElement } from "./helpers.js";', ""];
  const cjs = ['"use strict";', 'const helpers = require("./helpers.cjs");', "exports.toSvg = helpers.toSvg;", "exports.createSvgElement = helpers.createSvgElement;", ""];
  const dts = ['import type { LiteLogoData } from "./helpers.js";', 'export { toSvg, createSvgElement } from "./helpers.js";', 'export type { LiteLogoType, LiteLogoArt, LiteLogoData, ToSvgOptions } from "./helpers.js";', ""];
  for (const l of manifest) {
    const data: Record<string, unknown> = { name: l.name, slug: l.slug, mono: l.mono };
    for (const t of l.types) data[t] = art(t, l.slug);
    const name = dataName(l.slug);
    esm.push(docComment(l), `export const ${name} = ${JSON.stringify(data)};`);
    cjs.push(`exports.${name} = ${JSON.stringify(data)};`);
    dts.push(docComment(l), `export declare const ${name}: LiteLogoData;`);
  }
  write(path.join(outDir, "index.js"), esm.join("\n") + "\n");
  write(path.join(outDir, "index.cjs"), cjs.join("\n") + "\n");
  write(path.join(outDir, "index.d.ts"), dts.join("\n") + "\n");
  write(path.join(outDir, "index.d.cts"), dts.join("\n").replace(/"\.\/helpers\.js"/g, '"./helpers.cjs"') + "\n");
  writeMeta(outDir, dataName);
  copySvgFiles(path.join(outDir, ".."));
  return { logos: manifest.length, exports: manifest.length };
}

// ---------------------------------------------------------------- @liteds/logos-react

const CREATE_LOGO_ESM = `import { createElement, forwardRef, useId } from "react";

const SVG_NS = "http://www.w3.org/2000/svg";

${RUNTIME_RULES}
function render(nodes, prefix, mono, key) {
  return nodes.map(([tag, attrs, children], i) => {
    const props = { key: key + i };
    for (const name in attrs) props[name] = paint(name, scope(name, attrs[name], prefix), mono);
    return createElement(tag, props, children ? render(children, prefix, mono, key + i + "-") : undefined);
  });
}

/**
 * Creates a Lite Logos React component from parsed SVG nodes for each type the brand has.
 * Props: type ("icon" default, or "wordmark"), size (the height, default 32), mono (one color, for logos that allow
 * it), title (the brand name by default; "" makes the logo decorative), plus any SVG attribute.
 */
export function createLogo(displayName, name, art, canMono) {
  const Logo = forwardRef(function LiteLogo({ type = "icon", size = 32, mono = false, title = name, children, ...rest }, ref) {
    const prefix = "ll" + useId().replace(/[^a-zA-Z0-9_-]/g, "") + "-";
    const [w, h, nodes] = pick(art, type);
    return createElement(
      "svg",
      {
        ref,
        xmlns: SVG_NS,
        width: widthFor(size, w, h),
        height: size,
        viewBox: "0 0 " + w + " " + h,
        fill: "none",
        role: title ? "img" : undefined,
        "aria-hidden": title ? undefined : true,
        focusable: "false",
        ...rest,
      },
      title ? createElement("title", null, title) : null,
      render(nodes, prefix, mono && canMono, ""),
      children,
    );
  });
  Logo.displayName = displayName;
  return Logo;
}
`;

const CREATE_LOGO_DTS = `import type { ForwardRefExoticComponent, RefAttributes, SVGProps } from "react";

export type LiteLogoType = "icon" | "wordmark";

export interface LiteLogoProps extends Omit<SVGProps<SVGSVGElement>, "ref" | "type"> {
  /** "icon" (default) or "wordmark". Falls back to the type the brand has. */
  type?: LiteLogoType;
  /** Height (number or CSS length). Default 32. A number also sets the width from the logo's proportions. */
  size?: number | string;
  /** One color (currentColor). Only for logos that have a mono version (see logos.json); others keep their colors. */
  mono?: boolean;
  /** Accessible name. Default: the brand name. "" makes the logo decorative (aria-hidden). */
  title?: string;
}

export type LiteLogo = ForwardRefExoticComponent<LiteLogoProps & RefAttributes<SVGSVGElement>>;

export type LogoNode = [tag: string, attrs: Record<string, unknown>, children?: LogoNode[]];
export type LogoArt = [width: number, height: number, nodes: LogoNode[]];

export declare function createLogo(displayName: string, name: string, art: Partial<Record<LiteLogoType, LogoArt>>, canMono: boolean): LiteLogo;
`;

/** ESM → CommonJS for the generated modules: createLogo is the only import. */
export function toCjs(esm: string, createFrom: string) {
  return (
    '"use strict";\n' +
    esm
      .replace(/^import \{ createLogo \} from "\.\/create-logo\.js";$/m, `const { createLogo } = require("${createFrom}");`)
      .replace(/^export const (\w+) = \/\*#__PURE__\*\/ /gm, "exports.$1 = ")
  );
}

export function buildReact(outDir = path.join(root, "packages/logos-react/dist")) {
  const { manifest, art } = loadLogos();
  fresh(outDir);
  write(path.join(outDir, "create-logo.js"), CREATE_LOGO_ESM);
  write(
    path.join(outDir, "create-logo.cjs"),
    '"use strict";\n' +
      CREATE_LOGO_ESM.replace('import { createElement, forwardRef, useId } from "react";', 'const { createElement, forwardRef, useId } = require("react");').replace(
        /^export function createLogo/m,
        "function createLogo",
      ) +
      "exports.createLogo = createLogo;\n",
  );
  write(path.join(outDir, "create-logo.d.ts"), CREATE_LOGO_DTS);
  write(path.join(outDir, "create-logo.d.cts"), CREATE_LOGO_DTS);

  // Every export is a pure call, so bundlers keep only the logos you import.
  const esm = ['import { createLogo } from "./create-logo.js";', "", 'export { createLogo } from "./create-logo.js";', ""];
  const dts = ['import type { LiteLogo } from "./create-logo.js";', 'export * from "./create-logo.js";', ""];
  for (const l of manifest) {
    const name = componentName(l.slug);
    esm.push(docComment(l), `export const ${name} = /*#__PURE__*/ createLogo("${name}", ${JSON.stringify(l.name)}, ${JSON.stringify(artNodes(l, art, reactNodes))}, ${l.mono});`);
    dts.push(docComment(l), `export declare const ${name}: LiteLogo;`);
  }
  const code = esm.join("\n") + "\n";
  write(path.join(outDir, "index.js"), code);
  write(
    path.join(outDir, "index.cjs"),
    toCjs(code, "./create-logo.cjs").replace('export { createLogo } from "./create-logo.js";', "exports.createLogo = createLogo;"),
  );
  write(path.join(outDir, "index.d.ts"), dts.join("\n") + "\n");
  write(path.join(outDir, "index.d.cts"), dts.join("\n").replace(/"\.\/create-logo\.js"/g, '"./create-logo.cjs"') + "\n");
  writeMeta(outDir, componentName);
  return { logos: manifest.length, exports: manifest.length };
}

if (require.main === module) {
  const core = buildCore();
  console.log(`@liteds/logos: ${core.logos} logos, ${core.exports} exports`);
  const react = buildReact();
  console.log(`@liteds/logos-react: ${react.logos} logos, ${react.exports} components`);
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { FRAMEWORKS } = require("./build-frameworks") as typeof import("./build-frameworks");
  for (const [name, build] of Object.entries(FRAMEWORKS)) {
    const r = build();
    console.log(`@liteds/logos-${name}: ${r.logos} logos, ${r.exports} exports`);
  }
}
