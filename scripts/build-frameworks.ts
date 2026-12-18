/**
 * Builds the framework packages from logos/ (the core and React packages are in build-package.ts):
 *
 *   @liteds/logos-vue           Vue 3 components (render functions)          GithubLogo …, createLogo
 *   @liteds/logos-react-native  React Native components (react-native-svg)   GithubLogo …, createLogo
 *   @liteds/logos-svelte        Svelte components (.svelte, Svelte 4 and 5)  GithubLogo …, Logo
 *   @liteds/logos-astro         Astro components (.astro)                    GithubLogo …
 *   @liteds/logos-angular       <lite-logo> standalone component + data      LiteLogoComponent, githubLogo …
 *
 * Same props everywhere: type, size (height, default 32), mono and title (the brand name by default). Every package
 * ships logos.json and TypeScript declarations. Run `npm run package:build`.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {
  type Entry,
  type Node,
  RUNTIME_RULES,
  SITE_URL,
  artNodes,
  componentName,
  dataName,
  docComment,
  fresh,
  loadLogos,
  reactNodes,
  root,
  toCjs,
  write,
  writeMeta,
} from "./build-package";

/* ------------------------------------------------------------------ JS component packages (Vue, React Native) */

type JsSpec = { createEsm: string; createCjs: string; createDts: string; nodes?: (nodes: Node[]) => unknown };

function buildJsComponents(outDir: string, spec: JsSpec) {
  const { manifest, art } = loadLogos();
  fresh(outDir);
  write(path.join(outDir, "create-logo.js"), spec.createEsm);
  write(path.join(outDir, "create-logo.cjs"), spec.createCjs);
  write(path.join(outDir, "create-logo.d.ts"), spec.createDts);
  write(path.join(outDir, "create-logo.d.cts"), spec.createDts);
  const esm = ['import { createLogo } from "./create-logo.js";', "", 'export { createLogo } from "./create-logo.js";', ""];
  const dts = ['import type { LiteLogo } from "./create-logo.js";', 'export * from "./create-logo.js";', ""];
  for (const l of manifest) {
    const name = componentName(l.slug);
    esm.push(docComment(l), `export const ${name} = /*#__PURE__*/ createLogo("${name}", ${JSON.stringify(l.name)}, ${JSON.stringify(artNodes(l, art, spec.nodes))}, ${l.mono});`);
    dts.push(docComment(l), `export declare const ${name}: LiteLogo;`);
  }
  const code = esm.join("\n") + "\n";
  write(path.join(outDir, "index.js"), code);
  write(path.join(outDir, "index.cjs"), toCjs(code, "./create-logo.cjs").replace('export { createLogo } from "./create-logo.js";', "exports.createLogo = createLogo;"));
  write(path.join(outDir, "index.d.ts"), dts.join("\n") + "\n");
  write(path.join(outDir, "index.d.cts"), dts.join("\n").replace(/"\.\/create-logo\.js"/g, '"./create-logo.cjs"') + "\n");
  writeMeta(outDir, componentName);
  return { logos: manifest.length, exports: manifest.length };
}

const esmToCjs = (esm: string, imports: [string, string][]) => {
  let out = esm;
  for (const [from, to] of imports) out = out.replace(from, to);
  return '"use strict";\n' + out.replace(/^export function createLogo/m, "function createLogo") + "exports.createLogo = createLogo;\n";
};

/* ------------------------------------------------------------------ Vue */

const VUE_CREATE = `import * as Vue from "vue";

const { defineComponent, h } = Vue;
const SVG_NS = "http://www.w3.org/2000/svg";
let counter = 0;

${RUNTIME_RULES}
function render(nodes, prefix, mono) {
  return nodes.map(([tag, attrs, children]) => {
    const props = {};
    for (const name in attrs) props[name] = paint(name, scope(name, attrs[name], prefix), mono);
    return h(tag, props, children ? render(children, prefix, mono) : undefined);
  });
}

/**
 * Creates a Lite Logos Vue component from parsed SVG nodes for each type the brand has.
 * Props: type ("icon" default, or "wordmark"), size (the height, default 32), mono (one color, for logos that allow
 * it), title (the brand name by default; "" makes the logo decorative). Other attributes pass through to the <svg>.
 */
export function createLogo(componentName, name, art, canMono) {
  return defineComponent({
    name: componentName,
    props: {
      type: { type: String, default: "icon" },
      size: { type: [Number, String], default: 32 },
      mono: { type: Boolean, default: false },
      title: { type: String, default: undefined },
    },
    setup(props, { slots }) {
      // useId (Vue 3.5+) keeps ids stable between server rendering and hydration.
      const id = typeof Vue.useId === "function" ? Vue.useId() : String(++counter);
      const prefix = "ll" + String(id).replace(/[^a-zA-Z0-9_-]/g, "") + "-";
      return () => {
        const [w, h2, nodes] = pick(art, props.type);
        const title = props.title === undefined ? name : props.title;
        return h(
          "svg",
          {
            xmlns: SVG_NS,
            width: widthFor(props.size, w, h2),
            height: props.size,
            viewBox: "0 0 " + w + " " + h2,
            fill: "none",
            role: title ? "img" : undefined,
            "aria-hidden": title ? undefined : "true",
            focusable: "false",
          },
          [title ? h("title", null, title) : null, ...render(nodes, prefix, props.mono && canMono), slots.default ? slots.default() : null],
        );
      };
    },
  });
}
`;

const VUE_DTS = `import type { DefineComponent } from "vue";

export type LiteLogoType = "icon" | "wordmark";

export interface LiteLogoProps {
  /** "icon" (default) or "wordmark". Falls back to the type the brand has. */
  type?: LiteLogoType;
  /** Height (number or CSS length). Default 32. A number also sets the width from the logo's proportions. */
  size?: number | string;
  /** One color (currentColor). Only for logos that have a mono version (see logos.json); others keep their colors. */
  mono?: boolean;
  /** Accessible name. Default: the brand name. "" makes the logo decorative (aria-hidden). */
  title?: string;
}

export type LiteLogo = DefineComponent<LiteLogoProps>;

export type LogoNode = [tag: string, attrs: Record<string, string>, children?: LogoNode[]];
export type LogoArt = [width: number, height: number, nodes: LogoNode[]];

export declare function createLogo(componentName: string, name: string, art: Partial<Record<LiteLogoType, LogoArt>>, canMono: boolean): LiteLogo;
`;

export function buildVue(outDir = path.join(root, "packages/logos-vue/dist")) {
  return buildJsComponents(outDir, {
    createEsm: VUE_CREATE,
    createCjs: esmToCjs(VUE_CREATE, [['import * as Vue from "vue";', 'const Vue = require("vue");']]),
    createDts: VUE_DTS,
  });
}

/* ------------------------------------------------------------------ React Native */

const RN_CREATE = `import { createElement, forwardRef, useId } from "react";
import * as RNSvg from "react-native-svg";

const Svg = RNSvg.default || RNSvg.Svg;

${RUNTIME_RULES}
/** linearGradient → LinearGradient … ; elements react-native-svg doesn't have are left out. */
const element = (tag) => RNSvg[tag.charAt(0).toUpperCase() + tag.slice(1)];

function render(nodes, prefix, mono, key) {
  const out = [];
  nodes.forEach(([tag, attrs, children], i) => {
    const Element = element(tag);
    if (!Element) return;
    const props = { key: key + i };
    for (const name in attrs) props[name] = paint(name, scope(name, attrs[name], prefix), mono);
    out.push(createElement(Element, props, children ? render(children, prefix, mono, key + i + "-") : undefined));
  });
  return out;
}

/**
 * Creates a Lite Logos React Native component from parsed SVG nodes for each type the brand has.
 * Props: type ("icon" default, or "wordmark"), size (the height, default 32), mono (one color, for logos that allow
 * it), title (accessible label, the brand name by default; "" makes the logo decorative), plus any Svg prop.
 */
export function createLogo(displayName, name, art, canMono) {
  const Logo = forwardRef(function LiteLogo({ type = "icon", size = 32, mono = false, title = name, children, ...rest }, ref) {
    const prefix = "ll" + useId().replace(/[^a-zA-Z0-9_-]/g, "") + "-";
    const [w, h, nodes] = pick(art, type);
    return createElement(
      Svg,
      {
        ref,
        width: widthFor(size, w, h),
        height: size,
        viewBox: "0 0 " + w + " " + h,
        fill: "none",
        accessible: !!title,
        accessibilityRole: title ? "image" : undefined,
        accessibilityLabel: title || undefined,
        ...rest,
      },
      render(nodes, prefix, mono && canMono, ""),
      children,
    );
  });
  Logo.displayName = displayName;
  return Logo;
}
`;

const RN_DTS = `import type { ForwardRefExoticComponent, RefAttributes } from "react";
import type { SvgProps } from "react-native-svg";

export type LiteLogoType = "icon" | "wordmark";

export interface LiteLogoProps extends Omit<SvgProps, "type"> {
  /** "icon" (default) or "wordmark". Falls back to the type the brand has. */
  type?: LiteLogoType;
  /** Height in points. Default 32. The width follows the logo's proportions. */
  size?: number;
  /** One color (currentColor). Only for logos that have a mono version (see logos.json); others keep their colors. */
  mono?: boolean;
  /** Accessible label. Default: the brand name. "" makes the logo decorative. */
  title?: string;
}

export type LiteLogo = ForwardRefExoticComponent<LiteLogoProps & RefAttributes<unknown>>;

export type LogoNode = [tag: string, attrs: Record<string, unknown>, children?: LogoNode[]];
export type LogoArt = [width: number, height: number, nodes: LogoNode[]];

export declare function createLogo(displayName: string, name: string, art: Partial<Record<LiteLogoType, LogoArt>>, canMono: boolean): LiteLogo;
`;

/** react-native-svg takes mask-type as a prop and has no blend modes or CSS style on shapes. */
function nativeNodes(nodes: Node[]): unknown {
  return (reactNodes(nodes) as [string, Record<string, unknown>, unknown[]?][]).map(function fix([tag, attrs, children]): unknown {
    const { style, ...rest } = attrs as { style?: Record<string, string> } & Record<string, unknown>;
    if (style?.maskType) rest.maskType = style.maskType;
    return children ? [tag, rest, (children as [string, Record<string, unknown>, unknown[]?][]).map(fix)] : [tag, rest];
  });
}

export function buildReactNative(outDir = path.join(root, "packages/logos-react-native/dist")) {
  return buildJsComponents(outDir, {
    createEsm: RN_CREATE,
    createCjs: esmToCjs(RN_CREATE, [
      ['import { createElement, forwardRef, useId } from "react";', 'const { createElement, forwardRef, useId } = require("react");'],
      ['import * as RNSvg from "react-native-svg";', 'const RNSvg = require("react-native-svg");'],
    ]),
    createDts: RN_DTS,
    nodes: nativeNodes,
  });
}

/* ------------------------------------------------------------------ shared by Svelte, Astro and Angular */

/** Art with SVG markup (not parsed): { icon: { width, height, body } }. */
function artMarkup(l: Entry, art: ReturnType<typeof loadLogos>["art"]) {
  return Object.fromEntries(l.types.map((t) => [t, art(t, l.slug)]));
}

/** Markup with unique ids and, in mono, currentColor paint (the same rules as the core's toSvg). */
const MARKUP_RULES = `(body, prefix, mono) => {
  let out = body.replace(/ id="([^"]+)"/g, ' id="' + prefix + '$1"').replace(/url\\(#/g, "url(#" + prefix).replace(/ href="#/g, ' href="#' + prefix);
  if (mono) out = out.replace(/ (fill|stroke)="(?!none")[^"]*"/g, ' $1="currentColor"');
  return out;
}`;

const LOGO_PROPS_DOC = `  /** "icon" (default) or "wordmark". Falls back to the type the brand has. */
  type?: "icon" | "wordmark";
  /** Height (number or CSS length). Default 32. A number also sets the width from the logo's proportions. */
  size?: number | string;
  /** One color (currentColor). Only for logos that have a mono version (see logos.json); others keep their colors. */
  mono?: boolean;
  /** Accessible name. Default: the brand name. "" makes the logo decorative (aria-hidden). */
  title?: string;`;

/* ------------------------------------------------------------------ Svelte */

const SVELTE_LOGO = `<script context="module">
  let counter = 0;
  const markup = ${MARKUP_RULES};
</script>

<script>
  /** "icon" (default) or "wordmark". Falls back to the type the brand has. */
  export let type = "icon";
  /** Height (number or CSS length). Default 32. A number also sets the width from the logo's proportions. */
  export let size = 32;
  /** One color (currentColor), for logos that have a mono version. */
  export let mono = false;
  /** Accessible name. Default: the brand name. "" makes the logo decorative (aria-hidden). */
  export let title = undefined;
  /** The brand name (set by each logo component). */
  export let name = "";
  /** The art for each type the brand has (set by each logo component). */
  export let art = {};
  /** Whether the logo has a mono version (set by each logo component). */
  export let canMono = false;
  // Ids unique to this rendered logo, so several logos can share a page.
  const prefix = "ll" + (++counter).toString(36) + "-";
  $: a = art[type] || art.icon || art.wordmark;
  $: label = title === undefined ? name : title;
  $: width = typeof size === "number" ? Math.round((size * a.width * 100) / a.height) / 100 : undefined;
  $: html = markup(a.body, prefix, mono && canMono);
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  {width}
  height={size}
  viewBox="0 0 {a.width} {a.height}"
  fill="none"
  role={label ? "img" : undefined}
  aria-hidden={label ? undefined : "true"}
  focusable="false"
  {...$$restProps}
>{#if label}<title>{label}</title>{/if}{@html html}<slot /></svg>
`;

const SVELTE_DTS = `import type { SvelteComponent } from "svelte";

export interface LiteLogoProps {
${LOGO_PROPS_DOC}
  /** Any other SVG attribute (class, style, aria-*). */
  [attribute: string]: unknown;
}

export declare class LiteLogo extends SvelteComponent<LiteLogoProps> {}
`;

export function buildSvelte(outDir = path.join(root, "packages/logos-svelte/dist")) {
  const { manifest, art } = loadLogos();
  fresh(outDir);
  write(path.join(outDir, "Logo.svelte"), SVELTE_LOGO);
  write(path.join(outDir, "types.d.ts"), SVELTE_DTS);
  const esm = ['export { default as Logo } from "./Logo.svelte";'];
  const dts = ['import type { LiteLogo } from "./types.js";', 'export type { LiteLogo, LiteLogoProps } from "./types.js";', "/** Low-level logo: pass name, art and canMono. */", "export declare const Logo: typeof LiteLogo;"];
  for (const l of manifest) {
    const name = componentName(l.slug);
    write(
      path.join(outDir, "logos", `${name}.svelte`),
      `<!-- ${l.name} — ${SITE_URL}/logos/${l.slug} -->\n<script>\n  import Logo from "../Logo.svelte";\n</script>\n\n<Logo {...$$props} name={${JSON.stringify(l.name)}} canMono={${l.mono}} art={${JSON.stringify(artMarkup(l, art))}}><slot /></Logo>\n`,
    );
    esm.push(`export { default as ${name} } from "./logos/${name}.svelte";`);
    dts.push(docComment(l), `export declare const ${name}: typeof LiteLogo;`);
  }
  write(path.join(outDir, "index.js"), esm.join("\n") + "\n");
  write(path.join(outDir, "index.d.ts"), dts.join("\n") + "\n");
  writeMeta(outDir, componentName);
  return { logos: manifest.length, exports: manifest.length };
}

/* ------------------------------------------------------------------ Astro */

const ASTRO_LOGO = `---
/**
 * Lite Logos for Astro. Props: type ("icon" default, or "wordmark"), size (the height, default 32), mono (one color,
 * for logos that allow it), title (the brand name by default; "" makes the logo decorative), plus any SVG attribute.
 * Logos render to plain SVG on the server: no client JavaScript.
 */
interface Props {
${LOGO_PROPS_DOC}
  /** Set by each logo component. */
  name: string;
  art: Record<string, { width: number; height: number; body: string }>;
  canMono: boolean;
  [attribute: string]: unknown;
}
const markup = ${MARKUP_RULES};
const { type = "icon", size = 32, mono = false, title, name, art, canMono, ...rest } = Astro.props;
const a = art[type] || art.icon || art.wordmark;
const label = title === undefined ? name : title;
const width = typeof size === "number" ? Math.round((size * a.width * 100) / a.height) / 100 : undefined;
// Ids unique to this rendered logo, so several logos can share a page.
const html = markup(a.body, "ll" + Math.random().toString(36).slice(2, 8) + "-", mono && canMono);
---

<svg
  xmlns="http://www.w3.org/2000/svg"
  width={width}
  height={size}
  viewBox={"0 0 " + a.width + " " + a.height}
  fill="none"
  role={label ? "img" : undefined}
  aria-hidden={label ? undefined : "true"}
  focusable="false"
  {...rest}
>{label && <title>{label}</title>}<Fragment set:html={html} /><slot /></svg>
`;

const ASTRO_DTS = `export interface LiteLogoProps {
${LOGO_PROPS_DOC}
  /** Any other SVG attribute (class, style, aria-*). */
  [attribute: string]: unknown;
}

/** An Astro component that renders one Lite Logo. */
export type LiteLogo = (props: LiteLogoProps) => unknown;
`;

export function buildAstro(outDir = path.join(root, "packages/logos-astro/dist")) {
  const { manifest, art } = loadLogos();
  fresh(outDir);
  write(path.join(outDir, "Logo.astro"), ASTRO_LOGO);
  write(path.join(outDir, "types.d.ts"), ASTRO_DTS);
  const esm: string[] = [];
  const dts = ['import type { LiteLogo } from "./types.js";', 'export type { LiteLogo, LiteLogoProps } from "./types.js";'];
  for (const l of manifest) {
    const name = componentName(l.slug);
    write(
      path.join(outDir, "logos", `${name}.astro`),
      `---\n// ${l.name} — ${SITE_URL}/logos/${l.slug}\nimport Logo from "../Logo.astro";\nconst art = ${JSON.stringify(artMarkup(l, art))};\n---\n\n<Logo {...Astro.props} name={${JSON.stringify(l.name)}} canMono={${l.mono}} art={art}><slot /></Logo>\n`,
    );
    esm.push(`export { default as ${name} } from "./logos/${name}.astro";`);
    dts.push(docComment(l), `export declare const ${name}: LiteLogo;`);
  }
  write(path.join(outDir, "index.js"), esm.join("\n") + "\n");
  write(path.join(outDir, "index.d.ts"), dts.join("\n") + "\n");
  writeMeta(outDir, componentName);
  return { logos: manifest.length, exports: manifest.length };
}

/* ------------------------------------------------------------------ Angular */

const ANGULAR_COMPONENT = `import { ChangeDetectionStrategy, Component, ElementRef, Input, OnChanges, Renderer2 } from "@angular/core";

/** One logo type: its viewBox size and the SVG markup inside the <svg>. */
export interface LiteLogoArt {
  width: number;
  height: number;
  body: string;
}

/** Data for one brand, e.g. githubLogo from @liteds/logos-angular. */
export interface LiteLogoData {
  name: string;
  slug: string;
  mono: boolean;
  icon?: LiteLogoArt;
  wordmark?: LiteLogoArt;
}

const SVG_NS = "http://www.w3.org/2000/svg";
let counter = 0;

const escape = (value: unknown) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const markup: (body: string, prefix: string, mono: boolean) => string = ${MARKUP_RULES};

/**
 * Renders one Lite Logo: <lite-logo [logo]="githubLogo" type="wordmark" [size]="32" />.
 * The accessible name is the brand name; title="" makes the logo decorative (aria-hidden).
 */
@Component({
  selector: "lite-logo",
  standalone: true,
  template: "",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: "display: inline-flex; line-height: 0" },
})
export class LiteLogoComponent implements OnChanges {
  /** Logo data, e.g. githubLogo from @liteds/logos-angular. */
  @Input({ required: true }) logo!: LiteLogoData;
  /** "icon" (default) or "wordmark". Falls back to the type the brand has. */
  @Input() type: "icon" | "wordmark" = "icon";
  /** Height (number or CSS length). Default 32. A number also sets the width from the logo's proportions. */
  @Input() size: number | string = 32;
  /** One color (currentColor). Only for logos whose mono is true; others keep their colors. */
  @Input() mono = false;
  /** Accessible name. Default: the brand name. "" makes the logo decorative (aria-hidden). */
  @Input() title?: string;

  // Ids unique to this rendered logo, so several logos can share a page.
  private readonly prefix = "ll" + (++counter).toString(36) + "-";

  constructor(
    private readonly el: ElementRef<HTMLElement>,
    private readonly renderer: Renderer2,
  ) {}

  ngOnChanges(): void {
    const art = (this.logo[this.type] || this.logo.icon || this.logo.wordmark) as LiteLogoArt;
    const label = this.title === undefined ? this.logo.name : this.title;
    const width = typeof this.size === "number" ? ' width="' + Math.round((this.size * art.width * 100) / art.height) / 100 + '"' : "";
    const svg =
      '<svg xmlns="' + SVG_NS + '"' + width + ' height="' + escape(this.size) + '" viewBox="0 0 ' + art.width + " " + art.height + '" fill="none" ' +
      (label ? 'role="img"' : 'aria-hidden="true"') + ' focusable="false">' +
      (label ? "<title>" + escape(label) + "</title>" : "") +
      markup(art.body, this.prefix, this.mono && this.logo.mono) +
      "</svg>";
    this.renderer.setProperty(this.el.nativeElement, "innerHTML", svg);
  }
}
`;

export function buildAngular(outDir = path.join(root, "packages/logos-angular/dist")) {
  const { manifest, art } = loadLogos();
  fresh(outDir);
  // 1. Compile the component in Angular's partial mode (linked by the app's Angular CLI, any version ≥ the minimum).
  const src = path.join(outDir, "..", ".build");
  fs.rmSync(src, { recursive: true, force: true });
  write(path.join(src, "lite-logo.component.ts"), ANGULAR_COMPONENT);
  write(
    path.join(src, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        target: "ES2022",
        module: "ES2022",
        moduleResolution: "bundler",
        declaration: true,
        strict: true,
        skipLibCheck: true,
        useDefineForClassFields: false,
        lib: ["ES2022", "DOM"],
        outDir: path.relative(src, outDir),
        rootDir: ".",
        typeRoots: [],
        types: [],
      },
      files: ["lite-logo.component.ts"],
      angularCompilerOptions: { compilationMode: "partial", strictTemplates: true, enableI18nLegacyMessageIdFormat: false },
    }),
  );
  execFileSync(process.execPath, [path.join(root, "node_modules/@angular/compiler-cli/bundles/src/bin/ngc.js"), "-p", path.join(src, "tsconfig.json")], {
    stdio: "inherit",
    cwd: root,
  });
  fs.rmSync(src, { recursive: true, force: true });
  // 2. Logo data, the same objects as the @liteds/logos core package (githubLogo …).
  const esm = ['export { LiteLogoComponent } from "./lite-logo.component.js";'];
  const dts = ['import type { LiteLogoData } from "./lite-logo.component.js";', 'export { LiteLogoComponent } from "./lite-logo.component.js";', 'export type { LiteLogoArt, LiteLogoData } from "./lite-logo.component.js";'];
  for (const l of manifest) {
    const name = dataName(l.slug);
    esm.push(docComment(l), `export const ${name} = ${JSON.stringify({ name: l.name, slug: l.slug, mono: l.mono, ...artMarkup(l, art) })};`);
    dts.push(docComment(l), `export declare const ${name}: LiteLogoData;`);
  }
  write(path.join(outDir, "index.js"), esm.join("\n") + "\n");
  write(path.join(outDir, "index.d.ts"), dts.join("\n") + "\n");
  writeMeta(outDir, dataName);
  return { logos: manifest.length, exports: manifest.length };
}

export const FRAMEWORKS = { vue: buildVue, "react-native": buildReactNative, svelte: buildSvelte, astro: buildAstro, angular: buildAngular };
