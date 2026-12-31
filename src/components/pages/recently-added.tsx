import NextLink from "@/components/site/link";
import { LogoImage } from "@/components/logo-image";
import { recentlyAdded } from "@/lib/brand-server";
import { BRAND_BY_SLUG, logoOf } from "@/lib/logos";

/** Request a logo: the newest brands, each a card linking to its page (Figma "Recently added"). */
export function RecentlyAdded({ count = 4 }: { count?: number }) {
  const brands = recentlyAdded(count * 3)
    .map((entry) => BRAND_BY_SLUG.get(entry.slug))
    .filter((brand) => brand !== undefined)
    .slice(0, count);
  return (
    <ul className="mt-5 grid gap-3 sm:grid-cols-2">
      {brands.map((brand) => (
        <li key={brand.slug}>
          <NextLink
            href={`/logos/${brand.slug}`}
            className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3 transition-colors hover:border-line-strong"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-line bg-bg">
              <LogoImage logo={logoOf(brand)} height={24} maxWidth={28} />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-body font-medium text-fg">{brand.name}</span>
              <span className="truncate text-caption text-fg-muted">{brand.category}</span>
            </span>
          </NextLink>
        </li>
      ))}
    </ul>
  );
}
