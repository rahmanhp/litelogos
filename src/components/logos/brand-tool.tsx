"use client";

import { CodeStrokeIcon, CopyStrokeIcon, DownloadSimpleStrokeIcon } from "@liteds/icons-react";
import { Button } from "@liteds/react/button";
import { useState } from "react";
import { LogoImage } from "@/components/logo-image";
import { useToast } from "@/components/toast";
import { en as copy } from "@/content/en";
import { TYPE_LABEL, downloadBlob, loadSvg, logoOf, svgToPng, type Brand, type Logo } from "@/lib/logos";
import { AddToBundle } from "./add-to-bundle";
import { useLogoActions } from "./use-logo-actions";

const t = copy.detail;

/**
 * The copy buttons and Download ZIP beside the brand's name. Copy acts on its first logo (the icon, else the wordmark);
 * the ZIP holds every type as SVG and PNG at 1x, 2x and 4x. The SVG files load from /svg when needed.
 */
export function BrandActions({ brand }: { brand: Brand }) {
  const toast = useToast();
  const logo = logoOf(brand);
  const actions = useLogoActions(logo, false);
  const [busy, setBusy] = useState(false);

  const downloadZip = async () => {
    setBusy(true);
    try {
      const { strToU8, zipSync } = await import("fflate");
      const { LICENSE_TEXT } = await import("@/generated/license");
      const files: Record<string, Uint8Array> = {};
      for (const type of brand.types) {
        const l = logoOf(brand, type);
        const svg = await loadSvg(l);
        files[`${brand.slug}/${brand.slug}-${type}.svg`] = strToU8(svg);
        for (const scale of [1, 2, 4]) {
          const png = await svgToPng(svg, l, l.height * scale);
          files[`${brand.slug}/${brand.slug}-${type}@${scale}x.png`] = new Uint8Array(await png.arrayBuffer());
        }
      }
      files[`${brand.slug}/LICENSE.txt`] = strToU8(LICENSE_TEXT);
      downloadBlob(new Blob([zipSync(files) as BlobPart], { type: "application/zip" }), `${brand.slug}-logos.zip`);
      toast.show(t.toastDownloaded("ZIP"));
    } catch {
      toast.show(t.pngFailed, "danger");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={actions.copySvg}>
        <CopyStrokeIcon aria-hidden="true" />
        {t.copySvg}
      </Button>
      <Button variant="secondary" onClick={actions.copyJsx}>
        <CodeStrokeIcon aria-hidden="true" />
        {t.copyJsx}
      </Button>
      <Button variant="secondary" onClick={downloadZip} disabled={busy}>
        <DownloadSimpleStrokeIcon aria-hidden="true" />
        {t.downloadZip}
      </Button>
    </div>
  );
}

/** One card per type: the logo large, what it's for, and its downloads. */
export function VariantCard({ brand, type }: { brand: Brand; type: Logo["type"] }) {
  const logo = logoOf(brand, type);
  const actions = useLogoActions(logo, false);
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-line">
      <div className="grid h-48 place-items-center bg-surface px-8 text-fg sm:h-60">
        <LogoImage logo={logo} height={type === "icon" ? 96 : 56} maxWidth={280} eager />
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3 border-t border-line p-4">
        <div className="min-w-0">
          <h3 className="text-body font-medium text-fg">{TYPE_LABEL[type]}</h3>
          <p className="text-caption text-fg-muted">{t.typeText[type]}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={actions.downloadSvg} aria-label={t.downloadOf(t.svg, TYPE_LABEL[type])}>
            <DownloadSimpleStrokeIcon aria-hidden="true" />
            {t.svg}
          </Button>
          <Button variant="secondary" size="sm" onClick={() => actions.downloadPng(2)} aria-label={t.downloadOf("PNG", TYPE_LABEL[type])}>
            <DownloadSimpleStrokeIcon aria-hidden="true" />
            PNG
          </Button>
          <AddToBundle logo={logo} mono={false} className="h-8 px-3 text-small" />
        </div>
      </div>
    </div>
  );
}
