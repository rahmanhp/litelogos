"use client";

import { LogoImage } from "@/components/logo-image";
import NextLink from "@/components/site/link";
import { BRAND_BY_SLUG, logoOf } from "@/lib/logos";
import { TILE, TILE_NAME } from "./tile";

/** Eight tiles that lead to other brands: 2 × 4 on a phone, 4 × 2 on a tablet, one row above that. */
export function RelatedLogos({ slugs }: { slugs: string[] }) {
  return (
    <ul className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
      {slugs.map((slug) => {
        const brand = BRAND_BY_SLUG.get(slug)!;
        const logo = logoOf(brand);
        return (
          <li key={slug}>
            <NextLink href={`/logos/${slug}`} className={TILE} title={brand.name}>
              <span className="grid h-14 w-full place-items-center">
                <LogoImage logo={logo} height={logo.type === "icon" ? 40 : 24} maxWidth={72} />
              </span>
              <span className={TILE_NAME}>{brand.name}</span>
            </NextLink>
          </li>
        );
      })}
    </ul>
  );
}
