"use client";

import { CodeBlock } from "@liteds/react/code-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@liteds/react/tabs";
import { useMemo } from "react";
import { InstallCommand, type InstallVariant } from "@/components/docs/install-command";
import { PageActions, type PageActionsData, PromptBox } from "@/components/docs/page-actions";
import { ArrowLink } from "@/components/home/section";
import { en as copy } from "@/content/en";
import { COLORS, LOGO_CODE } from "@/generated/logo-code";
import { type ColoredCommand, type ColoredLines, type ColoredSnippet, FRAMEWORKS, kindOf, mainType, previewSnippet, promptFor, withNames } from "@/lib/logo-code";
import type { Brand } from "@/lib/logos";
import { PACKAGE_MANAGERS, type PackageManager } from "@/lib/package-manager";
import { PLATFORMS } from "@/lib/platforms";
import { usePlatform } from "@/lib/use-platform";

/**
 * The code on the page of a brand. Its colors are made once for all brands (`scripts/logo-code.ts`) and only the names of the
 * brand are filled in here, so a page doesn't carry the code of every platform and framework.
 */

const t = copy.detail.install;
const LANGUAGES: Record<string, string> = copy.docs.code.languages;
const LABELS = { copyLabel: copy.docs.code.copy, copiedLabel: copy.docs.code.copied };

const textOf = (lines: ColoredLines, brand: Brand) => lines.map((line) => withNames(line.map(([text]) => text).join(""), brand)).join("\n");

function Colored({ lines, brand }: { lines: ColoredLines; brand: Brand }) {
  return lines.map((line, index) => (
    <span key={index}>
      {line.map(([text, color], i) => (
        <span key={i} style={{ color: COLORS[color] }}>
          {withNames(text, brand)}
        </span>
      ))}
      {index < lines.length - 1 && "\n"}
    </span>
  ));
}

function Snippet({ snippet, brand, className }: { snippet: ColoredSnippet; brand: Brand; className?: string }) {
  return (
    <CodeBlock code={textOf(snippet.lines, brand)} title={LANGUAGES[snippet.language]} {...LABELS} className={className}>
      <Colored lines={snippet.lines} brand={brand} />
    </CodeBlock>
  );
}

function Command({ command, brand, className }: { command: ColoredCommand; brand: Brand; className?: string }) {
  if ("lines" in command) return <Snippet snippet={command} brand={brand} className={className} />;
  const variants = Object.fromEntries(
    PACKAGE_MANAGERS.map((pm) => [pm, { code: textOf(command.managers[pm], brand), colored: <Colored lines={command.managers[pm]} brand={brand} /> }]),
  ) as Record<PackageManager, InstallVariant>;
  return <InstallCommand variants={variants} label={copy.docs.code.packageManager} names={copy.docs.code.packageManagers} {...LABELS} className={className} />;
}

/** The code of the preview, for the picked platform, without a frame of its own. */
export function LogoPreviewCode({ brand }: { brand: Brand }) {
  return <Snippet snippet={LOGO_CODE.preview[kindOf(brand)][usePlatform()]} brand={brand} className="rounded-none border-0" />;
}

/** Add the package, then use the logo, with a link to the whole guide. */
function Steps({ install, use, guide, brand }: { install?: ColoredCommand; use: ColoredSnippet; guide: string; brand: Brand }) {
  return (
    <>
      {install && (
        <>
          <p className="mt-5 text-body text-fg-muted">{t.package}</p>
          <Command command={install} brand={brand} className="mt-3" />
        </>
      )}
      <p className="mt-5 text-body text-fg-muted">{install ? t.use : t.file}</p>
      <Snippet snippet={use} brand={brand} className="mt-3" />
      <div className="mt-4">
        <ArrowLink href={guide}>{t.guide}</ArrowLink>
      </div>
    </>
  );
}

/** How to install and use the logo on the picked platform. The web has a package per framework, so it gets tabs. */
export function LogoInstall({ brand }: { brand: Brand }) {
  const platform = usePlatform();
  if (platform !== "web") return <Steps install={LOGO_CODE.install[platform]} use={LOGO_CODE.usage[mainType(brand)][platform]} guide={`/setup/${platform}`} brand={brand} />;
  return (
    <Tabs defaultValue="react" className="mt-5">
      <div className="overflow-x-auto">
        <TabsList variant="pill" aria-label={t.framework}>
          {FRAMEWORKS.map((id) => (
            <TabsTrigger key={id} value={id}>
              {copy.docs.frameworks[id]}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {FRAMEWORKS.map((id) => (
        <TabsContent key={id} value={id} className="pt-0">
          <Steps install={id === "svg" ? undefined : LOGO_CODE.frameworkInstall[id]} use={LOGO_CODE.framework[mainType(brand)][id]} guide={`/setup/web/${id}`} brand={brand} />
        </TabsContent>
      ))}
    </Tabs>
  );
}

function useActions(brand: Brand) {
  return useMemo(() => {
    const preview = previewSnippet(brand);
    return Object.fromEntries(PLATFORMS.map(({ id }) => [id, { prompt: promptFor(brand, id), code: preview[id].code }])) as PageActionsData;
  }, [brand]);
}

/** Copy prompt, Copy code, Open in, Copy page and Share. */
export function LogoActions({ brand }: { brand: Brand }) {
  return <PageActions data={useActions(brand)} />;
}

export function LogoPrompt({ brand }: { brand: Brand }) {
  return <PromptBox data={useActions(brand)} />;
}

