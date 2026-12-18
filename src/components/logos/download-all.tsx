"use client";

import { CheckCircleStrokeIcon, DownloadSimpleStrokeIcon } from "@liteds/icons-react";
import { Button } from "@liteds/react/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@liteds/react/dialog";
import { useState } from "react";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { LOGOS } from "@/lib/logos";
import { SITE } from "@/lib/site";
import { isDarkTheme } from "@/lib/theme";

const t = copy.downloadAll;

type Variant = "color" | "mono";
/** The ZIP files built by scripts/build-downloads.ts; mono comes in black (Light) and white (Dark). */
type File = "color" | "mono-black" | "mono-white";
type Info = Record<File, { file: string; bytes: number }>;

const fileOf = (file: File) => `/downloads/lite-logos-v${SITE.version}-${file}.zip`;

/**
 * Figma `Download all`: every logo as SVG and PNG at 1x, 2x and 4x in one ZIP (made at build time), in color or mono.
 * Mono comes in black or white: the one that matches the theme is picked.
 */
export function DownloadAll({ className }: { className?: string }) {
  const [variant, setVariant] = useState<Variant>("color");
  const [dark, setDark] = useState(false);
  const [info, setInfo] = useState<Info | null>(null);
  const file: File = variant === "color" ? "color" : dark ? "mono-white" : "mono-black";

  const onOpenChange = (open: boolean) => {
    if (!open) return;
    setDark(isDarkTheme());
    if (!info)
      fetch("/downloads/manifest.json")
        .then((res) => (res.ok ? res.json() : null))
        .then((data: Info | null) => data && setInfo(data))
        .catch(() => {});
  };

  return (
    <Dialog onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className={className}>
          <DownloadSimpleStrokeIcon aria-hidden="true" />
          {copy.browser.downloadAll}
        </Button>
      </DialogTrigger>
      <DialogContent size="md" closeLabel={t.close}>
        <DialogHeader>
          <DialogTitle>{t.title}</DialogTitle>
          <DialogDescription>{t.text(LOGOS.length)}</DialogDescription>
        </DialogHeader>
        <div role="radiogroup" aria-label={t.choose} className="grid grid-cols-2 gap-3">
          {(["color", "mono"] as const).map((id) => {
            const selected = variant === id;
            const f: File = id === "color" ? "color" : dark ? "mono-white" : "mono-black";
            const size = info ? (info[f].bytes / 1e6).toFixed(1) : null;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setVariant(id)}
                className={cn(
                  "flex items-start justify-between gap-2 rounded-lg border p-4 text-left transition-colors",
                  selected ? "border-link bg-primary-subtle" : "border-line hover:bg-muted",
                )}
              >
                <span className="flex flex-col gap-1">
                  <span className={cn("text-body font-medium", selected ? "text-link" : "text-fg")}>{t[id].title}</span>
                  <span className="text-caption text-fg-muted">{size ? t.size(t[id].text, size) : t[id].text}</span>
                </span>
                {selected && <CheckCircleStrokeIcon aria-hidden="true" className="size-4 shrink-0 text-link" />}
              </button>
            );
          })}
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-caption text-fg-muted sm:max-w-70">{t.note}</p>
          <Button asChild>
            <a href={info?.[file].file ?? fileOf(file)} download={`lite-logos-v${SITE.version}-${file}.zip`}>
              <DownloadSimpleStrokeIcon aria-hidden="true" />
              {t.download}
            </a>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
