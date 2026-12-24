/**
 * Compiles a logo SVG into a "scene": a short list of drawing steps that the Swift, Kotlin and C# packages play back
 * with their own graphics API. All SVG work (inherited attributes, references, arcs, masks that are really clips)
 * happens here, once, so the three players stay small and draw the same thing.
 *
 * A scene is one string: `<width> <height>` and then steps, separated by "|". The first letter is the step:
 *
 *   f <paint> <path>             fill, nonzero            e <paint> <path>             fill, even-odd
 *   s <w>,<cap>,<join>,<miter> <paint> <path>             stroke (cap: 0 butt 1 round 2 square; join: 0 miter 1 round 2 bevel)
 *   p <w>,<h> <base64>           a bitmap, drawn at 0,0 in w × h units
 *
 *   Steps that open a group, closed by x:
 *   t <a>,<b>,<c>,<d>,<e>,<f>    transform
 *   c <path>  /  k <path>        clip, nonzero / even-odd
 *   g <opacity>,<blend>          layer (blend: 0 normal 1 multiply 2 screen 3 darken 4 lighten 5 soft light)
 *   b <sigma>                    layer with a Gaussian blur
 *   d <dx>,<dy>,<sigma>,<color>[;…]   layer with drop shadows, the first one lowest
 *   i <dx>,<dy>,<sigma>,<color>  layer with an inner shadow
 *   m <0 alpha | 1 luminance>    mask: the mask's steps, then n, then the masked steps
 *
 * Paint: RRGGBB or RRGGBBAA, or a gradient in the units of the path:
 *   L<x1>,<y1>,<x2>,<y2>;<offset>,<color>;…    R<a>,<b>,<c>,<d>,<e>,<f>;<offset>,<color>;…  (matrix of the unit circle)
 * Paths hold relative m, l, h, v, c, q and z commands (path.ts).
 */
import { parseBody, type Art, type Node } from "../build-package";
import { bounds, num, parsePath, writePath, type Segment } from "./path";

type Matrix = [number, number, number, number, number, number];
type Attrs = Record<string, string>;

const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];
const BLENDS = ["normal", "multiply", "screen", "darken", "lighten", "soft-light"];
const NAMED: Record<string, string> = {
  black: "000000", white: "ffffff", red: "ff0000", gray: "808080", gold: "ffd700", snow: "fffafa", green: "008000",
  silver: "c0c0c0", orange: "ffa500", ivory: "fffff0", azure: "f0ffff",
};
/** Presentation attributes a path takes from the groups around it. */
const INHERITED = ["fill", "fill-opacity", "fill-rule", "stroke", "stroke-width", "stroke-opacity", "stroke-linecap", "stroke-linejoin", "stroke-miterlimit"];
/** Everything the compiler understands; anything else stops the build instead of being drawn wrong. */
const KNOWN = new Set([...INHERITED, "d", "transform", "opacity", "style", "mask", "filter", "clip-path", "clip-rule"]);

const multiply = (m: Matrix, n: Matrix): Matrix => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];
const scaleOf = (m: Matrix) => Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]));
const isIdentity = (m: Matrix) => m.every((v, i) => Math.abs(v - IDENTITY[i]) < 1e-9);

export function parseTransform(text = ""): Matrix {
  let out = IDENTITY;
  for (const [, name, list] of text.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const v = [...list.matchAll(/[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g)].map((m) => Number(m[0]));
    const rad = ((v[0] ?? 0) * Math.PI) / 180;
    let m: Matrix;
    if (name === "matrix") m = v as Matrix;
    else if (name === "translate") m = [1, 0, 0, 1, v[0], v[1] ?? 0];
    else if (name === "scale") m = [v[0], 0, 0, v[1] ?? v[0], 0, 0];
    else if (name === "rotate") {
      m = [Math.cos(rad), Math.sin(rad), -Math.sin(rad), Math.cos(rad), 0, 0];
      if (v.length === 3) m = multiply(multiply([1, 0, 0, 1, v[1], v[2]], m), [1, 0, 0, 1, -v[1], -v[2]]);
    } else if (name === "skewX") m = [1, 0, Math.tan(rad), 1, 0, 0];
    else if (name === "skewY") m = [1, Math.tan(rad), 0, 1, 0, 0];
    else throw new Error(`Unknown transform "${name}"`);
    out = multiply(out, m);
  }
  return out;
}

/** RRGGBB, or RRGGBBAA when it isn't opaque. */
function color(value: string, opacity = 1): string {
  let hex = NAMED[value.toLowerCase()] ?? /^#([0-9a-f]+)$/i.exec(value)?.[1];
  if (hex && hex.length <= 4) hex = [...hex].map((c) => c + c).join("");
  if (!hex || (hex.length !== 6 && hex.length !== 8)) throw new Error(`Unknown color "${value}"`);
  const alpha = Math.round((hex.length === 8 ? parseInt(hex.slice(6), 16) : 255) * opacity);
  return (hex.slice(0, 6) + (alpha < 255 ? alpha.toString(16).padStart(2, "0") : "")).toUpperCase();
}

function luminance(hex: string): number {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const alphaOf = (hex: string) => (hex.length === 8 ? parseInt(hex.slice(6), 16) / 255 : 1);

const blendOf = (attrs: Attrs) => {
  const mode = /mix-blend-mode:\s*([a-z-]+)/.exec(attrs.style ?? "")?.[1] ?? "normal";
  const i = BLENDS.indexOf(mode);
  if (i < 0) throw new Error(`Unknown blend mode "${mode}"`);
  return i;
};

export function compileScene(art: Art): string {
  const nodes = parseBody(art.body);
  const defs = new Map<string, Node>();
  const collect = (list: Node[]) =>
    list.forEach((n) => {
      if (n[1].id) defs.set(n[1].id, n);
      if (n[2]) collect(n[2]);
    });
  collect(nodes);

  const find = (reference: string): Node => {
    const id = /#([^)]+)/.exec(reference)?.[1] ?? "";
    const node = defs.get(id);
    if (!node) throw new Error(`Missing reference "${reference}"`);
    return node;
  };
  const hasBlend = (list: Node[]): boolean => list.some((n) => blendOf(n[1]) > 0 || (n[0] !== "defs" && n[0] !== "mask" && !!n[2] && hasBlend(n[2])));

  const out: string[] = [];
  /** Decimals that keep a point within 1/40 px of its place when the logo is drawn 512 px high. */
  const decimals = (m: Matrix) => Math.min(6, Math.max(0, Math.ceil(Math.log10((40 * 512 * scaleOf(m)) / art.height))));
  const list = (values: number[], places: number) => values.map((v) => num(v, places)).join(",");
  /** Matrices keep enough digits for coordinates in the thousands. */
  const matrix = (m: Matrix) => list(m, 7);

  const stops = (node: Node, opacity: number) => {
    const all = (node[2] ?? []).map(([, a]) => ({
      offset: a.offset?.endsWith("%") ? parseFloat(a.offset) / 100 : Number(a.offset ?? 0),
      hex: color(a["stop-color"] ?? "#000", Number(a["stop-opacity"] ?? 1) * opacity),
    }));
    // Some platforms mix colors before alpha, others after (as SVG does). Extra stops where both change make the
    // result the same everywhere.
    const channels = (hex: string) => [0, 2, 4, 6].map((i) => (i < hex.length ? parseInt(hex.slice(i, i + 2), 16) : 255));
    const dense = all.flatMap((stop, i) => {
      const before = all[i - 1];
      if (!before || before.hex.slice(0, 6) === stop.hex.slice(0, 6) || alphaOf(before.hex) === alphaOf(stop.hex)) return [stop];
      const [from, to] = [channels(before.hex), channels(stop.hex)];
      const mixed = [1, 2, 3, 4, 5, 6, 7].map((n) => ({
        offset: before.offset + ((stop.offset - before.offset) * n) / 8,
        hex: from.map((c, k) => Math.round(c + ((to[k] - c) * n) / 8).toString(16).padStart(2, "0")).join("").toUpperCase(),
      }));
      return [...mixed, stop];
    });
    return dense.map((s) => `;${num(s.offset, 4)},${s.hex}`).join("");
  };

  function paint(value: string, opacity: number): string {
    if (!value.startsWith("url(")) return color(value, opacity);
    const node = find(value);
    const [tag, a] = node;
    if (a.gradientUnits !== "userSpaceOnUse") throw new Error(`Unsupported gradientUnits "${a.gradientUnits}"`);
    const m = parseTransform(a.gradientTransform);
    if (tag === "linearGradient") {
      if (a.gradientTransform) throw new Error("gradientTransform on a linear gradient");
      return `L${["x1", "y1", "x2", "y2"].map((k) => num(Number(a[k] ?? 0), 4)).join(",")}${stops(node, opacity)}`;
    }
    if (tag !== "radialGradient") throw new Error(`Unsupported paint <${tag}>`);
    const r = Number(a.r);
    const circle = multiply(m, [r, 0, 0, r, Number(a.cx ?? 0), Number(a.cy ?? 0)]);
    // A circle squashed into a line (Million, Obsidian) paints its last color everywhere. Browsers leave it out.
    if (scaleOf(circle) === 0) return stops(node, opacity).split(",").pop()!;
    return `R${matrix(circle)}${stops(node, opacity)}`;
  }

  /** A mask of one path in one flat color is a clip (with an opacity when the color isn't full white / opaque). */
  function asClip(mask: Node): { step: string; opacity: number } | null {
    const [only, ...rest] = mask[2] ?? [];
    if (!only || rest.length || only[0] !== "path") return null;
    const a = only[1];
    if (!a.fill || a.fill.startsWith("url(") || a.fill === "none" || a.stroke || a.transform || a.mask || a.filter) return null;
    const hex = color(a.fill, Number(a["fill-opacity"] ?? 1) * Number(a.opacity ?? 1));
    const level = alphaOf(hex) * (/luminance/.test(mask[1].style ?? "") ? luminance(hex) : 1);
    return { step: a["fill-rule"] === "evenodd" ? "k" : "c", opacity: Math.round(level * 1000) / 1000 };
  }

  function filterStep(node: Node): string[] {
    const drops: string[] = [];
    let inner = "";
    let blur = "";
    let offset = [0, 0];
    let sigma = 0;
    let shade = "";
    for (const [tag, a] of node[2] ?? []) {
      if (tag === "feGaussianBlur") {
        sigma = Number(a.stdDeviation);
        if (/foregroundBlur/.test(a.result ?? "")) blur = `b ${num(sigma, 4)}`;
      } else if (tag === "feOffset") offset = [Number(a.dx ?? 0), Number(a.dy ?? 0)];
      else if (tag === "feColorMatrix" && a.in !== "SourceAlpha") {
        const v = a.values.trim().split(/\s+/).map(Number);
        shade = color(`#${[v[4], v[9], v[14]].map((c) => Math.round(c * 255).toString(16).padStart(2, "0")).join("")}`, v[18]);
      } else if (tag === "feBlend" && /(drop|inner)Shadow/.test(a.result ?? "")) {
        const step = `${list([...offset, sigma], 4)},${shade}`;
        if (/drop/.test(a.result)) drops.push(step);
        else inner = step;
        offset = [0, 0];
      } else if (tag === "feComposite") {
        // Figma ends an inner shadow with a blend named "shape" or "effectN_innerShadow"; it is the last effect.
        inner = "pending";
      } else if (!["feFlood", "feBlend", "feColorMatrix"].includes(tag)) throw new Error(`Unsupported filter step <${tag}>`);
    }
    if (inner === "pending") inner = `${list([...offset, sigma], 4)},${shade}`;
    const steps = [...(drops.length ? [`d ${drops.join(";")}`] : []), ...(inner ? [`i ${inner}`] : []), ...(blur ? [blur] : [])];
    if (!steps.length) throw new Error("Empty filter");
    return steps;
  }

  /** Runs `draw` inside the given groups. */
  const within = (open: string[], draw: () => void) => {
    out.push(...open);
    draw();
    open.forEach(() => out.push("x"));
  };

  function drawPattern(node: Node, segments: Segment[], evenodd: boolean, places: number) {
    const [use, image] = node[2] ?? [];
    const target = use?.[0] === "use" ? find(use[1].href) : image;
    const a = target[1];
    const data = /^data:image\/png;base64,(.+)$/.exec(a.href ?? "")?.[1];
    if (!data || node[1].patternContentUnits !== "objectBoundingBox") throw new Error("Unsupported pattern");
    // A PNG cut off before its end shows nothing in a browser, and some decoders reject it.
    if (!Buffer.from(data, "base64").includes("IEND")) return;
    const [x, y, w, h] = bounds(segments);
    const m = multiply([w, 0, 0, h, x, y], parseTransform(use[1].transform));
    within([`${evenodd ? "k" : "c"} ${writePath(segments, places)}`, `t ${matrix(m)}`], () => out.push(`p ${a.width},${a.height} ${data}`));
  }

  function draw(list_: Node[], inherited: Attrs, ctm: Matrix) {
    for (const [tag, own, children] of list_) {
      if (tag === "defs" || tag === "mask" || tag === "clipPath") continue;
      if (tag !== "g" && tag !== "path") throw new Error(`Unsupported element <${tag}>`);
      for (const k of Object.keys(own)) if (!KNOWN.has(k)) throw new Error(`Unsupported attribute ${k} on <${tag}>`);
      const attrs: Attrs = { ...inherited };
      for (const k of INHERITED) if (own[k] !== undefined) attrs[k] = own[k];

      const m = parseTransform(own.transform);
      const next = multiply(ctm, m);
      const places = decimals(next);
      const blend = blendOf(own);
      let opacity = Number(own.opacity ?? 1);
      const fill = attrs.fill ?? "none";
      const stroke = attrs.stroke ?? "none";
      const pattern = tag === "path" && fill.startsWith("url(") && find(fill)[0] === "pattern";
      const mask = own.mask ? find(own.mask) : null;
      const clip = mask && asClip(mask);
      if (clip) opacity *= clip.opacity;

      const open: string[] = [];
      if (!isIdentity(m)) open.push(`t ${matrix(m)}`);
      // One fill or one stroke needs no layer: its opacity goes into the paint.
      const single = tag === "path" && !own.filter && !pattern && (fill === "none" || stroke === "none");
      const isolate = !!children && (!!mask || !!own["clip-path"]) && hasBlend(children);
      if (blend || (opacity < 1 && !single) || isolate) {
        open.push(`g ${num(opacity, 3)},${blend}`);
        opacity = 1;
      }
      if (own["clip-path"]) {
        const shape = find(own["clip-path"])[2] ?? [];
        if (shape.length !== 1 || shape[0][0] !== "path" || shape[0][1].transform) throw new Error("Unsupported clipPath");
        open.push(`${shape[0][1]["clip-rule"] === "evenodd" ? "k" : "c"} ${writePath(parsePath(shape[0][1].d), places)}`);
      }
      if (clip) open.push(`${clip.step} ${writePath(parsePath(mask![2]![0][1].d), places)}`);

      within(open, () => {
        if (mask && !clip) {
          out.push(`m ${/luminance/.test(mask[1].style ?? "") ? 1 : 0}`);
          draw(mask[2] ?? [], {}, next);
          out.push("n");
        }
        within(own.filter ? filterStep(find(own.filter)) : [], () => {
          if (tag === "g") return draw(children ?? [], attrs, next);
          const segments = parsePath(own.d);
          const evenodd = attrs["fill-rule"] === "evenodd";
          if (pattern) drawPattern(find(fill), segments, evenodd, places);
          else if (fill !== "none") out.push(`${evenodd ? "e" : "f"} ${paint(fill, opacity * Number(attrs["fill-opacity"] ?? 1))} ${writePath(segments, places)}`);
          if (stroke !== "none") {
            const cap = ["butt", "round", "square"].indexOf(attrs["stroke-linecap"] ?? "butt");
            const join = ["miter", "round", "bevel"].indexOf(attrs["stroke-linejoin"] ?? "miter");
            const style = [num(Number(attrs["stroke-width"] ?? 1), 4), cap, join, num(Number(attrs["stroke-miterlimit"] ?? 4), 3)].join(",");
            out.push(`s ${style} ${paint(stroke, opacity * Number(attrs["stroke-opacity"] ?? 1))} ${writePath(segments, places)}`);
          }
        });
        if (mask && !clip) out.push("x");
      });
    }
  }

  // Blend modes only mix with the logo itself, never with what is behind it.
  within(hasBlend(nodes) ? ["g 1,0"] : [], () => draw(nodes, {}, IDENTITY));
  return [`${art.width} ${art.height}`, ...out].join("|");
}
