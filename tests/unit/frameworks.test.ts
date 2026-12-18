import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { beforeAll, describe, expect, it } from "vitest";
import { buildAngular, buildAstro, buildReactNative, buildSvelte, buildVue } from "../../scripts/build-frameworks";
import { componentName, dataName } from "../../scripts/build-package";

// Each package is built inside node_modules so the generated files resolve their framework like a real install.
const root = path.resolve(__dirname, "../..");
const cache = path.join(root, "node_modules/.cache");
const manifest: { slug: string; mono: boolean; types: string[] }[] = JSON.parse(fs.readFileSync(path.join(root, "logos/manifest.json"), "utf8"));
const BRANDS = manifest.length;
const ids = (html: string) => [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
const paths = (svg: string) => [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
const source = (type: string, slug: string) => fs.readFileSync(path.join(root, "logos", type, `${slug}.svg`), "utf8");
/** A brand with both types whose icon uses ids (gradients, masks), to check they stay unique. */
const withIds = manifest.find((l) => l.types.length === 2 && / id="/.test(source("icon", l.slug)))!;
const mono = manifest.find((l) => l.mono)!;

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

describe("npm package @liteds/logos-vue", () => {
  const pkg = path.join(cache, "lite-logos-vue-test");
  const dist = path.join(pkg, "dist");
  let mod: Record<string, unknown>;
  let renderToString: typeof import("vue/server-renderer").renderToString;
  let vue: typeof import("vue");
  beforeAll(async () => {
    buildVue(dist);
    mod = await import(pathToFileURL(path.join(dist, "index.js")).href);
    vue = await import("vue");
    ({ renderToString } = await import("vue/server-renderer"));
  }, 120_000);
  const render = (comps: [string, object][]) =>
    renderToString(vue.createSSRApp({ render: () => vue.h("div", comps.map(([n, p]) => vue.h(mod[n] as never, p))) }));

  it("exports one component per brand plus createLogo", () => {
    expect(Object.keys(mod).filter((k) => k !== "createLogo" && k.endsWith("Logo"))).toHaveLength(BRANDS);
    expect(typeof mod.createLogo).toBe("function");
  });

  it("renders the artwork with the brand's name, sizes and unique ids", async () => {
    const name = componentName(withIds.slug);
    const html = await render([
      ["GithubLogo", { size: 40, type: "wordmark", class: "x" }],
      [name, {}],
      [name, {}],
      ["GithubLogo", { title: "" }],
      [componentName(mono.slug), { mono: true, type: mono.types[0] }],
    ]);
    expect(html).toContain('height="40"');
    expect(html).toContain("<title>GitHub</title>");
    expect(html).toContain('class="x"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('fill="currentColor"');
    expect(paths(html)).toEqual(expect.arrayContaining(paths(source("wordmark", "github"))));
    const all = ids(html);
    expect(all.length).toBeGreaterThanOrEqual(2);
    expect(new Set(all).size).toBe(all.length);
  });

  it("works with require() and TypeScript", () => {
    const req = createRequire(path.join(dist, "x.cjs"));
    expect(typeof req("./index.cjs").GithubLogo).toBe("object");
    const errors = typecheck(
      path.join(pkg, "usage.ts"),
      `import { GithubLogo, type LiteLogoProps } from "./dist/index.js";
import { h } from "vue";
const p: LiteLogoProps = { size: 20, type: "wordmark", mono: true };
export const a = h(GithubLogo, p);
// @ts-expect-error wrong type
export const c: LiteLogoProps = { type: "symbol" };
`,
    );
    expect(errors).toEqual([]);
  });
});

describe("npm package @liteds/logos-react-native", () => {
  const pkg = path.join(cache, "lite-logos-react-native-test");
  const dist = path.join(pkg, "dist");
  let mod: Record<string, unknown>;
  beforeAll(async () => {
    // A stand-in for react-native-svg that renders plain SVG tags, so the output can be inspected.
    const fake = path.join(pkg, "node_modules/react-native-svg");
    const tags = ["ClipPath", "Defs", "FeBlend", "FeColorMatrix", "FeComposite", "FeFlood", "FeGaussianBlur", "FeOffset", "Filter", "G", "Image", "LinearGradient", "Mask", "Path", "Pattern", "RadialGradient", "Stop", "Use"];
    const body = `const make = (tag) => (props) => { const { accessible, accessibilityRole, accessibilityLabel, maskType, children, ...rest } = props; return createElement(tag, { ...rest, "data-label": accessibilityLabel, "data-role": accessibilityRole, "data-mask-type": maskType }, children); };
const Svg = make("svg");
${tags.map((t) => `const ${t} = make("${t.charAt(0).toLowerCase() + t.slice(1)}");`).join("\n")}`;
    fs.mkdirSync(fake, { recursive: true });
    fs.writeFileSync(path.join(fake, "package.json"), JSON.stringify({ name: "react-native-svg", exports: { import: "./index.mjs", require: "./index.cjs", types: "./index.d.ts" }, types: "./index.d.ts" }));
    fs.writeFileSync(path.join(fake, "index.mjs"), `import { createElement } from "react";\n${body}\nexport default Svg;\nexport { Svg, ${tags.join(", ")} };\n`);
    fs.writeFileSync(path.join(fake, "index.cjs"), `const { createElement } = require("react");\n${body}\nmodule.exports = { default: Svg, Svg, ${tags.join(", ")} };\n`);
    fs.writeFileSync(path.join(fake, "index.d.ts"), `export interface SvgProps { width?: number | string; height?: number | string; viewBox?: string; fill?: string; style?: unknown; testID?: string; accessibilityLabel?: string; }\n`);
    buildReactNative(dist);
    mod = await import(pathToFileURL(path.join(dist, "index.js")).href);
  }, 120_000);

  it("renders react-native-svg elements with unique ids and an accessible label", () => {
    const name = componentName(withIds.slug);
    const html = renderToStaticMarkup(
      createElement("div", null, [
        createElement(mod.GithubLogo as never, { key: 1, size: 28, type: "wordmark" }),
        createElement(mod[name] as never, { key: 2 }),
        createElement(mod[name] as never, { key: 3, title: "" }),
      ]),
    );
    expect(html).toContain('height="28"');
    expect(html).toContain('data-label="GitHub"');
    expect(html).toContain('data-role="image"');
    expect(html).not.toContain("style=");
    expect(paths(html)).toEqual(expect.arrayContaining(paths(source("wordmark", "github"))));
    const all = ids(html);
    expect(all.length).toBeGreaterThanOrEqual(2);
    expect(new Set(all).size).toBe(all.length);
    expect(Object.keys(mod).filter((k) => k !== "createLogo" && k.endsWith("Logo"))).toHaveLength(BRANDS);
  });

  it("works with require() and TypeScript", () => {
    const req = createRequire(path.join(dist, "x.cjs"));
    expect(typeof req("./index.cjs").GithubLogo).toBe("object");
    const errors = typecheck(
      path.join(pkg, "usage.tsx"),
      `import { GithubLogo, type LiteLogoProps } from "./dist/index.js";
const p: LiteLogoProps = { size: 20, type: "wordmark", testID: "x" };
export const a = <GithubLogo {...p} />;
// @ts-expect-error size is a number on React Native
export const b = <GithubLogo size="2em" />;
`,
      { jsx: ts.JsxEmit.ReactJSX, typeRoots: [path.join(root, "node_modules/@types")], types: ["react"] },
    );
    expect(errors).toEqual([]);
  });
});

describe("npm package @liteds/logos-svelte", () => {
  const pkg = path.join(cache, "lite-logos-svelte-test");
  const dist = path.join(pkg, "dist");
  const out = path.join(pkg, "compiled");
  beforeAll(() => buildSvelte(dist), 120_000);

  it("ships one component per brand, and every file compiles", async () => {
    const { compile } = await import("svelte/compiler");
    const files = fs.readdirSync(path.join(dist, "logos"));
    expect(files).toHaveLength(BRANDS);
    compile(fs.readFileSync(path.join(dist, "Logo.svelte"), "utf8"), { generate: "server", filename: "Logo.svelte" });
    for (const f of files) compile(fs.readFileSync(path.join(dist, "logos", f), "utf8"), { generate: "server", filename: f });
    expect(fs.readFileSync(path.join(dist, "index.js"), "utf8")).toContain('export { default as GithubLogo } from "./logos/GithubLogo.svelte";');
  }, 300_000);

  it("renders on the server with props, the brand's title and unique ids", async () => {
    const { compile } = await import("svelte/compiler");
    const { render } = await import("svelte/server");
    const emit = (from: string, to: string) => {
      const js = compile(fs.readFileSync(path.join(dist, from), "utf8"), { generate: "server", filename: from }).js.code.replace('"../Logo.svelte"', '"../Logo.js"');
      fs.mkdirSync(path.dirname(path.join(out, to)), { recursive: true });
      fs.writeFileSync(path.join(out, to), js);
    };
    const name = componentName(withIds.slug);
    emit("Logo.svelte", "Logo.js");
    emit(`logos/${name}.svelte`, `logos/${name}.js`);
    emit("logos/GithubLogo.svelte", "logos/GithubLogo.js");
    const branded = (await import(pathToFileURL(path.join(out, `logos/${name}.js`)).href)).default;
    const github = (await import(pathToFileURL(path.join(out, "logos/GithubLogo.js")).href)).default;
    const a = render(branded, { props: {} }).body;
    const b = render(branded, { props: { title: "" } }).body;
    const c = render(github, { props: { size: 40, type: "wordmark", class: "x" } }).body;
    expect(c).toContain('height="40"');
    expect(c).toContain("<title>GitHub</title>");
    expect(c).toContain('class="x"');
    expect(paths(c)).toEqual(paths(source("wordmark", "github")));
    expect(b).toContain('aria-hidden="true"');
    expect(ids(a)[0]).not.toBe(ids(b)[0]);
  });

  it("type-checks", () => {
    const errors = typecheck(
      path.join(pkg, "usage.ts"),
      `import { GithubLogo, Logo, type LiteLogoProps } from "./dist/index.js";
const p: LiteLogoProps = { size: 20, type: "wordmark" };
export const all = [GithubLogo, Logo, p];
`,
    );
    expect(errors).toEqual([]);
  });
});

describe("npm package @liteds/logos-astro", () => {
  const pkg = path.join(cache, "lite-logos-astro-test");
  const dist = path.join(pkg, "dist");
  beforeAll(() => buildAstro(dist), 120_000);

  it("ships one component per brand, and every file compiles", async () => {
    const { transform } = await import("@astrojs/compiler");
    const files = ["Logo.astro", ...fs.readdirSync(path.join(dist, "logos")).map((f) => `logos/${f}`)];
    expect(files).toHaveLength(BRANDS + 1);
    const errors: string[] = [];
    for (const f of files) {
      const r = await transform(fs.readFileSync(path.join(dist, f), "utf8"), { filename: f });
      for (const d of r.diagnostics) if (d.severity === 1) errors.push(`${f}: ${d.text}`);
    }
    expect(errors).toEqual([]);
  }, 300_000);

  it("type-checks", () => {
    const errors = typecheck(
      path.join(pkg, "usage.ts"),
      `import { GithubLogo, type LiteLogoProps } from "./dist/index.js";
const p: LiteLogoProps = { size: 20, type: "wordmark", mono: true };
export const all = [GithubLogo, p];
`,
    );
    expect(errors).toEqual([]);
  });
});

describe("npm package @liteds/logos-angular", () => {
  const pkg = path.join(cache, "lite-logos-angular-test");
  const dist = path.join(pkg, "dist");
  let mod: Record<string, unknown>;
  beforeAll(async () => {
    buildAngular(dist);
    // Apps link partially compiled libraries at build time (Angular CLI); in a plain test the JIT compiler does it.
    await import("@angular/compiler");
    mod = await import(pathToFileURL(path.join(dist, "index.js")).href);
  }, 300_000);

  it("ships a partially compiled standalone component and the logo data", () => {
    const js = fs.readFileSync(path.join(dist, "lite-logo.component.js"), "utf8");
    expect(js).toContain("ɵɵngDeclareComponent");
    expect(js).toContain('selector: "lite-logo"');
    expect(js).toContain("isStandalone: true");
    expect(Object.keys(mod).filter((k) => k !== "LiteLogoComponent")).toHaveLength(BRANDS);
    expect((mod.githubLogo as { name: string }).name).toBe("GitHub");
  });

  it("renders the logo into its element with unique ids", () => {
    type Comp = { logo: unknown; type: string; size: number | string; mono: boolean; title?: string; ngOnChanges(): void };
    const Ctor = mod.LiteLogoComponent as new (el: unknown, r: unknown) => Comp;
    const make = () => {
      const el = { nativeElement: { innerHTML: "" } };
      const renderer = { setProperty: (n: { innerHTML: string }, k: string, v: string) => ((n as Record<string, string>)[k] = v) };
      return { comp: new Ctor(el, renderer), el };
    };
    const data = mod[dataName(withIds.slug)];
    const a = make();
    a.comp.logo = data;
    a.comp.size = 40;
    a.comp.ngOnChanges();
    const b = make();
    b.comp.logo = data;
    b.comp.title = "";
    b.comp.ngOnChanges();
    const c = make();
    c.comp.logo = mod.githubLogo;
    c.comp.type = "wordmark";
    c.comp.title = 'Git "Hub"';
    c.comp.ngOnChanges();
    expect(a.el.nativeElement.innerHTML).toContain('height="40"');
    expect(b.el.nativeElement.innerHTML).toContain('aria-hidden="true"');
    expect(c.el.nativeElement.innerHTML).toContain("<title>Git &quot;Hub&quot;</title>");
    expect(paths(c.el.nativeElement.innerHTML)).toEqual(paths(source("wordmark", "github")));
    expect(ids(a.el.nativeElement.innerHTML)[0]).not.toBe(ids(b.el.nativeElement.innerHTML)[0]);
  });

  it("type-checks", () => {
    const errors = typecheck(
      path.join(pkg, "usage.ts"),
      `import { LiteLogoComponent, githubLogo, type LiteLogoData } from "./dist/index.js";
const d: LiteLogoData = githubLogo;
export const all: [unknown, LiteLogoData] = [LiteLogoComponent, d];
`,
      { experimentalDecorators: true },
    );
    expect(errors).toEqual([]);
  });
});
