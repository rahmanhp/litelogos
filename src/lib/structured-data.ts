import { SITE } from "./site";

/** JSON-LD for the home page: the site and the project behind it. */
export function homeJsonLd() {
  const organization = {
    "@type": "Organization",
    "@id": `${SITE.url}/#organization`,
    name: SITE.name,
    url: SITE.url,
    founder: { "@type": "Person", name: SITE.authorFullName },
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE.url}/#website`,
        name: SITE.name,
        url: SITE.url,
        description: SITE.description,
        inLanguage: "en",
        publisher: { "@id": organization["@id"] },
      },
      organization,
    ],
  };
}

/** Serializes JSON-LD for a <script> tag; `<` is escaped so the content can't close the tag. */
export function jsonLdScript(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
