"use client";

import { ArrowRightStrokeIcon, CancelStrokeIcon, CodeStrokeIcon, CopyStrokeIcon, DownloadSimpleStrokeIcon, InformationStrokeIcon } from "@liteds/icons-react";
import { Badge } from "@liteds/react/badge";
import { Button } from "@liteds/react/button";
import { CodeBlock } from "@liteds/react/code-block";
import { IconButton } from "@liteds/react/icon-button";
import { Sheet, SheetContent, SheetTitle } from "@liteds/react/sheet";
import { ToggleGroup, ToggleGroupItem } from "@liteds/react/toggle-group";
import NextLink from "@/components/site/link";
import { useEffect, useRef, useState } from "react";
import { LogoImage } from "@/components/logo-image";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { TYPES, TYPE_LABEL, htmlUsage, logoOf, reactUsage, type Logo, type LogoType } from "@/lib/logos";
import { useWide } from "@/lib/use-wide";
import { AddToBundle } from "./add-to-bundle";
import { useLogoActions } from "./use-logo-actions";

const t = copy.detail;
const FORMATS = ["react", "svg", "html"] as const;
type Format = (typeof FORMATS)[number];

type Props = {
  logo: Logo;
  mono: boolean;
  onTypeChange: (type: LogoType) => void;
  onClose: () => void;
};

/**
 * Figma `Logos` detail panel: the picked logo with its variants and the copy, code and download actions. A 336px
 * column beside the grid above 1024px; a bottom sheet below it.
 */
export function LogoPanel(props: Props) {
  const wide = useWide();
  if (wide) {
    return (
      <aside
        aria-label={copy.browser.panel(props.logo.brand.name)}
        className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-84 shrink-0 overflow-y-auto border-l border-line px-6 py-8 wide:block"
      >
        <PanelBody {...props} heading={<h2 className="text-h4 text-fg">{props.logo.brand.name}</h2>} />
      </aside>
    );
  }
  return (
    <Sheet open onOpenChange={(open) => !open && props.onClose()}>
      <SheetContent
        side="bottom"
        closeLabel={t.close}
        aria-describedby={undefined}
        className="max-h-[85dvh] overflow-y-auto focus:outline-none"
        onOpenAutoFocus={(event) => {
          // Focus the sheet itself, not its first control, so it opens at the top.
          event.preventDefault();
          (event.currentTarget as HTMLElement).focus();
        }}
      >
        <PanelBody {...props} heading={<SheetTitle>{props.logo.brand.name}</SheetTitle>} />
      </SheetContent>
    </Sheet>
  );
}

function PanelBody({ logo, mono, onTypeChange, onClose, heading }: Props & { heading: React.ReactNode }) {
  const wide = useWide();
  const [format, setFormat] = useState<Format>("react");
  const top = useRef<HTMLDivElement>(null);
  const { brand } = logo;
  const useMono = mono && brand.mono;
  const actions = useLogoActions(logo, useMono);
  const code = format === "react" ? reactUsage(logo, useMono) : format === "svg" ? actions.svg : htmlUsage(logo);

  useEffect(() => {
    top.current?.parentElement?.scrollTo({ top: 0 });
  }, [brand.slug]);

  return (
    <div ref={top} className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-2">
          {heading}
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="secondary" size="sm">{brand.category}</Badge>
            <Badge variant="secondary" size="sm" className="font-mono">{brand.slug}</Badge>
          </div>
        </div>
        {wide && (
          <IconButton variant="ghost" size="sm" aria-label={t.close} onClick={onClose} className="-mr-2">
            <CancelStrokeIcon aria-hidden="true" />
          </IconButton>
        )}
      </div>

      <div className={cn("grid place-items-center rounded-lg border border-line bg-surface p-6 text-fg", wide ? "aspect-[3/2]" : "h-32")}>
        <LogoImage logo={logo} height={logo.type === "icon" ? 64 : 40} maxWidth={220} mono={useMono} eager />
      </div>
      {mono && !brand.mono && <p className="-mt-3 text-caption text-fg-muted">{t.noMono}</p>}

      <Field label={t.variant}>
        <div role="radiogroup" aria-label={t.variant} className="grid grid-cols-2 gap-2">
          {TYPES.map((type) => {
            const has = brand.types.includes(type);
            const variant = has ? logoOf(brand, type) : null;
            return (
              <button
                key={type}
                type="button"
                role="radio"
                aria-checked={logo.type === type}
                disabled={!has}
                onClick={() => onTypeChange(type)}
                className="flex h-20 flex-col items-center justify-center gap-2 rounded-lg border border-line px-2 text-caption text-fg-muted transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent aria-checked:border-link aria-checked:bg-primary-subtle aria-checked:text-link"
              >
                {variant ? (
                  <LogoImage logo={variant} height={type === "icon" ? 24 : 20} maxWidth={110} mono={useMono} className="text-fg" />
                ) : (
                  <span className="h-6" />
                )}
                {has ? TYPE_LABEL[type] : t.noType(TYPE_LABEL[type])}
              </button>
            );
          })}
        </div>
      </Field>

      <div className="grid grid-cols-2 gap-2">
        <Button disabled={!actions.ready} onClick={actions.copySvg}>
          <CopyStrokeIcon aria-hidden="true" />
          {t.copySvg}
        </Button>
        <Button variant="secondary" disabled={!actions.ready} onClick={actions.copyJsx}>
          <CodeStrokeIcon aria-hidden="true" />
          {t.copyJsx}
        </Button>
      </div>

      <Field label={t.codeFormat}>
        <ToggleGroup
          type="single"
          value={format}
          onValueChange={(value) => value && setFormat(value as Format)}
          aria-label={t.codeFormat}
          className="w-full"
        >
          {FORMATS.map((f) => (
            <ToggleGroupItem key={f} value={f} className="flex-1">
              {t.formats[f]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <CodeBlock
          code={code}
          title={t.formats[format]}
          copyLabel={copy.docs.code.copy}
          copiedLabel={copy.docs.code.copied}
          className="mt-2 [&_pre]:max-h-48 [&_pre]:whitespace-pre-wrap [&_pre]:[overflow-wrap:anywhere]"
        />
      </Field>

      <Field label={t.download}>
        <div className="grid grid-cols-3 gap-2">
          <Button variant="secondary" size="sm" disabled={!actions.ready} onClick={actions.downloadSvg}>
            <DownloadSimpleStrokeIcon aria-hidden="true" />
            {t.svg}
          </Button>
          {[1, 2].map((scale) => (
            <Button key={scale} variant="secondary" size="sm" disabled={!actions.ready} onClick={() => actions.downloadPng(scale)}>
              {t.png(scale)}
            </Button>
          ))}
        </div>
      </Field>

      <AddToBundle logo={logo} mono={useMono} className="w-full" />

      <p className="flex gap-2 rounded-lg border border-line bg-surface p-3 text-caption text-fg-muted">
        <InformationStrokeIcon aria-hidden="true" className="mt-px size-4 shrink-0" />
        {t.trademark(brand.name)}
      </p>

      <NextLink
        href={`/logos/${brand.slug}`}
        className="inline-flex items-center justify-center gap-1 self-center text-small font-medium text-link hover:underline"
      >
        {t.openPage}
        <ArrowRightStrokeIcon aria-hidden="true" className="size-4" />
      </NextLink>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-caption font-medium text-fg-muted">{label}</p>
      {children}
    </div>
  );
}
