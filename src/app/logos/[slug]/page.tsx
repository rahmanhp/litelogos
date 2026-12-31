import { ArrowRightStrokeIcon, InformationStrokeIcon } from "@liteds/icons-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { PlatformTabs } from "@/components/docs/platform-tabs";
import { PreviewFrame } from "@/components/docs/preview-frame";
import { ArrowLink } from "@/components/home/section";
import { BrandActions, VariantCard } from "@/components/logos/brand-tool";
import { LogoActions, LogoInstall, LogoPreviewCode, LogoPrompt } from "@/components/logos/logo-code";
import { LogoInUse } from "@/components/logos/logo-in-use";
import { RelatedLogos } from "@/components/logos/related-logos";
import { PageShell } from "@/components/site/page-shell";
import { en as copy } from "@/content/en";
import { partsOf } from "@/content/logo-page";
import { brandDetails } from "@/lib/brand-server";
import { BRANDS, BRAND_BY_SLUG, type Brand, CATEGORIES, TYPE_LABEL, logoOf, svgPath } from "@/lib/logos";
import { DOC_ENTRIES } from "@/lib/nav";
import { pageSocial } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

const t = copy.detail;
const LOGOS_ENTRY = DOC_ENTRIES.find((entry) => entry.page.slug === "logos")!.page;
const describe = (brand: Brand) => t.description(brand.name, brand.types.map((type) => TYPE_LABEL[type].toLowerCase()));

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return BRANDS.map((brand) => ({ slug: brand.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const brand = BRAND_BY_SLUG.get((await params).slug);
  if (!brand) return {};
  return {
    ...pageSocial(t.title(brand.name), describe(brand), `/logos/${brand.slug}`),
    keywords: [`${brand.name} logo`, `${brand.name} svg`, `${brand.name} icon`, brand.category.toLowerCase()],
  };
}

const categoryHref = (category: string) => `/logos?category=${encodeURIComponent(category)}`;

function Section({ id, title, lead, action, children }: { id: string; title: string; lead?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-12 border-t border-line pt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id={id} className="scroll-mt-24 text-h2 text-fg">
          {title}
        </h2>
        {action}
      </div>
      {lead && <p className="mt-2 text-body text-pretty text-fg-muted">{lead}</p>}
      {children}
    </section>
  );
}

/** The page of a brand: its logos to copy and download, then the logo in use, its code per platform, a prompt and the brand's rules. */
export default async function BrandPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const brand = BRAND_BY_SLUG.get(slug);
  if (!brand) notFound();

  const website = brandDetails(slug)?.website;
  const siblings = BRANDS.filter((other) => other.category === brand.category);
  const at = siblings.indexOf(brand);
  const neighbour = (other: Brand | undefined) => (other ? { label: other.name, href: `/logos/${other.slug}` } : null);
  const related = siblings.filter((other) => other !== brand).slice(0, 8);
  const total = CATEGORIES.find((category) => category.name === brand.category)?.count ?? 0;
  const crumbs = [
    { label: LOGOS_ENTRY.label, href: "/logos" },
    { label: brand.category, href: categoryHref(brand.category) },
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ImageObject",
      name: `${brand.name} logo`,
      description: describe(brand),
      contentUrl: absoluteUrl(svgPath(logoOf(brand))),
      encodingFormat: "image/svg+xml",
      acquireLicensePage: absoluteUrl("/trademarks"),
      creditText: brand.name,
      copyrightNotice: t.trademarkNotice(brand.name),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [...crumbs, { label: brand.name, href: `/logos/${slug}` }].map(({ label, href }, index) => ({ "@type": "ListItem", position: index + 1, name: label, item: absoluteUrl(href) })),
    },
  ];

  return (
    <PageShell href={`/logos/${slug}`} title={brand.name} description={describe(brand)} crumbs={crumbs} pager={{ prev: neighbour(siblings[at - 1]), next: neighbour(siblings[at + 1]) }}>
      <div data-md="skip" className="mt-6 flex flex-col gap-6">
        <BrandActions brand={brand} />
        <div className="@container">
          <div className="grid gap-4 @md:grid-cols-2">
            {brand.types.map((type) => (
              <VariantCard key={type} brand={brand} type={type} />
            ))}
          </div>
        </div>
      </div>

      <Section id="in-use" title={t.inUse.title} lead={t.inUse.text}>
        <div className="mt-5 flex flex-col gap-4">
          <PlatformTabs />
          <LogoActions brand={brand} />
        </div>
        <div data-md="preview" className="mt-6">
          <PreviewFrame label={t.inUse.preview(brand.name)} parts={partsOf(brand)} hint={t.inUse.hint} note={t.inUse.note} code={<LogoPreviewCode brand={brand} />}>
            <LogoInUse brand={brand} />
          </PreviewFrame>
        </div>
      </Section>

      <Section id="install" title={t.install.title}>
        <LogoInstall brand={brand} />
      </Section>

      <Section id="prompt" title={t.prompt.title} lead={t.prompt.text(brand.name)}>
        <LogoPrompt brand={brand} />
      </Section>

      <Section id="guidelines" title={t.guidelines.title}>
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
      </Section>

      {related.length > 0 && (
        <Section
          id="related"
          title={t.moreIn(brand.category)}
          action={
            <ArrowLink href={categoryHref(brand.category)} className="text-small">
              {t.seeAll(total)}
            </ArrowLink>
          }
        >
          <RelatedLogos slugs={related.map((other) => other.slug)} />
        </Section>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </PageShell>
  );
}
