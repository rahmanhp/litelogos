import { readFileSync } from "node:fs";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

const CODE = readFileSync(join(process.cwd(), "figma-plugin/code.js"), "utf8");

type Node = { type: string; name?: string; x: number; y: number; width: number; height: number; children: Node[]; appendChild: (n: Node) => void };
const node = (type: string, extra: Partial<Node> = {}): Node => {
  const n: Node = { type, x: 0, y: 0, width: 24, height: 24, children: [], appendChild: (c) => n.children.push(c), ...extra };
  return n;
};

/** Runs code.js against a fake `figma` that behaves like "dynamic-page" access. */
function load() {
  const currentPage = Object.assign(node("PAGE"), { selection: [] as Node[] });
  // Figma hands drop events a page object that hasn't been loaded; appending to it throws.
  const unloadedPage = node("PAGE", {
    appendChild: () => {
      throw new Error("Cannot access method `appendChild()` on a page that has not been explicitly loaded.");
    },
  });
  const handlers: Record<string, (e: unknown) => unknown> = {};
  const notes: { text: string; error?: boolean }[] = [];
  const figma = {
    currentPage,
    viewport: { center: { x: 500, y: 300 } },
    showUI: () => {},
    ui: { onmessage: null as null | ((m: unknown) => void) },
    createNodeFromSvg: () => node("FRAME"),
    notify: (text: string, o?: { error?: boolean }) => notes.push({ text, error: o?.error }),
    on: (name: string, fn: (e: unknown) => unknown) => (handlers[name] = fn),
  };
  runInNewContext(CODE, { figma, __html__: "", Math });
  return { figma, currentPage, unloadedPage, handlers, notes };
}

const meta = { svg: "<svg/>", name: "GitHub / Icon" };

describe("Figma plugin main thread", () => {
  it("drops onto the empty canvas without touching the unloaded page object", () => {
    const { currentPage, unloadedPage, handlers, notes } = load();
    handlers.drop({ node: unloadedPage, x: 112, y: 212, dropMetadata: meta });
    expect(currentPage.children).toHaveLength(1);
    expect(currentPage.children[0]).toMatchObject({ name: "GitHub / Icon", x: 100, y: 200 });
    expect(notes.filter((n) => n.error)).toEqual([]);
  });

  it("drops into a frame when dropped on one", () => {
    const { currentPage, handlers } = load();
    const frame = node("FRAME");
    handlers.drop({ node: frame, x: 40, y: 40, dropMetadata: meta });
    expect(frame.children).toHaveLength(1);
    expect(currentPage.children).toHaveLength(0);
  });

  it("inserts on click at the center of the view", () => {
    const { figma, currentPage } = load();
    figma.ui.onmessage!({ type: "insert", ...meta });
    expect(currentPage.children[0]).toMatchObject({ x: 488, y: 288 });
  });
});

describe("Figma plugin panel", () => {
  it("ui.html is built from figma-plugin/src/ui.html (run npm run plugin:build)", async () => {
    const { buildPluginUi, OUTPUT } = await import("../../scripts/build-plugin-ui");
    expect(readFileSync(join(process.cwd(), OUTPUT), "utf8") === buildPluginUi()).toBe(true);
  });

  it("opens at the size of the design (360 × 640)", () => {
    expect(CODE).toContain("width: 360, height: 640");
  });
});

describe("logos.json for the plugin", () => {
  it("lists every brand, featured brands first, with each logo's size and ink", () => {
    const brands = JSON.parse(readFileSync(join(process.cwd(), "public/data/logos.json"), "utf8")) as {
      slug: string;
      types: string[];
      icon?: [number, number, number];
      wordmark?: [number, number, number];
    }[];
    expect(brands).toHaveLength(1981);
    expect(brands.slice(0, 3).map((b) => b.slug)).toEqual(["github", "figma", "slack"]);
    for (const b of brands) for (const t of b.types) expect((b as Record<string, unknown>)[t]).toHaveLength(3);
  });
});
