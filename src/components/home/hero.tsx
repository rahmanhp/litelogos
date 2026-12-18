import { ArrowRightStrokeIcon } from "@liteds/icons-react";
import { Button } from "@liteds/react/button";
import NextLink from "next/link";
import { LogoImage } from "@/components/logo-image";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { BRANDS, BRAND_BY_SLUG, CATEGORIES, FEATURED, LOGOS, logoOf, type Brand } from "@/lib/logos";
import { hrefOf } from "@/lib/nav";
import { SITE } from "@/lib/site";
import { GUTTER } from "./section";

const t = copy.home;

const featured = FEATURED.map((slug) => BRAND_BY_SLUG.get(slug)).filter((brand): brand is Brand => brand !== undefined);

/** The sample rows of the hero card (Figma `Hero / Logos`): featured icons, wordmarks, and logos in mono. */
export const SAMPLE = [
  { label: t.strip.icon, logos: featured.filter((b) => b.types.includes("icon")).slice(0, 12).map((b) => logoOf(b, "icon")), mono: false },
  { label: t.strip.wordmark, logos: featured.filter((b) => b.types.includes("wordmark")).slice(0, 5).map((b) => logoOf(b, "wordmark")), mono: false },
  { label: t.strip.mono, logos: featured.filter((b) => b.mono && b.types.includes("icon")).slice(0, 12).map((b) => logoOf(b, "icon")), mono: true },
];

/** Figma `Hero`: ecosystem badge, Display/Hero headline, lead and actions, four stats and the logo card. */
export function Hero() {
  const stats = [
    { value: LOGOS.length.toLocaleString("en-US"), label: t.stats.logos },
    { value: String(CATEGORIES.length), label: t.stats.categories },
    { value: BRANDS.length.toLocaleString("en-US"), label: t.stats.brands },
    { value: "SVG", label: t.stats.format },
  ];
  return (
    <div className="border-b border-line">
      <div className="relative overflow-hidden">
        {/*
          Figma `Hero glow`: three blurred circles (layer blur 220 → CSS blur 110px). Their sizes stay fixed while their
          left edges sit at the same share of the width on every breakpoint. The glow fades out above the stats, so
          their labels sit on the page color and keep their contrast.
        */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden mask-b-from-50%">
          <div className="absolute top-[-453px] left-[48.6%] size-[1100px] rounded-full bg-primary-subtle blur-[110px]" />
          <div className="absolute top-[262px] left-[69.4%] size-[800px] rounded-full bg-primary blur-[110px]" />
          <div className="absolute top-[418px] left-[-22.2%] size-[760px] rounded-full bg-primary-subtle blur-[110px]" />
        </div>
        <div className={cn(GUTTER, "relative flex flex-col gap-10 pt-10 pb-10 md:pt-18")}>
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
              {hrefOf("") && (
                <Button asChild size="lg" variant="secondary">
                  <NextLink href={hrefOf("")!}>{t.start}</NextLink>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className={cn(GUTTER, "flex flex-col gap-10 pb-12 md:pb-20")}>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse gap-1 border-t border-line pt-4">
              <dt className="text-small text-fg-muted">{stat.label}</dt>
              <dd className="text-h1 text-fg">{stat.value}</dd>
            </div>
          ))}
        </dl>

        <div aria-hidden="true" className="flex flex-col gap-3 overflow-hidden rounded-xl border border-line bg-surface p-4 shadow-md md:p-6">
          {SAMPLE.map((row) => (
            <div key={row.label} className="flex items-center gap-4">
              <span className="w-16 shrink-0 text-small text-fg-muted md:w-24">{row.label}</span>
              <div className="flex min-w-0 flex-1 gap-2 overflow-hidden md:justify-between">
                {row.logos.map((logo) => (
                  <span
                    key={logo.id}
                    className={cn(
                      "flex h-11 shrink-0 items-center justify-center rounded-lg border border-line bg-bg text-fg",
                      logo.type === "icon" ? "w-11" : "w-24 px-3 md:w-32",
                    )}
                  >
                    <LogoImage logo={logo} mono={row.mono} height={logo.type === "icon" ? 20 : 22} maxWidth={logo.type === "icon" ? 24 : 96} eager />
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
