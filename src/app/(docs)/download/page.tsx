import { DownloadSimpleStrokeIcon } from "@liteds/icons-react";
import { Badge } from "@liteds/react/badge";
import { Button } from "@liteds/react/button";
import type { ReactNode } from "react";
import { Code } from "@/components/docs/code";
import { CopyUrl } from "@/components/download/copy-url";
import { ArrowLink } from "@/components/home/section";
import { PageShell } from "@/components/site/page-shell";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { getPageEntry, hrefOf } from "@/lib/nav";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

const t = copy.download;
const { group, href, page } = getPageEntry("download")!;
const CDN_EXAMPLE = `${SITE.cdn}/icon/github.svg`;

export const metadata = pageMeta(getPageEntry("download")!);

function Card({ eyebrow, title, text, badge, className, children }: { eyebrow: string; title: string; text: string; badge?: string; className?: string; children: ReactNode }) {
  return (
    <section className={cn("flex min-w-0 flex-col gap-2 rounded-xl border border-line bg-surface p-6", className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-small text-fg-muted">{eyebrow}</p>
        {badge && (
          <Badge variant="secondary" size="sm">
            {badge}
          </Badge>
        )}
      </div>
      <h2 className="text-h3 text-fg wrap-anywhere">{title}</h2>
      <p className="text-body text-fg-muted">{text}</p>
      <div className="mt-auto flex flex-col gap-4 pt-4">{children}</div>
    </section>
  );
}

function External({ href: url, children }: { href: string; children: ReactNode }) {
  return (
    <Button asChild variant="secondary" className="self-start">
      <a href={url} target="_blank" rel="noopener">
        {children}
        <span className="sr-only"> {copy.newTab}</span>
      </a>
    </Button>
  );
}

/** The packages of a group, each with a link to its setup page. */
function Packages({ list }: { list: Record<string, { name: string; text: string; docs: string }> }) {
  return (
    <dl className="grid gap-x-8 gap-y-4 @sm:grid-cols-2">
      {Object.entries(list).map(([slug, item]) => (
        <div key={slug} className="flex flex-col gap-1 border-t border-line pt-4">
          <dt className="font-mono text-body font-semibold wrap-anywhere text-fg">{item.name}</dt>
          <dd className="text-body text-fg-muted">{item.text}</dd>
          <dd>
            <ArrowLink href={hrefOf(slug)} className="text-small">
              {item.docs}
            </ArrowLink>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** The ZIPs with every logo, a bundle or one logo, the CDN, Figma, then the packages for the web and for apps. */
export default function DownloadPage() {
  return (
    <PageShell href={href} title={page.label} description={page.description} crumbs={[group!]}>
      <div className="@container mt-10">
        <div className="grid gap-4 @sm:grid-cols-2">
          <Card eyebrow={t.zip.eyebrow} title={t.zip.title} text={t.zip.text} className="@sm:col-span-2">
            <div className="flex flex-wrap gap-2">
              {(["color", "mono-black", "mono-white"] as const).map((color) => (
                <Button key={color} asChild variant={color === "color" ? "primary" : "secondary"}>
                  <a href={`/downloads/lite-logos-v${SITE.version}-${color}.zip`} download>
                    <DownloadSimpleStrokeIcon aria-hidden="true" />
                    {t.zip[color]}
                  </a>
                </Button>
              ))}
            </div>
          </Card>
          <Card eyebrow={t.one.eyebrow} title={t.one.title} text={t.one.text}>
            <ArrowLink href={hrefOf("logos")} className="text-small">
              {t.one.link}
            </ArrowLink>
          </Card>
          <Card eyebrow={t.single.eyebrow} title={t.single.title} text={t.single.text}>
            <ArrowLink href={hrefOf("logos")} className="text-small">
              {t.single.link}
            </ArrowLink>
          </Card>
          <Card eyebrow={t.cdn.eyebrow} title={t.cdn.title} text={t.cdn.text} className="@sm:col-span-2">
            <Code code={CDN_EXAMPLE} title={t.cdn.label} className="[&_pre]:whitespace-pre-wrap [&_pre]:[overflow-wrap:anywhere]" />
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <CopyUrl url={CDN_EXAMPLE} />
              <ArrowLink href={hrefOf("svg")} className="self-center text-small">
                {t.cdn.docs}
              </ArrowLink>
            </div>
          </Card>
          <Card eyebrow={t.library.eyebrow} title={t.library.title} text={t.library.text}>
            <External href={SITE.figmaFileUrl}>{t.library.open}</External>
          </Card>
          <Card eyebrow={t.plugin.eyebrow} title={t.plugin.title} text={t.plugin.text} badge={SITE.figmaPluginUrl ? undefined : t.plugin.soon}>
            {SITE.figmaPluginUrl && <External href={SITE.figmaPluginUrl}>{t.plugin.open}</External>}
            <ArrowLink href={hrefOf("figma-plugin")} className="text-small">
              {t.plugin.docs}
            </ArrowLink>
          </Card>
          <Card eyebrow={t.web.eyebrow} title={t.web.title} text={t.web.text} className="@sm:col-span-2">
            <Packages list={t.web.list} />
          </Card>
          <Card eyebrow={t.apps.eyebrow} title={t.apps.title} text={t.apps.text} className="@sm:col-span-2">
            <Packages list={t.apps.list} />
          </Card>
        </div>
      </div>
    </PageShell>
  );
}
