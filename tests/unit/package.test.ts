import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { buildCore, buildReact, componentName, dataName, parseBody, reactNodes } from "../../scripts/build-package";

// Built inside node_modules so the generated files resolve "react" like a real install.
const root = path.resolve(__dirname, "../..");
const cache = path.join(root, "node_modules/.cache");
const manifest: { slug: string; mono: boolean; types: string[] }[] = JSON.parse(fs.readFileSync(path.join(root, "logos/manifest.json"), "utf8"));
const BRANDS = manifest.length;
const ids = (html: string) => [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
const paths = (svg: string) => [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
const source = (type: string, slug: string) => fs.readFileSync(path.join(root, "logos", type, `${slug}.svg`), "utf8");

function typecheck(file: string, code: string, extra: ts.CompilerOptions = {}) {
  fs.writeFileSync(file, code);
  const program = ts.createProgram([file], {
    strict: true,
    noEmit: true,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022,
    lib: ["lib.es2022.d.ts", "lib.dom.d.ts"],
    skipLibCheck: true,
    types: [],
    ...extra,
  });
  return ts.getPreEmitDiagnostics(program).map((d) => ts.flattenDiagnosticMessageText(d.messageText, "\n"));
}

describe("package helpers", () => {
  it("names exports from the slug, as the manifest's code does", () => {
    expect(componentName("github")).toBe("GithubLogo");
    expect(componentName("google-gemini")).toBe("GoogleGeminiLogo");
    expect(dataName("google-gemini")).toBe("googleGeminiLogo");
    const codes = JSON.parse(fs.readFileSync(path.join(root, "logos/manifest.json"), "utf8")) as { slug: string; code: string }[];
    for (const l of codes) expect(componentName(l.slug)).toBe(l.code);
  });

  it("keeps attributes with digits in their name, like the ends of a linear gradient", () => {
    expect(parseBody('<linearGradient id="a" x1="1" y1="2" x2="3" y2="4"/>')).toEqual([["linearGradient", { id: "a", x1: "1", y1: "2", x2: "3", y2: "4" }]]);
  });

  it("parses SVG into nodes and renames attributes for React", () => {
    const nodes = parseBody('<path d="M0 0" fill-rule="evenodd" stop-color="#fff"/><mask style="mask-type:luminance"><g/></mask>');
    expect(nodes).toEqual([
      ["path", { d: "M0 0", "fill-rule": "evenodd", "stop-color": "#fff" }],
      ["mask", { style: "mask-type:luminance" }, [["g", {}]]],
    ]);
    expect(reactNodes(nodes)).toEqual([
      ["path", { d: "M0 0", fillRule: "evenodd", stopColor: "#fff" }],
      ["mask", { style: { maskType: "luminance" } }, [["g", {}]]],
    ]);
  });
});

describe("npm package @liteds/logos (core)", () => {
  const pkg = path.join(cache, "lite-logos-core-test");
  const dist = path.join(pkg, "dist");
  type Data = { name: string; mono: boolean; icon?: { body: string }; wordmark?: { body: string } };
  let core: Record<string, Data> & { toSvg: (logo: Data, o?: object) => string };

  beforeAll(async () => {
    buildCore(dist);
    core = (await import(pathToFileURL(path.join(dist, "index.js")).href)) as typeof core;
  }, 120_000);

  it("exports one data object per brand, plus toSvg and createSvgElement", () => {
    const names = Object.keys(core).filter((k) => k.endsWith("Logo"));
    expect(names).toHaveLength(BRANDS);
    expect(typeof core.toSvg).toBe("function");
    expect(typeof core.createSvgElement).toBe("function");
    expect(core.githubLogo.name).toBe("GitHub");
  });

  it("turns data into the logo's SVG, as the icon or the wordmark", () => {
    const icon = core.toSvg(core.githubLogo);
    expect(paths(icon)).toEqual(paths(source("icon", "github")));
    expect(icon).toContain('height="32"');
    expect(icon).toContain('width="32"');
    expect(icon).toContain('viewBox="0 0 48 48"');
    expect(icon).toContain('role="img"');
    expect(icon).toContain("<title>GitHub</title>");
    const word = core.toSvg(core.githubLogo, { type: "wordmark", size: 64, title: "", className: "x" });
    expect(paths(word)).toEqual(paths(source("wordmark", "github")));
    expect(word).toContain('height="64"');
    expect(word).toContain('aria-hidden="true"');
    expect(word).toContain('class="x"');
    expect(word).not.toContain("<title>");
    expect(core.toSvg(core.githubLogo, { size: "2em" })).not.toContain("width=");
  });

  it("falls back to the type the brand has", () => {
    const only = manifest.find((l) => l.types.length === 1 && l.types[0] === "wordmark")!;
    const data = core[dataName(only.slug)];
    expect(paths(core.toSvg(data))).toEqual(paths(source("wordmark", only.slug)));
  });

  it("recolors only logos that have a mono version", () => {
    const mono = manifest.find((l) => l.mono)!;
    const svg = core.toSvg(core[dataName(mono.slug)], { mono: true });
    expect(svg).toMatch(/fill="currentColor"/);
    expect(svg.replace(/<svg[^>]*>/, "")).not.toMatch(/ (fill|stroke)="(?!currentColor|none)/);
    const colorful = manifest.find((l) => !l.mono)!;
    const strip = (svg: string) => svg.replace(/ll[0-9a-z]+-/g, "");
    expect(strip(core.toSvg(core[dataName(colorful.slug)], { mono: true }))).toBe(strip(core.toSvg(core[dataName(colorful.slug)])));
  });

  it("gives every call unique ids", () => {
    const withIds = manifest.find((l) => / id="/.test(source(l.types[0], l.slug)))!;
    const data = core[dataName(withIds.slug)];
    const a = ids(core.toSvg(data, { type: withIds.types[0] }));
    const b = ids(core.toSvg(data, { type: withIds.types[0] }));
    expect(a.length).toBeGreaterThan(0);
    expect(a.filter((id) => b.includes(id))).toEqual([]);
  });

  it("ships logos.json and every SVG file", () => {
    const meta = JSON.parse(fs.readFileSync(path.join(dist, "logos.json"), "utf8")) as { slug: string; export: string }[];
    expect(meta).toHaveLength(BRANDS);
    expect(meta.find((m) => m.slug === "github")?.export).toBe("githubLogo");
    expect(fs.readFileSync(path.join(pkg, "icon/github.svg"), "utf8")).toBe(source("icon", "github"));
    expect(fs.readdirSync(path.join(pkg, "icon")).length + fs.readdirSync(path.join(pkg, "wordmark")).length).toBe(2516);
  });

  it("works with require() and TypeScript", () => {
    const req = createRequire(path.join(dist, "x.cjs"));
    const cjs = req("./index.cjs");
    expect(cjs.toSvg(cjs.githubLogo)).toContain("<title>GitHub</title>");
    expect(typeof cjs.githubLogo.icon.body).toBe("string");
    const errors = typecheck(
      path.join(pkg, "usage.ts"),
      `import { githubLogo, toSvg, type ToSvgOptions } from "./dist/index.js";
const o: ToSvgOptions = { type: "wordmark", size: 24, mono: true, title: "" };
export const svg: string = toSvg(githubLogo, o);
// @ts-expect-error wrong type
toSvg(githubLogo, { type: "symbol" });
`,
    );
    expect(errors).toEqual([]);
  });
});

describe("npm package @liteds/logos-react", () => {
  const pkg = path.join(cache, "lite-logos-react-test");
  const dist = path.join(pkg, "dist");
  type Mod = Record<string, (props?: object) => unknown>;
  let esm: Mod;

  beforeAll(async () => {
    buildReact(dist);
    esm = (await import(pathToFileURL(path.join(dist, "index.js")).href)) as Mod;
  }, 120_000);

  const render = (name: string, props: object = {}) => renderToStaticMarkup(createElement(esm[name] as never, props));

  it("exports one component per brand plus createLogo", () => {
    const names = Object.keys(esm).filter((k) => k.endsWith("Logo") && k !== "createLogo");
    expect(names).toHaveLength(BRANDS);
    expect(typeof esm.createLogo).toBe("function");
  });

  it("renders exactly the logo's artwork, as icon or wordmark", () => {
    expect(paths(render("GithubLogo"))).toEqual(paths(source("icon", "github")));
    expect(paths(render("GithubLogo", { type: "wordmark" }))).toEqual(paths(source("wordmark", "github")));
  });

  it("is named by the brand, decorative with an empty title, and sizes by height", () => {
    const plain = render("GithubLogo");
    expect(plain).toContain('role="img"');
    expect(plain).toContain("<title>GitHub</title>");
    expect(plain).toContain('height="32"');
    const deco = render("GithubLogo", { title: "", size: 48, className: "x" });
    expect(deco).toContain('aria-hidden="true"');
    expect(deco).not.toContain("<title>");
    expect(deco).toContain('height="48"');
    expect(deco).toContain('class="x"');
    expect(render("GithubLogo", { type: "wordmark", size: 16 })).toMatch(/width="[\d.]+" height="16"/);
  });

  it("renders every kind of logo with valid attributes and no React warnings", () => {
    const kinds = ["filter", "mask", "linearGradient", "radialGradient", "image", "pattern", "use"].map(
      (tag) => manifest.find((l) => source(l.types[0], l.slug).includes(`<${tag}`))!,
    );
    const warnings = vi.spyOn(console, "error").mockImplementation(() => {});
    for (const l of kinds) {
      const html = render(componentName(l.slug), { type: l.types[0] });
      expect(paths(html)).toEqual(paths(source(l.types[0], l.slug)));
      expect(html).not.toMatch(/ (stopColor|fillRule|clipRule|stopOpacity|floodOpacity)=/);
    }
    expect(warnings).not.toHaveBeenCalled();
    warnings.mockRestore();
  });

  it("makes ids unique per rendered logo", () => {
    const withIds = manifest.find((l) => / id="/.test(source(l.types[0], l.slug)))!;
    const C = esm[componentName(withIds.slug)];
    const html = renderToStaticMarkup(createElement(Fragment, null, createElement(C as never, { type: withIds.types[0] }), createElement(C as never, { type: withIds.types[0] })));
    const all = ids(html);
    expect(new Set(all).size).toBe(all.length);
    for (const id of all) expect(html).toMatch(new RegExp(`url\\(#${id}\\)|href="#${id}"`));
  });

  it("recolors mono logos with currentColor", () => {
    const mono = manifest.find((l) => l.mono)!;
    const html = render(componentName(mono.slug), { mono: true, type: mono.types[0] });
    expect(html).toContain('fill="currentColor"');
  });

  it("works with require() and type-checks", () => {
    const req = createRequire(path.join(dist, "x.cjs"));
    expect(renderToStaticMarkup(createElement(req("./index.cjs").GithubLogo))).toContain("<title>GitHub</title>");
    const errors = typecheck(
      path.join(pkg, "usage.tsx"),
      `import { GithubLogo, type LiteLogoProps } from "./dist/index.js";
const p: LiteLogoProps = { size: 20, type: "wordmark", mono: true, title: "" };
export const a = <GithubLogo {...p} className="x" onClick={() => {}} />;
// @ts-expect-error unknown type
export const b = <GithubLogo type="symbol" />;
`,
      { jsx: ts.JsxEmit.ReactJSX, typeRoots: [path.join(root, "node_modules/@types")], types: ["react"] },
    );
    expect(errors).toEqual([]);
  });

  it("bundles only the logos you import", async () => {
    const { build } = await import("esbuild");
    const entry = path.join(pkg, "entry.js");
    fs.writeFileSync(entry, 'export { GithubLogo, GoogleLogo } from "./dist/index.js";\n');
    const out = await build({ entryPoints: [entry], bundle: true, write: false, format: "esm", minify: true, external: ["react"] });
    const code = out.outputFiles[0].text;
    expect(code.length).toBeLessThan(40_000); // the whole package is about 9 MB of source
    expect(code).not.toContain("Payoneer");
  });
});
