/**
 * Builds the Figma plugin panel, figma-plugin/ui.html, from figma-plugin/src/ui.html. Figma loads the panel as one
 * file with no network access to anything but litelogos.vercel.app, so the build inlines what the page needs from
 * Lite: the color and type tokens (@liteds/tokens, Dark when Figma is dark), Manrope (latin, as a data URL), the
 * Lite Logos logo (the site's) and the UI icons (@liteds/icons-react).
 * Run: npm run plugin:build. A unit test fails when figma-plugin/ui.html is out of date.
 */
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { ChevronDownStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-react";
import { SiteLogo } from "../src/components/site/site-logo";

const root = path.resolve(__dirname, "..");
const read = (p: string) => fs.readFileSync(path.join(root, p));
export const SOURCE = "figma-plugin/src/ui.html";
export const OUTPUT = "figma-plugin/ui.html";

/** Lite tokens with Figma's theme in charge: Dark follows the `figma-dark` class, not the system setting. */
function tokens() {
  const css = read("node_modules/@liteds/tokens/dist/tokens.css").toString();
  const noSystem = css.replace(/@media \(prefers-color-scheme: dark\) \{[\s\S]*?\n\}\n/, "");
  if (noSystem === css) throw new Error("tokens.css: the prefers-color-scheme block moved; update build-plugin-ui");
  if (!noSystem.includes(':root[data-theme="dark"]')) throw new Error('tokens.css: no :root[data-theme="dark"] block');
  return noSystem.replace(':root[data-theme="dark"]', ":root.figma-dark").replace(/^\/\*.*\*\/\n/, "").trim();
}

function font() {
  const woff2 = read("node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2").toString("base64");
  return `@font-face { font-family: "Manrope Variable"; font-style: normal; font-weight: 200 800; font-display: block; src: url(data:font/woff2;base64,${woff2}) format("woff2"); }`;
}

export function buildPluginUi() {
  const html = read(SOURCE).toString();
  const out = html
    .replace("<!-- @generated-note -->", `<!-- Generated from ${SOURCE} by scripts/build-plugin-ui.tsx. Do not edit by hand: run \`npm run plugin:build\`. -->`)
    .replace("/* @font */", font())
    .replace("/* @tokens */", tokens())
    .replace("<!-- @logo -->", renderToStaticMarkup(<SiteLogo className="logo" />))
    .replace("<!-- @icon-search -->", renderToStaticMarkup(<MagnifyingStrokeIcon aria-hidden />))
    .replaceAll("<!-- @icon-chevron -->", renderToStaticMarkup(<ChevronDownStrokeIcon aria-hidden />));
  const left = out.match(/<!-- @[\w-]+ -->|\/\* @\w+ \*\//);
  if (left) throw new Error(`Unknown placeholder in ${SOURCE}: ${left[0]}`);
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  fs.writeFileSync(path.join(root, OUTPUT), buildPluginUi());
  console.log(`Wrote ${OUTPUT}`);
}
