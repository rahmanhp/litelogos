import { FamilyLinks, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { SITE } from "@/lib/site";
import { homeJsonLd, jsonLdScript } from "@/lib/structured-data";

const HIGHLIGHTS = [
  { title: "Clean and consistent", text: "Every logo cleaned to the same grid and padding, optimized and safe to paste." },
  { title: "Every variant", text: "Icon and wordmark, brand color and mono, light and dark: whatever the brand has." },
  { title: "Your format", text: "Copy as SVG, JSX, data URI or CDN URL, or download PNG. npm and Figma follow." },
];

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(homeJsonLd()) }} />
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col justify-center px-4 py-16 sm:px-6 sm:py-24">
        <p className="inline-flex h-7 items-center self-start rounded-full border border-line-strong px-3 text-[13px] font-medium text-fg-muted">
          Coming soon
        </p>
        <h1 className="mt-6 text-[40px] leading-[1.05] font-semibold tracking-[-0.035em] text-balance sm:text-[56px]">
          {SITE.tagline}
        </h1>
        <p className="mt-5 text-[17px] leading-relaxed text-fg-muted text-pretty">
          Lite Logos is a free library of brand logos as clean SVGs: apps, dev tools, tech and everyday brands, ready
          to drop into a landing page, a deck or your code.
        </p>

        <section aria-labelledby="highlights" className="mt-14">
          <h2 id="highlights" className="text-[13px] font-medium text-fg-muted">
            What’s coming
          </h2>
          <ul className="mt-4 grid gap-6 sm:grid-cols-3 sm:gap-4">
            {HIGHLIGHTS.map((item) => (
              <li key={item.title}>
                <h3 className="text-[14px] font-medium text-fg">{item.title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-fg-muted">{item.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="family" className="mt-16">
          <h2 id="family" className="text-[13px] font-medium text-fg-muted">
            Part of the Lite family
          </h2>
          <div className="mt-4">
            <FamilyLinks />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
