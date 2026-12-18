import { ArrowRightStrokeIcon, InformationStrokeIcon } from "@liteds/icons-react";
import { Badge } from "@liteds/react/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@liteds/react/breadcrumb";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@liteds/react/tabs";
import type { Metadata } from "next";
import NextLink from "next/link";
import { notFound } from "next/navigation";
import { Code } from "@/components/docs/code";
import { LogoImage } from "@/components/logo-image";
import { BrandActions, VariantCard } from "@/components/logos/brand-tool";
import { en as copy } from "@/content/en";
import { BRANDS, BRAND_BY_SLUG, CATEGORIES, TYPE_LABEL, logoOf, svgPath, usageSnippets } from "@/lib/logos";
import { brandDetails } from "@/lib/brand-server";
import { pageSocial } from "@/lib/seo";
import { SITE } from "@/lib/site";

const t = copy.detail;
const TABS = ["react", "svg", "html"] as const;

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return BRANDS.map((brand) => ({ slug: brand.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const brand = BRAND_BY_SLUG.get((await params).slug);
  if (!brand) return {};
  return {
    ...pageSocial(t.title(brand.name), t.description(brand.name, brand.types.map((ty) => TYPE_LABEL[ty].toLowerCase())), `/logos/${brand.slug}`),
    keywords: [`${brand.name} logo`, `${brand.name} svg`, `${brand.name} icon`, brand.category.toLowerCase()],
  };
}

const categoryHref = (category: string) => `/logos?category=${encodeURIComponent(category)}`;

/** Figma `Brand page`: one static page per brand, with both variants, How to use, brand guidelines and More in its category. */
export default async function BrandPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const brand = BRAND_BY_SLUG.get(slug);
  if (!brand) notFound();

  const snippets = usageSnippets(brand);
  const website = brandDetails(slug)?.website;
  const related = BRANDS.filter((b) => b.category === brand.category && b.slug !== slug).slice(0, 10);
  const total = CATEGORIES.find((c) => c.name === brand.category)?.count ?? 0;
  const main = logoOf(brand);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ImageObject",
      name: `${brand.name} logo`,
      description: t.description(brand.name, brand.types.map((ty) => TYPE_LABEL[ty].toLowerCase())),
      contentUrl: `${SITE.url}${svgPath(main)}`,
      encodingFormat: "image/svg+xml",
      acquireLicensePage: `${SITE.url}/trademarks`,
      creditText: brand.name,
      copyrightNotice: t.trademarkNotice(brand.name),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t.breadcrumb, item: `${SITE.url}/logos` },
        { "@type": "ListItem", position: 2, name: brand.category, item: `${SITE.url}${categoryHref(brand.category)}` },
        { "@type": "ListItem", position: 3, name: brand.name, item: `${SITE.url}/logos/${slug}` },
      ],
    },
  ];

  return (
    <main id="content" className="mx-auto w-full max-w-240 flex-1 px-5 pt-10 pb-20 md:px-8">
      <Breadcrumb aria-label={copy.docs.breadcrumb}>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <NextLink href="/logos">{t.breadcrumb}</NextLink>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <NextLink href={categoryHref(brand.category)}>{brand.category}</NextLink>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{brand.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex items-center gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-xl border border-line bg-surface text-fg">
              <LogoImage logo={main} height={main.type === "icon" ? 32 : 16} maxWidth={44} eager />
            </span>
            <h1 className="text-display-mobile text-fg md:text-h1 lg:text-display">{brand.name}</h1>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="secondary" size="sm">{brand.category}</Badge>
            <Badge variant="secondary" size="sm">{brand.types.map((ty) => TYPE_LABEL[ty]).join(" · ")}</Badge>
          </div>
          <p className="max-w-140 text-body-lg text-fg-muted">{t.description(brand.name, brand.types.map((ty) => TYPE_LABEL[ty].toLowerCase()))}</p>
        </div>
        <BrandActions brand={brand} />
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {brand.types.map((type) => (
          <VariantCard key={type} brand={brand} type={type} />
        ))}
      </div>

      <section aria-labelledby="how-to-use" className="mt-16 border-t border-line pt-10">
        <h2 id="how-to-use" className="text-h3 text-fg">
          {t.howToUse}
        </h2>
        <Tabs defaultValue="react" className="mt-5">
          <TabsList variant="pill">
            {TABS.map((tab) => (
              <TabsTrigger key={tab} value={tab}>
                {t.tabs[tab]}
              </TabsTrigger>
            ))}
          </TabsList>
          {TABS.map((tab) => (
            <TabsContent key={tab} value={tab} className="mt-4 flex flex-col gap-3">
              {snippets[tab].install && <Code code={snippets[tab].install} language="bash" />}
              <Code code={snippets[tab].code} language={snippets[tab].language} />
            </TabsContent>
          ))}
        </Tabs>
      </section>

      <section aria-labelledby="guidelines" className="mt-16 border-t border-line pt-10">
        <h2 id="guidelines" className="text-h3 text-fg">
          {t.guidelines.title}
        </h2>
        <ul className="mt-5 flex list-disc flex-col gap-2 pl-5 text-body text-fg-muted marker:text-link">
          {t.guidelines.items(brand.name).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        {website && (
          <a
            href={website}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="mt-5 inline-flex items-center gap-1 text-small font-medium text-link hover:underline"
          >
            {t.guidelines.website(brand.name)}
            <ArrowRightStrokeIcon aria-hidden="true" className="size-4" />
            <span className="sr-only"> {copy.newTab}</span>
          </a>
        )}
        <div role="note" className="mt-6 flex gap-3 rounded-lg border border-warning/30 bg-warning-subtle p-4">
          <InformationStrokeIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
          <div className="flex flex-col gap-1">
            <p className="text-small font-medium text-fg">{t.guidelines.noticeTitle}</p>
            <p className="text-small text-fg-muted">{t.trademarkNotice(brand.name)}</p>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="related" className="mt-16 border-t border-line pt-10">
          <h2 id="related" className="text-h3 text-fg">
            {t.moreIn(brand.category)}
          </h2>
          <ul className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2">
            {related.map((r) => (
              <li key={r.slug}>
                <NextLink
                  href={`/logos/${r.slug}`}
                  className="flex aspect-[6/7] flex-col items-center justify-center gap-2.5 rounded-lg border border-line px-1.5 text-fg transition-colors hover:bg-muted"
                >
                  <span className="grid h-8 w-full place-items-center">
                    <LogoImage logo={logoOf(r)} height={logoOf(r).type === "icon" ? 28 : 18} maxWidth={68} />
                  </span>
                  <span className="w-full truncate text-center text-caption text-fg-muted">{r.name}</span>
                </NextLink>
              </li>
            ))}
          </ul>
          <NextLink href={categoryHref(brand.category)} className="mt-5 inline-flex items-center gap-1 text-small font-medium text-link hover:underline">
            {t.seeAll(total, brand.category)}
            <ArrowRightStrokeIcon aria-hidden="true" className="size-4" />
          </NextLink>
        </section>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </main>
  );
}
