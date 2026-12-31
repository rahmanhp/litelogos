import { ArrowRightStrokeIcon } from "@liteds/icons-react";
import { Button } from "@liteds/react/button";
import NextLink from "@/components/site/link";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { BRANDS, CATEGORIES, LOGOS, TYPES } from "@/lib/logos";
import { hrefOf } from "@/lib/nav";
import { SITE } from "@/lib/site";
import { LogoRows } from "./logo-rows";
import { GUTTER } from "./section";

const t = copy.home;

/** Ecosystem badge, Display/Hero headline, lead and actions, four stats and the moving rows of logos. */
export function Hero() {
  const stats = [
    { value: LOGOS.length.toLocaleString("en-US"), label: t.stats.logos },
    { value: BRANDS.length.toLocaleString("en-US"), label: t.stats.brands },
    { value: String(CATEGORIES.length), label: t.stats.categories },
    { value: String(TYPES.length), label: t.stats.types },
  ];
  return (
    <div className={cn(GUTTER, "flex flex-col gap-10 pt-10 md:pt-18")}>
      <a
        href={SITE.ecosystem.lite}
        target="_blank"
        rel="noopener"
        className="inline-flex items-center gap-2.5 self-start rounded-full border border-line bg-bg py-1 pr-3.5 pl-1 text-small text-fg transition-colors hover:border-line-strong"
      >
        <span className="rounded-full bg-primary-subtle px-2.5 py-0.5 text-caption font-medium text-link">{t.badge.label}</span>
        {t.badge.text}
        <ArrowRightStrokeIcon aria-hidden="true" className="size-4 text-fg-muted" />
        <span className="sr-only"> {copy.newTab}</span>
      </a>

      <h1 className="text-display-hero-mobile md:text-display-hero-tablet lg:text-display-hero-laptop xl:text-display-hero">
        {t.title.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </h1>

      <div className="flex max-w-150 flex-col gap-8">
        <p className="text-body-lg text-pretty text-fg-muted">{t.lead}</p>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <NextLink href="/logos">
              {t.browse}
              <ArrowRightStrokeIcon aria-hidden="true" />
            </NextLink>
          </Button>
          {hrefOf("get-started") && (
            <Button asChild size="lg" variant="secondary">
              <NextLink href={hrefOf("get-started")!}>{t.start}</NextLink>
            </Button>
          )}
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse gap-1 border-t border-line pt-4">
            <dt className="text-small text-fg-muted">{stat.label}</dt>
            <dd className="text-h1 text-fg">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <LogoRows />
    </div>
  );
}
