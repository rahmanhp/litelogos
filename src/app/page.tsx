import { Hero } from "@/components/home/hero";
import { CallToAction, Categories, Ecosystem, News, Use, Variants } from "@/components/home/sections";
import { en as copy } from "@/content/en";
import { SITE } from "@/lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: SITE.name,
      url: SITE.url,
      description: copy.meta.description,
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE.url}/logos?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    { "@type": "Organization", name: SITE.name, url: SITE.url, parentOrganization: { "@type": "Organization", name: "Lite Design System", url: SITE.ecosystem.lite } },
  ],
};

/** Figma Application / Home: hero, variants, use, categories, ecosystem, what's new and the call to action. */
export default function Home() {
  return (
    <main id="content">
      <Hero />
      <Variants />
      <Use />
      <Categories />
      <Ecosystem />
      <News />
      <CallToAction />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </main>
  );
}
