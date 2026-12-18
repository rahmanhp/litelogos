"use client";

import { useEffect, useState } from "react";
import { useToast } from "@/components/toast";
import { en as copy } from "@/content/en";
import { downloadBlob, loadSvg, svgToPng, toJsx, toMono, type Logo } from "@/lib/logos";

const t = copy.detail;

/** The theme's text color, for files that need a real color where the page uses currentColor (mono PNG). */
export function themeInk() {
  return getComputedStyle(document.body).color || "#0a0a0a";
}

/** Loads a logo's SVG file (null while it loads). */
export function useSvg(logo: Logo, initial?: string) {
  const [loaded, setLoaded] = useState<{ id: string; svg: string } | null>(initial ? { id: logo.id, svg: initial } : null);
  useEffect(() => {
    let live = true;
    loadSvg(logo).then(
      (svg) => live && setLoaded({ id: logo.id, svg }),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [logo]);
  return loaded?.id === logo.id ? loaded.svg : null;
}

/**
 * Copy and download actions for one logo, in color or mono. Shared by the browser's detail panel and the brand page;
 * every action confirms with a toast.
 */
export function useLogoActions(logo: Logo, mono: boolean, initialSvg?: string) {
  const toast = useToast();
  const raw = useSvg(logo, initialSvg);
  const useMono = mono && logo.brand.mono;
  const svg = raw ? (useMono ? toMono(raw) : raw) : "";
  const file = `${logo.brand.slug}-${logo.type}${useMono ? "-mono" : ""}`;

  const copyText = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.show(t.toastCopied(what));
    } catch {
      toast.show(t.clipboardFailed, "danger");
    }
  };

  return {
    svg,
    ready: Boolean(raw),
    copyText,
    copySvg: () => copyText(svg, t.svg),
    copyJsx: () => raw && copyText(toJsx(logo, raw, useMono), "JSX"),
    downloadSvg: () => {
      downloadBlob(new Blob([svg], { type: "image/svg+xml" }), `${file}.svg`);
      toast.show(t.toastDownloaded(t.svg));
    },
    /** PNG at 1x, 2x or 4x of the logo's own size (48px icons, 32px-high wordmarks). */
    downloadPng: async (scale: number) => {
      if (!raw) return;
      try {
        const source = useMono ? toMono(raw, themeInk()) : raw;
        downloadBlob(await svgToPng(source, logo, logo.height * scale), `${file}@${scale}x.png`);
        toast.show(t.toastDownloaded(t.png(scale)));
      } catch {
        toast.show(t.pngFailed, "danger");
      }
    },
  };
}
