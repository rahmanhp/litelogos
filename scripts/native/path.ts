/**
 * SVG path data for the native packages: any path becomes relative m, l, h, v, c, q and z commands (arcs and smooth
 * curves are converted), each written with its letter, so the parsers on every platform stay a few lines long.
 */
type Point = [number, number];
/** One absolute segment: M and L hold 1 point, Q 2, C 3, Z none. */
export type Segment = { op: "M" | "L" | "Q" | "C" | "Z"; points: Point[] };

const ARGS: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };

function tokenize(d: string): [string, number[]][] {
  const out: [string, number[]][] = [];
  const number = /[\s,]*([-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)/y;
  const flag = /[\s,]*([01])/y;
  for (const m of d.matchAll(/([MLHVCSQTAZmlhvcsqtaz])([^MLHVCSQTAZmlhvcsqtaz]*)/g)) {
    const [, letter, text] = m;
    const count = ARGS[letter.toUpperCase()];
    if (count === 0) {
      out.push([letter, []]);
      continue;
    }
    let at = 0;
    let command = letter;
    while (/[\d.]/.test(text.slice(at))) {
      const args: number[] = [];
      for (let i = 0; i < count; i++) {
        const re = count === 7 && (i === 3 || i === 4) ? flag : number;
        re.lastIndex = at;
        const hit = re.exec(text);
        if (!hit) throw new Error(`Bad path data near "${text.slice(at, at + 20)}"`);
        args.push(Number(hit[1]));
        at = re.lastIndex;
      }
      out.push([command, args]);
      if (command === "M") command = "L";
      if (command === "m") command = "l";
    }
  }
  return out;
}

/** An elliptical arc as cubic curves (SVG 2, appendix B.2.4). */
function arc([x1, y1]: Point, args: number[], [x2, y2]: Point): Segment[] {
  const [rx0, ry0, angle, large, sweep] = args;
  let rx = Math.abs(rx0);
  let ry = Math.abs(ry0);
  if (x1 === x2 && y1 === y2) return [];
  if (!rx || !ry) return [{ op: "L", points: [[x2, y2]] }];
  const phi = (angle * Math.PI) / 180;
  const cos = Math.cos(phi);
  const sin = Math.sin(phi);
  const dx = (x1 - x2) / 2;
  const dy = (y1 - y2) / 2;
  const px = cos * dx + sin * dy;
  const py = -sin * dx + cos * dy;
  const over = (px * px) / (rx * rx) + (py * py) / (ry * ry);
  if (over > 1) {
    rx *= Math.sqrt(over);
    ry *= Math.sqrt(over);
  }
  const a = rx * rx * py * py + ry * ry * px * px;
  const k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - a) / a));
  const cxp = (k * rx * py) / ry;
  const cyp = (-k * ry * px) / rx;
  const cx = cos * cxp - sin * cyp + (x1 + x2) / 2;
  const cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
  const start = Math.atan2((py - cyp) / ry, (px - cxp) / rx);
  let delta = Math.atan2((-py - cyp) / ry, (-px - cxp) / rx) - start;
  if (sweep && delta < 0) delta += 2 * Math.PI;
  if (!sweep && delta > 0) delta -= 2 * Math.PI;

  const steps = Math.max(1, Math.ceil(Math.abs(delta) / (Math.PI / 2) - 1e-6));
  const step = delta / steps;
  const t = (4 / 3) * Math.tan(step / 4);
  const at = (u: number, v: number): Point => [cx + cos * rx * u - sin * ry * v, cy + sin * rx * u + cos * ry * v];
  const out: Segment[] = [];
  for (let i = 0; i < steps; i++) {
    const p = start + i * step;
    const q = p + step;
    const end: Point = i === steps - 1 ? [x2, y2] : at(Math.cos(q), Math.sin(q));
    out.push({
      op: "C",
      points: [at(Math.cos(p) - t * Math.sin(p), Math.sin(p) + t * Math.cos(p)), at(Math.cos(q) + t * Math.sin(q), Math.sin(q) - t * Math.cos(q)), end],
    });
  }
  return out;
}

export function parsePath(d: string): Segment[] {
  const out: Segment[] = [];
  let here: Point = [0, 0];
  let start: Point = [0, 0];
  let lastCubic: Point | null = null;
  let lastQuad: Point | null = null;
  for (const [letter, args] of tokenize(d)) {
    const op = letter.toUpperCase();
    const [ox, oy] = letter === op ? [0, 0] : here;
    const point = (i: number): Point => [args[i] + ox, args[i + 1] + oy];
    const mirror = (p: Point | null): Point => (p ? [2 * here[0] - p[0], 2 * here[1] - p[1]] : here);
    let cubic: Point | null = null;
    let quad: Point | null = null;
    let next = here;
    if (op === "Z") {
      out.push({ op: "Z", points: [] });
      next = start;
    } else if (op === "M") {
      next = start = point(0);
      out.push({ op: "M", points: [next] });
    } else if (op === "L" || op === "H" || op === "V") {
      next = op === "L" ? point(0) : op === "H" ? [args[0] + ox, here[1]] : [here[0], args[0] + oy];
      out.push({ op: "L", points: [next] });
    } else if (op === "C" || op === "S") {
      const first = op === "C" ? point(0) : mirror(lastCubic);
      cubic = point(op === "C" ? 2 : 0);
      next = point(op === "C" ? 4 : 2);
      out.push({ op: "C", points: [first, cubic, next] });
    } else if (op === "Q" || op === "T") {
      quad = op === "Q" ? point(0) : mirror(lastQuad);
      next = point(op === "Q" ? 2 : 0);
      out.push({ op: "Q", points: [quad, next] });
    } else {
      next = point(5);
      out.push(...arc(here, args, next));
    }
    lastCubic = cubic;
    lastQuad = quad;
    here = next;
  }
  return out;
}

/** Compact number: at most `decimals` places, no leading zero. */
export function num(value: number, decimals: number): string {
  const text = value.toFixed(decimals);
  const short = (decimals ? text.replace(/\.?0+$/, "") : text).replace(/^(-?)0\./, "$1.");
  return short === "-0" || short === "" || short === "-" ? "0" : short;
}

/** Writes segments as relative commands. Every point is rounded first, so rounding never adds up along the path. */
export function writePath(segments: Segment[], decimals: number): string {
  const f = 10 ** decimals;
  const snap = ([x, y]: Point): Point => [Math.round(x * f) / f, Math.round(y * f) / f];
  let here: Point = [0, 0];
  let start: Point = [0, 0];
  let out = "";
  const join = (values: number[]) =>
    values.map((v) => num(v, decimals)).reduce((text, v) => (text && !v.startsWith("-") ? `${text} ${v}` : text + v), "");
  for (const { op, points } of segments) {
    if (op === "Z") {
      out += "z";
      here = start;
      continue;
    }
    const snapped = points.map(snap);
    const end = snapped[snapped.length - 1];
    const deltas = snapped.flatMap(([x, y]) => [x - here[0], y - here[1]]);
    if (op === "L" && end[1] === here[1]) {
      if (end[0] !== here[0]) out += `h${join([deltas[0]])}`;
    } else if (op === "L" && end[0] === here[0]) out += `v${join([deltas[1]])}`;
    else out += op.toLowerCase() + join(deltas);
    here = end;
    if (op === "M") start = end;
  }
  return out;
}

/** The exact bounding box [x, y, width, height]. */
export function bounds(segments: Segment[]): [number, number, number, number] {
  const min = [Infinity, Infinity];
  const max = [-Infinity, -Infinity];
  const add = (axis: 0 | 1, v: number) => {
    min[axis] = Math.min(min[axis], v);
    max[axis] = Math.max(max[axis], v);
  };
  let here: Point = [0, 0];
  let start: Point = [0, 0];
  for (const { op, points } of segments) {
    if (op === "Z") {
      here = start;
      continue;
    }
    const end = points[points.length - 1];
    for (const axis of [0, 1] as const) {
      add(axis, end[axis]);
      const p = [here, ...points].map((q) => q[axis]);
      const roots: number[] = [];
      if (op === "Q") roots.push((p[0] - p[1]) / (p[0] - 2 * p[1] + p[2]));
      if (op === "C") {
        const a = -p[0] + 3 * p[1] - 3 * p[2] + p[3];
        const b = 2 * (p[0] - 2 * p[1] + p[2]);
        const c = p[1] - p[0];
        if (Math.abs(a) < 1e-12) roots.push(-c / b);
        else {
          const disc = b * b - 4 * a * c;
          if (disc >= 0) roots.push((-b + Math.sqrt(disc)) / (2 * a), (-b - Math.sqrt(disc)) / (2 * a));
        }
      }
      for (const t of roots) {
        if (!(t > 0 && t < 1)) continue;
        const u = 1 - t;
        add(axis, op === "Q" ? u * u * p[0] + 2 * u * t * p[1] + t * t * p[2] : u ** 3 * p[0] + 3 * u * u * t * p[1] + 3 * u * t * t * p[2] + t ** 3 * p[3]);
      }
    }
    here = end;
    if (op === "M") start = end;
  }
  return [min[0], min[1], max[0] - min[0], max[1] - min[1]];
}
