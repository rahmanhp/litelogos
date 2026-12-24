import { CodeStrokeIcon, DesktopStrokeIcon, DeviceMobileStrokeIcon, DownloadSimpleStrokeIcon, FileCodeStrokeIcon, GlobeStrokeIcon, GridFourStrokeIcon, LaptopStrokeIcon, LayoutStrokeIcon } from "@liteds/icons-react";
import { Badge } from "@liteds/react/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@liteds/react/breadcrumb";
import { Button } from "@liteds/react/button";
import NextLink from "next/link";
import type { ReactNode } from "react";
import { Code } from "@/components/docs/code";
import { CopyUrl } from "@/components/packages/copy-url";
import { en as copy } from "@/content/en";
import { getPageEntry, hrefOf } from "@/lib/nav";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

const t = copy.packages;
const entry = getPageEntry("packages")!;
const CDN_EXAMPLE = `${SITE.cdn}/icon/github.svg`;
const ZIPS = ["color", "mono-black", "mono-white"] as const;
const zip = (variant: (typeof ZIPS)[number]) => `lite-logos-v${SITE.version}-${variant}.zip`;

/** The native packages, each with the line that installs it. */
const NATIVE = [
  { ...t.native.swift, icon: <LaptopStrokeIcon />, code: `.package(url: "${SITE.swiftPackageUrl}", from: "${SITE.version}")`, language: "swift", href: SITE.swiftPackageUrl, link: t.viewSwift },
  { ...t.native.android, icon: <DeviceMobileStrokeIcon />, code: `implementation("${SITE.mavenId}:${SITE.version}")`, language: "gradle", href: SITE.mavenUrl, link: t.viewMaven },
  { ...t.native.windows, icon: <DesktopStrokeIcon />, code: `dotnet add package ${t.native.windows.name}`, language: "powershell", href: SITE.nugetUrl, link: t.viewNuget },
];

export const metadata = pageMeta(entry);

/** Figma `Packages`: one card per way to use the logos, then the versions. */
export default function PackagesPage() {
  return (
    <main id="content" className="mx-auto w-full max-w-260 flex-1 px-5 pt-10 pb-20 md:px-8">
      <Breadcrumb aria-label={copy.docs.breadcrumb}>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <NextLink href="/">{copy.docs.home}</NextLink>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{t.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <h1 className="mt-4 text-display-mobile text-fg md:text-display">{t.title}</h1>
      <p className="mt-4 max-w-200 text-body-lg text-fg-muted">{t.description}</p>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {t.list.map((pkg) => (
          <Card
            key={pkg.name}
            icon={pkg.docs === "javascript" ? <FileCodeStrokeIcon /> : <CodeStrokeIcon />}
            eyebrow={pkg.eyebrow}
            title={pkg.name}
            text={pkg.text}
          >
            <Code code={`npm install ${pkg.name}`} language="bash" />
            <Actions>
              <Button variant="secondary" asChild>
                <External href={SITE.npm(pkg.name)}>{t.viewNpm}</External>
              </Button>
              {hrefOf(pkg.docs) && <TextLink href={hrefOf(pkg.docs)!}>{t.readDocs}</TextLink>}
            </Actions>
          </Card>
        ))}
        {NATIVE.map(({ icon, code, language, href, link, ...pkg }) => (
          <Card key={pkg.name} icon={icon} eyebrow={pkg.eyebrow} title={pkg.name} text={pkg.text}>
            <Code code={code} language={language} />
            <Actions>
              <Button variant="secondary" asChild>
                <External href={href}>{link}</External>
              </Button>
              {hrefOf(pkg.docs) && <TextLink href={hrefOf(pkg.docs)!}>{t.readDocs}</TextLink>}
            </Actions>
          </Card>
        ))}
        <Card icon={<GlobeStrokeIcon />} eyebrow={t.cdn.eyebrow} title={t.cdn.title} text={t.cdn.text}>
          <Code code={CDN_EXAMPLE} title={t.cdn.label} className="[&_pre]:whitespace-pre-wrap [&_pre]:[overflow-wrap:anywhere]" />
          <Actions>
            <CopyUrl url={CDN_EXAMPLE} />
          </Actions>
        </Card>
        <Card
          id="figma-plugin"
          icon={<LayoutStrokeIcon />}
          eyebrow={t.plugin.eyebrow}
          title={t.plugin.title}
          text={t.plugin.text}
          badge={SITE.figmaPluginUrl ? undefined : t.soon}
        >
          {!SITE.figmaPluginUrl && <p className="text-small text-fg-muted">{t.plugin.review}</p>}
          {SITE.figmaPluginUrl && (
            <Actions>
              <Button asChild>
                <External href={SITE.figmaPluginUrl}>{t.plugin.open}</External>
              </Button>
            </Actions>
          )}
        </Card>
        <Card
          id="figma-library"
          icon={<GridFourStrokeIcon />}
          eyebrow={t.library.eyebrow}
          title={t.library.title}
          text={t.library.text}
          badge={SITE.figmaFileUrl ? undefined : t.soon}
        >
          {!SITE.figmaFileUrl && <p className="text-small text-fg-muted">{t.library.review}</p>}
          {SITE.figmaFileUrl && (
            <Actions>
              <Button variant="secondary" asChild>
                <External href={SITE.figmaFileUrl}>{t.library.duplicate}</External>
              </Button>
            </Actions>
          )}
        </Card>
        <Card icon={<DownloadSimpleStrokeIcon />} eyebrow={t.zip.eyebrow} title={t.zip.title} text={t.zip.text}>
          <Actions>
            {ZIPS.map((variant) => (
              <Button key={variant} variant="secondary" asChild>
                <a href={`/downloads/${zip(variant)}`} download={zip(variant)}>
                  <DownloadSimpleStrokeIcon aria-hidden="true" />
                  {t.zip[variant]}
                </a>
              </Button>
            ))}
          </Actions>
        </Card>
      </div>

      <section aria-labelledby="versions" className="mt-16 border-t border-line pt-10">
        <h2 id="versions" className="text-h2 text-fg">
          {t.versions.title}
        </h2>
        <div tabIndex={0} role="region" aria-labelledby="versions" className="mt-6 overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-120 text-left text-small">
            <thead className="bg-surface text-caption text-fg-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">{t.versions.package}</th>
                <th scope="col" className="px-4 py-3 font-medium">{t.versions.version}</th>
                <th scope="col" className="px-4 py-3 font-medium">{t.versions.changed}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line border-t border-line">
              {[...t.list.map((pkg) => pkg.name), ...NATIVE.map((pkg) => pkg.name), t.versions.plugin].map((name) => (
                <tr key={name}>
                  <td className="px-4 py-3 text-fg">{name}</td>
                  <td className="px-4 py-3 text-fg-muted tabular-nums">{SITE.version}</td>
                  <td className="px-4 py-3 text-fg-muted">{t.versions.first}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

function Card({
  id,
  icon,
  eyebrow,
  title,
  text,
  badge,
  children,
}: {
  id?: string;
  icon: ReactNode;
  eyebrow: string;
  title: string;
  text: string;
  badge?: string;
  children?: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id ?? eyebrow}-title`} className="flex min-w-0 scroll-mt-24 flex-col gap-4 rounded-lg border border-line bg-surface p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-md border border-line bg-bg text-link [&_svg]:size-4">
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-caption text-fg-muted">{eyebrow}</p>
          <h2 id={`${id ?? eyebrow}-title`} className="text-h5 break-words text-fg">
            {title}
          </h2>
        </div>
        {badge && <Badge variant="secondary" size="sm">{badge}</Badge>}
      </div>
      <p className="text-small text-fg-muted">{text}</p>
      {children}
    </section>
  );
}

function Actions({ children }: { children: ReactNode }) {
  return <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-2">{children}</div>;
}

function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <NextLink href={href} className="text-small font-medium text-link hover:underline">
      {children}
    </NextLink>
  );
}

function External({ href, children, ...props }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" {...props}>
      {children}
      <span className="sr-only"> {copy.newTab}</span>
    </a>
  );
}
