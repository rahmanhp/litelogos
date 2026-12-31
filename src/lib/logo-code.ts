import type { PackageManager } from "./package-manager";
import type { PlatformId } from "./platforms";
import { type Brand, type LogoType, componentName, dataName } from "./logos";
import { SITE, absoluteUrl } from "./site";

/** Code of a logo on each platform, as shown on its page and put into its prompt. `language` is a fence name of the docs. */
export type Snippet = { code: string; language: string };

/** The ways to use a logo on the web, by the slug of their setup page. */
export const FRAMEWORKS = ["react", "vue", "svelte", "astro", "angular", "javascript", "svg"] as const;
export type Framework = (typeof FRAMEWORKS)[number];

/** `github`: the name in Swift. */
const swiftName = (brand: Brand) => dataName(brand).replace(/Logo$/, "");
/** `Github`: the name in Kotlin and C#. */
const pascalName = (brand: Brand) => brand.code.replace(/Logo$/, "");

/** What a brand has decides which lines its example gets. */
export const KINDS = ["both", "icon", "wordmark", "both-mono", "icon-mono", "wordmark-mono"] as const;
export type Kind = (typeof KINDS)[number];
export const kindOf = (brand: Pick<Brand, "types" | "mono">) => `${brand.types.length > 1 ? "both" : brand.types[0]}${brand.mono ? "-mono" : ""}` as Kind;

/** The stand-in brand the code is colored with at build time (`scripts/logo-code.ts`), and how its names become those of a brand. */
export const placeholder = (kind: Kind): Brand => ({
  name: "QXZ NAME",
  slug: "qxz-slug",
  code: componentName("qxz-slug"),
  category: "",
  types: kind.startsWith("both") ? ["icon", "wordmark"] : [kind.startsWith("icon") ? "icon" : "wordmark"],
  mono: kind.endsWith("mono"),
});
const PLACEHOLDER = placeholder("both");
export function withNames(text: string, brand: Brand) {
  if (!/qxz/i.test(text)) return text;
  return text
    .replaceAll(PLACEHOLDER.name, brand.name)
    .replaceAll(PLACEHOLDER.slug, brand.slug)
    .replaceAll(pascalName(PLACEHOLDER), pascalName(brand))
    .replaceAll(swiftName(PLACEHOLDER), swiftName(brand));
}

/** Code as lines of [text, index in COLORS]. */
export type ColoredLines = [text: string, color: number][][];
export type ColoredSnippet = { language: string; lines: ColoredLines };
export type ColoredCommand = ColoredSnippet | { language: string; managers: Record<PackageManager, ColoredLines> };
/** What `scripts/logo-code.ts` writes to `src/generated/logo-code.ts`. */
export type LogoCode = {
  preview: Record<Kind, Record<PlatformId, ColoredSnippet>>;
  usage: Record<LogoType, Record<PlatformId, ColoredSnippet>>;
  install: Record<PlatformId, ColoredCommand>;
  framework: Record<LogoType, Record<Framework, ColoredSnippet>>;
  frameworkInstall: Record<Exclude<Framework, "svg">, ColoredCommand>;
};

const npm = (name: string): Snippet => ({ language: "bash", code: `npm install ${name}` });

/** How to add the package of a framework. */
export const frameworkInstall: Record<Exclude<Framework, "svg">, Snippet> = {
  react: npm("@liteds/logos-react"),
  vue: npm("@liteds/logos-vue"),
  svelte: npm("@liteds/logos-svelte"),
  astro: npm("@liteds/logos-astro"),
  angular: npm("@liteds/logos-angular"),
  javascript: npm("@liteds/logos"),
};

/** How to add the package on each platform; the web stands for React here. */
export const installSnippet: Record<PlatformId, Snippet> = {
  web: frameworkInstall.react,
  apple: { language: "swift", code: `.package(url: "${SITE.swiftPackageUrl}", from: "${SITE.version}")` },
  android: { language: "gradle", code: `implementation("${SITE.mavenId}:${SITE.version}")` },
  windows: { language: "powershell", code: "dotnet add package LiteDS.Logos" },
  "react-native": npm("@liteds/logos-react-native react-native-svg"),
};

/** The type a short example shows: the icon, or the wordmark of a brand without one. */
export const mainType = (brand: Pick<Brand, "types">): LogoType => brand.types[0];

/** The shortest way to use the logo in a framework. */
export function frameworkSnippet(brand: Brand, framework: Framework): Snippet {
  const name = brand.code;
  const data = dataName(brand);
  const type = mainType(brand);
  const word = type === "wordmark";
  const attr = word ? ` type="wordmark"` : "";
  switch (framework) {
    case "react":
      return { language: "tsx", code: `import { ${name} } from "@liteds/logos-react";\n\n<${name}${attr} size={32} />` };
    case "vue":
      return { language: "vue", code: `<script setup>\nimport { ${name} } from "@liteds/logos-vue";\n</script>\n\n<template>\n  <${name}${attr} :size="32" />\n</template>` };
    case "svelte":
      return { language: "svelte", code: `<script>\n  import { ${name} } from "@liteds/logos-svelte";\n</script>\n\n<${name}${attr} size={32} />` };
    case "astro":
      return { language: "astro", code: `---\nimport { ${name} } from "@liteds/logos-astro";\n---\n\n<${name}${attr} size={32} />` };
    case "angular":
      return {
        language: "angular",
        code: `import { Component } from "@angular/core";\nimport { LiteLogoComponent, ${data} } from "@liteds/logos-angular";\n\n@Component({\n  selector: "app-example",\n  standalone: true,\n  imports: [LiteLogoComponent],\n  template: \`<lite-logo [logo]="logo"${attr} [size]="32" />\`,\n})\nexport class ExampleComponent {\n  logo = ${data};\n}`,
      };
    case "javascript":
      return { language: "js", code: `import { ${data}, toSvg } from "@liteds/logos";\n\nelement.innerHTML = toSvg(${data}, { ${word ? `type: "wordmark", ` : ""}size: 32 });` };
    case "svg":
      return { language: "html", code: `<img\n  src="${SITE.cdn}/${type}/${brand.slug}.svg"\n  alt="${brand.name}"\n  height="32"\n/>` };
  }
}

type Use = { type: LogoType; size: number; mono?: true; hidden?: true };

/** One logo in the names of each platform. `hidden` is for a logo beside its own name. */
const jsx = (brand: Brand, { type, size, mono, hidden }: Use) => `<${brand.code}${type === "wordmark" ? ` type="wordmark"` : ""} size={${size}}${mono ? " mono" : ""}${hidden ? ` title=""` : ""} />`;
const swift = (brand: Brand, { type, size, mono, hidden }: Use) =>
  `LiteLogoView(.${swiftName(brand)}${type === "wordmark" ? ", type: .wordmark" : ""}, size: ${size}${mono ? ", mono: true" : ""}${hidden ? `, title: ""` : ""})`;
const kotlin = (brand: Brand, { type, size, mono, hidden }: Use) =>
  `LiteLogo(LiteLogos.${pascalName(brand)}${type === "wordmark" ? ", type = LogoType.Wordmark" : ""}, size = ${size}.dp${mono ? ", mono = true" : ""}${hidden ? `, title = ""` : ""})`;
const xaml = (brand: Brand, { type, size, mono, hidden }: Use) =>
  `<logos:LiteLogo Logo="{x:Bind logos:LiteLogos.${pascalName(brand)}}"${type === "wordmark" ? ` Type="Wordmark"` : ""} Size="${size}"${mono ? ` Mono="True"` : ""}${hidden ? ` Title=""` : ""} />`;

/** The shortest way to use the logo once the package is there. */
export function usageSnippet(brand: Brand): Record<PlatformId, Snippet> {
  const use: Use = { type: mainType(brand), size: 32 };
  const kotlinImports = ["LiteLogo", "LiteLogos", ...(use.type === "wordmark" ? ["LogoType"] : [])].map((name) => `import liteds.logos.${name}`).join("\n");
  return {
    web: frameworkSnippet(brand, "react"),
    apple: { language: "swift", code: `import LiteDSLogos\n\n${swift(brand, use)}` },
    android: { language: "kotlin", code: `${kotlinImports}\n\n${kotlin(brand, use)}` },
    windows: { language: "xaml", code: `<!-- xmlns:logos="using:LiteDS.Logos" -->\n${xaml(brand, use)}` },
    "react-native": { language: "react-native", code: `import { ${brand.code} } from "@liteds/logos-react-native";\n\n${jsx(brand, use)}` },
  };
}

/** The logos of the preview (`components/logos/logo-in-use.tsx`), for the Code tab and "Copy code". */
export function usesOf(brand: Pick<Brand, "types" | "mono">): (Use & { part: string; about: string })[] {
  const icon = brand.types.includes("icon");
  const word = brand.types.includes("wordmark");
  return [
    { part: "row", type: icon ? "icon" : "wordmark", size: icon ? 32 : 16, hidden: true, about: "Beside its name in a list" },
    { part: "strip", type: word ? "wordmark" : "icon", size: word ? 24 : 40, about: "On its own, where there is room" },
    ...(brand.mono ? [{ part: "mono", type: word ? ("wordmark" as const) : ("icon" as const), size: word ? 16 : 20, mono: true as const, about: "In one color, in a quiet spot" }] : []),
    { part: "button", type: icon ? "icon" : "wordmark", size: icon ? 16 : 12, hidden: true, about: "In a button that says the name" },
  ];
}

const indent = (lines: string[], by: number) => lines.map((line) => " ".repeat(by) + line).join("\n");

export function previewSnippet(brand: Brand): Record<PlatformId, Snippet> {
  const uses = usesOf(brand);
  const tsx = indent(uses.flatMap((use) => [`{/* ${use.about} */}`, jsx(brand, use)]), 6);
  const kotlinTypes = brand.types.includes("wordmark") ? "\nimport liteds.logos.LogoType" : "";
  return {
    web: { language: "tsx", code: `import { ${brand.code} } from "@liteds/logos-react";\n\nexport function Example() {\n  return (\n    <>\n${tsx}\n    </>\n  );\n}` },
    apple: {
      language: "swift",
      code: `import LiteDSLogos\nimport SwiftUI\n\nstruct Example: View {\n  var body: some View {\n    VStack {\n${indent(uses.flatMap((use) => [`// ${use.about}`, swift(brand, use)]), 6)}\n    }\n  }\n}`,
    },
    android: {
      language: "kotlin",
      code: `import androidx.compose.foundation.layout.Column\nimport androidx.compose.runtime.Composable\nimport androidx.compose.ui.unit.dp\nimport liteds.logos.LiteLogo\nimport liteds.logos.LiteLogos${kotlinTypes}\n\n@Composable\nfun Example() {\n    Column {\n${indent(uses.flatMap((use) => [`// ${use.about}`, kotlin(brand, use)]), 8)}\n    }\n}`,
    },
    windows: { language: "xaml", code: `<StackPanel xmlns:logos="using:LiteDS.Logos">\n${indent(uses.flatMap((use) => [`<!-- ${use.about} -->`, xaml(brand, use)]), 4)}\n</StackPanel>` },
    "react-native": {
      language: "react-native",
      code: `import { ${brand.code} } from "@liteds/logos-react-native";\nimport { View } from "react-native";\n\nexport function Example() {\n  return (\n    <View>\n${tsx}\n    </View>\n  );\n}`,
    },
  };
}

const PROJECT: Record<PlatformId, string> = { web: "website", apple: "Apple app (SwiftUI)", android: "Android app (Jetpack Compose)", windows: "Windows app (WinUI 3)", "react-native": "React Native app" };
const ADD: Record<PlatformId, string> = {
  web: `From the project root, run: ${installSnippet.web.code}\n   That is the package for React. For Vue, Svelte, Astro or Angular, use -vue, -svelte, -astro or -angular in place of -react.`,
  apple: `Add the Swift package ${SITE.swiftPackageUrl} with its product LiteDSLogos, if it is not there yet.`,
  android: `Add the Gradle dependency ${SITE.mavenId}:${SITE.version}, if it is not there yet.`,
  windows: "Add the NuGet package LiteDS.Logos, if it is not there yet.",
  "react-native": `Run: ${installSnippet["react-native"].code}`,
};

/** What the brand has, so the agent doesn't ask for a version that isn't there. */
const has = ({ types, mono }: Brand) =>
  `${types.length > 1 ? "It comes as an icon (the default) and as a wordmark." : `It comes only as ${types[0] === "icon" ? "an icon" : "a wordmark"}.`} ${mono ? "It can also be drawn in one color with mono." : "It has no one-color version, so keep its colors."}`;

/** What "Copy prompt" copies: short steps an AI agent can follow without the page. */
export function promptFor(brand: Brand, platform: PlatformId) {
  return [
    `Use the ${brand.name} logo from Lite Logos in my ${PROJECT[platform]}.`,
    [`1. ${ADD[platform]}\n   How to set it up: ${absoluteUrl(`/setup/${platform}`)}`, "2. Import the logo by name, as in the example below.", "3. Put it where I ask. If I did not say where, ask me first."].join("\n"),
    `${has(brand)} The size is the height, and the width follows. Never stretch, recolor or redraw it. The logo is named after the brand for screen readers; give it an empty title when the name is already beside it.`,
    `${brand.name} and its logo are trademarks of their owner. Use the logo only to refer to ${brand.name}, never to suggest that it endorses the project, and follow its own brand guidelines.`,
    `Example:\n${usageSnippet(brand)[platform].code}`,
    `Docs: ${absoluteUrl(`/logos/${brand.slug}`)}`,
  ].join("\n\n");
}
