import { BRAND_ROWS, CATEGORY_NAMES, type LogoArt } from "@/generated/brands";
import { SITE } from "./site";

export const TYPES = ["icon", "wordmark"] as const;
export type LogoType = (typeof TYPES)[number];

export const TYPE_LABEL: Record<LogoType, string> = { icon: "Icon", wordmark: "Wordmark" };

/** One brand, as the site needs it on the client (the full manifest entry stays server-side: `brand-server.ts`). */
export type Brand = {
  slug: string;
  name: string;
  /** The export name in the packages: `GithubLogo` (the data export is `githubLogo`). */
  code: string;
  category: string;
  /** The sub-group of the Indonesian collection ("Financing", "Bank"…), searchable. */
  group?: string;
  types: LogoType[];
  /** Whether the logo can be drawn in one color (the packages' `mono`). */
  mono: boolean;
};

/** `github` → `GithubLogo`, as in the packages. */
export const componentName = (slug: string) => slug.split("-").map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join("") + "Logo";

const ARTS = new Map<string, Partial<Record<LogoType, Exclude<LogoArt, 0>>>>();
export const BRANDS: Brand[] = BRAND_ROWS.map(([slug, name, category, group, mono, icon, wordmark]) => {
  ARTS.set(slug, { ...(icon ? { icon } : {}), ...(wordmark ? { wordmark } : {}) });
  return {
    slug,
    name,
    code: componentName(slug),
    category: CATEGORY_NAMES[category],
    ...(group ? { group } : {}),
    types: TYPES.filter((type) => (type === "icon" ? icon : wordmark)),
    mono: mono === 1,
  };
});
export const BRAND_BY_SLUG = new Map(BRANDS.map((brand) => [brand.slug, brand]));

/** One logo: a brand in one type. The grid, bundle and downloads work on logos. */
export type Logo = {
  /** `github:icon` */
  id: string;
  brand: Brand;
  type: LogoType;
  width: number;
  height: number;
  /** Drawn in the text color on screen (a black or white one-color logo), so it shows in Light and Dark. */
  ink: boolean;
  /** A wordmark with black lettering that has a white-lettering copy for Dark (`svgDarkPath`). */
  darkText: boolean;
};

/** Brands shown first when browsing everything (the order of the Figma Logos page), then A–Z. */
export const FEATURED = [
  "github", "figma", "slack", "notion", "spotify", "google", "vercel", "discord", "react", "nextjs", "vue", "svelte",
  "angular", "tailwindcss", "typescript", "javascript", "python", "docker", "kubernetes", "netlify", "supabase",
  "firebase", "postgresql", "mongodb", "redis", "cloudflare", "openai", "anthropic", "claude", "apple", "android",
  "linux-tux", "chrome", "firefox", "instagram", "linkedin", "whatsapp", "telegram", "paypal", "mastercard", "shopify",
  "dribbble",
];
const RANK = new Map(FEATURED.map((slug, i) => [slug, i]));
const byRank = (a: Brand, b: Brand) =>
  (RANK.get(a.slug) ?? Infinity) - (RANK.get(b.slug) ?? Infinity) || a.name.localeCompare(b.name, "en");

export const logoId = (slug: string, type: LogoType) => `${slug}:${type}`;

function toLogo(brand: Brand, type: LogoType): Logo {
  const [width, height, ink] = ARTS.get(brand.slug)![type]!;
  return { id: logoId(brand.slug, type), brand, type, width, height, ink: ink === 1, darkText: ink === 2 };
}

/** Every logo: all icons (featured brands first, then A–Z), then all wordmarks in the same order. */
export const LOGOS: Logo[] = TYPES.flatMap((type) =>
  [...BRANDS].sort(byRank).filter((brand) => brand.types.includes(type)).map((brand) => toLogo(brand, type)),
);
export const LOGO_BY_ID = new Map(LOGOS.map((logo) => [logo.id, logo]));

/** The brand's logo in a type, falling back to the type it has (as the packages do). */
export function logoOf(brand: Brand, type: LogoType = "icon"): Logo {
  return LOGO_BY_ID.get(logoId(brand.slug, brand.types.includes(type) ? type : brand.types[0]))!;
}

/** Categories by number of logos, most first. */
export const CATEGORIES: { name: string; count: number }[] = Object.entries(
  LOGOS.reduce<Record<string, number>>((acc, logo) => {
    acc[logo.brand.category] = (acc[logo.brand.category] ?? 0) + 1;
    return acc;
  }, {}),
)
  .map(([name, count]) => ({ name, count }))
  .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

export const categorySlug = (name: string) => name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Where the logo file is served on this site (the same path as on the CDN). */
export const svgPath = (logo: Pick<Logo, "type" | "brand">) => `/svg/${logo.type}/${logo.brand.slug}.svg`;

/** The Dark copy of a `darkText` wordmark (site only, not on the CDN): its black lettering in white. */
export const svgDarkPath = (logo: Pick<Logo, "type" | "brand">) => `/svg-dark/${logo.type}/${logo.brand.slug}.svg`;

const cache = new Map<string, Promise<string>>();

/** Loads one logo's SVG file; each file is fetched once per session. */
export function loadSvg(logo: Logo): Promise<string> {
  let pending = cache.get(logo.id);
  if (!pending) {
    pending = fetch(svgPath(logo)).then((res) => {
      if (!res.ok) throw new Error(`Failed to load ${logo.id} (${res.status})`);
      return res.text();
    });
    pending.catch(() => cache.delete(logo.id));
    cache.set(logo.id, pending);
  }
  return pending;
}

/** Width for a height, keeping the logo's proportions (as the packages do). */
export const widthFor = (logo: Pick<Logo, "width" | "height">, height: number) =>
  Math.round((height * logo.width * 100) / logo.height) / 100;

/** The SVG in one color: every fill and stroke becomes `color` (currentColor by default), as `mono` does in code. */
export function toMono(svg: string, color = "currentColor") {
  return svg
    .replace(/\b(fill|stroke|stop-color)="(?!none")[^"]*"/g, `$1="${color}"`)
    .replace(/\b(fill|stroke|stop-color):\s*(?!none)[^;"]+/g, `$1:${color}`);
}

/** The SVG at a height (the width follows), in color or mono. */
export function sized(svg: string, logo: Logo, height: number, mono: false | string = false) {
  const out = svg.replace(/^<svg([^>]*?)\swidth="[^"]*"\sheight="[^"]*"/, `<svg$1 width="${widthFor(logo, height)}" height="${height}"`);
  return mono ? toMono(out, mono) : out;
}

/** The data export of a brand in `@liteds/logos`: `githubLogo`. */
export const dataName = (brand: Brand) => brand.code.charAt(0).toLowerCase() + brand.code.slice(1);

const typeProp = (logo: Logo) => (logo.type === "wordmark" ? ` type="wordmark"` : "");
const monoProp = (mono: boolean) => (mono ? " mono" : "");

/** How to use the logo from the React package, as shown in the Code format tabs. */
export function reactUsage(logo: Logo, mono = false, size = 32) {
  return `import { ${logo.brand.code} } from "@liteds/logos-react";\n\n<${logo.brand.code}${typeProp(logo)} size={${size}}${monoProp(mono)} />`;
}

/** The logo as an <img> from the CDN. */
export function htmlUsage(logo: Logo, height = 32) {
  return `<img src="${SITE.cdn}/${logo.type}/${logo.brand.slug}.svg"\n     width="${widthFor(logo, height)}" height="${height}" alt="${logo.brand.name}" />`;
}

/** "How to use" on the brand page: install and use the logo from React, as an SVG file, or as HTML. */
export function usageSnippets(brand: Brand) {
  const logo = logoOf(brand);
  return {
    react: {
      install: "npm install @liteds/logos-react",
      code: `import { ${brand.code} } from "@liteds/logos-react";\n\nexport function SignIn() {\n  return (\n    <button type="button">\n      <${brand.code}${typeProp(logo)} size={20} title="" /> Sign in with ${brand.name}\n    </button>\n  );\n}`,
      language: "tsx",
    },
    svg: {
      install: "npm install @liteds/logos",
      code: `import { ${dataName(brand)}, toSvg } from "@liteds/logos";\n\nbutton.innerHTML = toSvg(${dataName(brand)}, { ${logo.type === "wordmark" ? `type: "wordmark", ` : ""}size: 20, title: "" });`,
      language: "js",
    },
    html: {
      install: null,
      code: htmlUsage(logo),
      language: "html",
    },
  } as const;
}

/** The SVG as a React component (Copy JSX). */
export function toJsx(logo: Logo, svg: string, mono = false) {
  const body = (mono ? toMono(svg) : svg)
    .replace(/^<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "")
    .replace(/\s([a-z]+(?:-[a-z]+)+)=/g, (_, name: string) =>
      name.startsWith("data-") || name.startsWith("aria-") ? ` ${name}=` : ` ${name.replace(/-([a-z])/g, (__, c: string) => c.toUpperCase())}=`,
    )
    .replace(/\sxlink:href=/g, " href=")
    .replace(/\sclass=/g, " className=")
    .replace(/\sstyle="([^"]*)"/g, (_, css: string) => {
      const pairs = css
        .split(";")
        .map((d) => d.trim())
        .filter(Boolean)
        .map((d) => {
          const [k, ...v] = d.split(":");
          return `${k.trim().replace(/-([a-z])/g, (__, c: string) => c.toUpperCase())}: ${JSON.stringify(v.join(":").trim())}`;
        });
      return ` style={{ ${pairs.join(", ")} }}`;
    });
  const name = logo.type === "wordmark" ? `${logo.brand.code.replace(/Logo$/, "")}Wordmark` : logo.brand.code;
  return `export function ${name}(props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={${widthFor(logo, 32)}}
      height={32}
      viewBox="0 0 ${logo.width} ${logo.height}"
      fill="none"
      role="img"
      aria-label="${logo.brand.name}"
      {...props}
    >
      ${body}
    </svg>
  );
}
`;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Renders an SVG to a PNG `height` pixels high (the width follows the logo). */
export async function svgToPng(svg: string, logo: Pick<Logo, "width" | "height">, height: number): Promise<Blob> {
  const width = Math.round(widthFor(logo, height));
  const img = new Image();
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Could not render the logo"));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d")!.drawImage(img, 0, 0, width, height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG export failed"))), "image/png"),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}
