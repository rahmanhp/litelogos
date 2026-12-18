import { strToU8, zip, type Zippable } from "fflate";
import { LICENSE_TEXT } from "@/generated/license";
import { BUNDLE_FILE, BUNDLE_PNG, bundleFileName, bundleReadme, type BundleItem } from "./bundle";
import { LOGO_BY_ID, downloadBlob, loadSvg, logoId, svgToPng, toMono } from "./logos";
import { SITE } from "./site";

/**
 * Builds and downloads the bundle ZIP in the browser:
 * lite-logos-bundle/{svg,png}/<file>, README.txt and LICENSE.txt.
 * `autoInk` is the color used for PNGs of mono items (the theme's text color).
 */
export async function downloadBundle(items: BundleItem[], autoInk: string, onProgress?: (done: number, total: number) => void) {
  const root = "lite-logos-bundle";
  const files: Zippable = {};
  let done = 0;
  for (const item of items) {
    const logo = LOGO_BY_ID.get(logoId(item.slug, item.type));
    if (!logo) continue;
    const svg = await loadSvg(logo);
    const name = bundleFileName(item);
    files[`${root}/svg/${name}.svg`] = strToU8(item.mono ? toMono(svg) : svg);
    const png = await svgToPng(item.mono ? toMono(svg, autoInk) : svg, logo, BUNDLE_PNG);
    files[`${root}/png/${name}.png`] = [new Uint8Array(await png.arrayBuffer()), { level: 0 }];
    onProgress?.(++done, items.length);
  }
  files[`${root}/README.txt`] = strToU8(bundleReadme(items, SITE.url));
  // The trademark notice always travels with the logos (it's compiled in, so it can't go missing).
  files[`${root}/LICENSE.txt`] = strToU8(LICENSE_TEXT);

  const bytes = await new Promise<Uint8Array>((resolve, reject) =>
    zip(files, { level: 6 }, (err, out) => (err ? reject(err) : resolve(out))),
  );
  downloadBlob(new Blob([bytes as BlobPart], { type: "application/zip" }), BUNDLE_FILE);
}
