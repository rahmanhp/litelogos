import { useSyncExternalStore } from "react";
import { BRAND_BY_SLUG, TYPES, TYPE_LABEL, type LogoType } from "./logos";

/**
 * The bundle ("add to cart"): logos picked one by one, each in color or mono, downloaded together as one ZIP. It
 * lives in this browser only (localStorage), so there's no account and nothing is sent to a server.
 */
export type BundleItem = {
  slug: string;
  type: LogoType;
  /** One color (currentColor in SVG, the theme's text color in PNG); only for logos that allow it. */
  mono: boolean;
};

export const BUNDLE_STORAGE_KEY = "liteds:logos-bundle";
export const BUNDLE_MAX = 300;
export const BUNDLE_FILE = "lite-logos-bundle.zip";
/** PNG height in the bundle ZIP. */
export const BUNDLE_PNG = 512;

const EMPTY: BundleItem[] = [];

export const sameItem = (a: Pick<BundleItem, "slug" | "type">, b: Pick<BundleItem, "slug" | "type">) =>
  a.slug === b.slug && a.type === b.type;

/** Keeps only valid, known logos; drops duplicates (the last one wins) and anything over the limit. */
export function sanitize(raw: unknown): BundleItem[] {
  if (!Array.isArray(raw)) return [];
  const out: BundleItem[] = [];
  for (const r of raw) {
    if (!r || typeof r !== "object") continue;
    const { slug, type, mono } = r as Record<string, unknown>;
    const brand = typeof slug === "string" ? BRAND_BY_SLUG.get(slug) : undefined;
    if (!brand || !TYPES.includes(type as LogoType) || !brand.types.includes(type as LogoType)) continue;
    const item = { slug: brand.slug, type: type as LogoType, mono: mono === true && brand.mono };
    const i = out.findIndex((x) => sameItem(x, item));
    if (i >= 0) out[i] = item;
    else out.push(item);
  }
  return out.slice(0, BUNDLE_MAX);
}

/** File name inside the ZIP, e.g. `github-icon` or `github-icon-mono`. */
export function bundleFileName(item: BundleItem) {
  return `${item.slug}-${item.type}${item.mono ? "-mono" : ""}`;
}

export function bundleReadme(items: BundleItem[], siteUrl: string) {
  const lines = items.map((i) => {
    const name = BRAND_BY_SLUG.get(i.slug)?.name ?? i.slug;
    return `  ${bundleFileName(i).padEnd(40)} ${name} · ${TYPE_LABEL[i.type]} · ${i.mono ? "Mono" : "Color"}`;
  });
  return [
    `Lite Logos — your bundle (${items.length} ${items.length === 1 ? "logo" : "logos"})`,
    "",
    "  svg/<file>.svg  SVG (mono uses currentColor)",
    `  png/<file>.png  PNG, ${BUNDLE_PNG}px high`,
    "",
    ...lines,
    "",
    `From Lite Logos, ${siteUrl}. No credit needed.`,
    "Every logo is a trademark of its owner. Use a logo only to refer to its brand (see LICENSE.txt).",
    "",
  ].join("\n");
}

// ---- store ----

let items: BundleItem[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function read() {
  try {
    return sanitize(JSON.parse(localStorage.getItem(BUNDLE_STORAGE_KEY) || "[]"));
  } catch {
    return EMPTY;
  }
}

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  items = read();
  // Keep several open tabs in sync.
  window.addEventListener("storage", (e) => {
    if (e.key !== BUNDLE_STORAGE_KEY) return;
    items = read();
    listeners.forEach((l) => l());
  });
}

function commit(next: BundleItem[]) {
  items = next;
  try {
    if (next.length) localStorage.setItem(BUNDLE_STORAGE_KEY, JSON.stringify(next));
    else localStorage.removeItem(BUNDLE_STORAGE_KEY);
  } catch {
    // Private mode or storage full: the bundle still works until the page is closed.
  }
  listeners.forEach((l) => l());
}

export const bundle = {
  subscribe(listener: () => void) {
    ensureLoaded();
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  get() {
    ensureLoaded();
    return items;
  },
  find(slug: string, type: LogoType) {
    return bundle.get().find((i) => sameItem(i, { slug, type }));
  },
  /** Adds the logo, or updates color/mono if it is already in the bundle. Returns false when full. */
  add(item: BundleItem) {
    const cur = bundle.get();
    const next = sanitize([item])[0];
    if (!next) return false;
    const i = cur.findIndex((x) => sameItem(x, next));
    if (i >= 0) {
      commit(cur.map((x, j) => (j === i ? next : x)));
      return true;
    }
    if (cur.length >= BUNDLE_MAX) return false;
    commit([...cur, next]);
    return true;
  },
  remove(slug: string, type: LogoType) {
    commit(bundle.get().filter((x) => !sameItem(x, { slug, type })));
  },
  setMono(slug: string, type: LogoType, mono: boolean) {
    commit(sanitize(bundle.get().map((x) => (sameItem(x, { slug, type }) ? { ...x, mono } : x))));
  },
  clear() {
    commit(EMPTY);
  },
};

export function useBundle() {
  return useSyncExternalStore(bundle.subscribe, bundle.get, () => EMPTY);
}
