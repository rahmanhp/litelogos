import { GridFourStrokeIcon, PlusStrokeIcon, ShieldCheckStrokeIcon } from "@liteds/icons-react";
import { Badge } from "@liteds/react/badge";
import { Button } from "@liteds/react/button";
import NextLink from "@/components/site/link";
import { OpenSearchButton } from "@/components/site/open-search-button";
import { en as copy } from "@/content/en";
import { CATEGORIES, LOGOS } from "@/lib/logos";

const t = copy.notFound;

const PAGES = [
  { href: "/logos", icon: GridFourStrokeIcon, title: t.pages.logos.title, text: t.pages.logos.text(LOGOS.length, CATEGORIES.length) },
  { href: "/request-a-logo", icon: PlusStrokeIcon, title: t.pages.request.title, text: t.pages.request.text },
  { href: "/trademarks", icon: ShieldCheckStrokeIcon, title: t.pages.trademarks.title, text: t.pages.trademarks.text },
];

/** Figma `404`: what happened, two ways on (browse or search) and the popular pages. */
export default function NotFound() {
  return (
    <main id="content" className="mx-auto flex w-full max-w-260 flex-1 flex-col items-center px-5 py-20 text-center md:px-8 md:py-28">
      <Badge variant="secondary" className="bg-primary-subtle text-link">
        {t.badge}
      </Badge>
      <h1 className="mt-5 text-display-mobile text-fg md:text-display">{t.title}</h1>
      <p className="mt-4 max-w-160 text-body-lg text-fg-muted">{t.text(LOGOS.length)}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button size="lg" asChild>
          <NextLink href="/logos">
            <GridFourStrokeIcon aria-hidden="true" />
            {t.browse}
          </NextLink>
        </Button>
        <OpenSearchButton label={t.search} />
      </div>

      <h2 className="mt-16 text-small font-medium text-fg-muted">{t.popular}</h2>
      <ul className="mt-4 grid w-full gap-4 text-left md:grid-cols-3">
        {PAGES.map(({ href, icon: Icon, title, text }) => (
          <li key={href}>
            <NextLink href={href} className="flex h-full flex-col gap-2 rounded-lg border border-line bg-surface p-6 transition-colors hover:bg-muted">
              <span aria-hidden="true" className="mb-3 grid size-10 place-items-center rounded-md border border-line bg-bg text-link">
                <Icon className="size-4" />
              </span>
              <span className="text-h5 text-fg">{title}</span>
              <span className="text-small text-fg-muted">{text}</span>
            </NextLink>
          </li>
        ))}
      </ul>
    </main>
  );
}
