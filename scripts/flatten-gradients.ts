/**
 * Some logos in Figma (Million, Obsidian) have radial gradients squashed into a line. Figma paints the last color of
 * such a gradient everywhere, but its SVG export keeps the gradient and browsers then draw nothing. This writes the
 * color Figma shows.
 */
import { parseTransform } from "./native/scene";

const attr = (attrs: string, name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(attrs)?.[1];

export function flattenGradients(svg: string): string {
  for (const [, attrs, body] of svg.matchAll(/<radialGradient\b([^>]*[^/])>([\s\S]*?)<\/radialGradient>/g)) {
    const [a, b, c, d] = parseTransform(attr(attrs, "gradientTransform"));
    const longest = Math.max(...[a, b, c, d].map(Math.abs));
    if (Math.abs(a * d - b * c) > 1e-9 * longest * longest) continue;
    const last = [...body.matchAll(/<stop\b([^>]*)>/g)].at(-1)![1];
    const color = attr(last, "stop-color") ?? "#000";
    const opacity = attr(last, "stop-opacity");
    for (const name of ["fill", "stroke"]) {
      svg = svg.replaceAll(` ${name}="url(#${attr(attrs, "id")})"`, ` ${name}="${color}"${opacity ? ` ${name}-opacity="${opacity}"` : ""}`);
    }
  }
  return svg;
}
