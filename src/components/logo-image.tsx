"use client";

import { memo, type SyntheticEvent } from "react";
import { cn } from "@/lib/cn";
import { svgDarkPath, svgPath, widthFor, type Logo } from "@/lib/logos";

/**
 * A logo on screen, `height` pixels high (the width follows), fitting `maxWidth` when given. Color logos load the SVG
 * file as an <img>, so ids never clash and the browser can lazy-load them. Mono logos, and one-color black or white
 * logos ("ink"), are drawn through a mask in the text color, so they show in Light and Dark. Wordmarks with black
 * lettering beside a colored mark (Slack) switch to a copy with white lettering in Dark. Until an <img> has loaded, its
 * box shows a skeleton (`data-loading`), so the grid keeps its shape while logos come in.
 */
/**
 * Drops the skeleton once the file has loaded (or failed), also when it finished before hydration. The skeleton sits
 * on the <img> itself, or on the masked logo's box (`data-loading` on the parent) for a hidden <img> that only tracks
 * the file.
 */
const owner = (img: HTMLImageElement) => (img.dataset.track === undefined ? img : img.parentElement);
function settle(img: HTMLImageElement | null) {
  const el = img?.complete ? owner(img) : null;
  if (el) delete el.dataset.loading;
}
const onSettled = (event: SyntheticEvent<HTMLImageElement>) => {
  const el = owner(event.currentTarget);
  if (el) delete el.dataset.loading;
};
const SKELETON = "data-loading:animate-pulse data-loading:rounded-sm data-loading:bg-muted";

export const LogoImage = memo(function LogoImage({
  logo,
  height,
  maxWidth,
  mono = false,
  className,
  eager = false,
}: {
  logo: Logo;
  height: number;
  maxWidth?: number;
  mono?: boolean;
  className?: string;
  eager?: boolean;
}) {
  let h = height;
  let w = widthFor(logo, h);
  if (maxWidth && w > maxWidth) {
    w = maxWidth;
    h = Math.round(((maxWidth * logo.height) / logo.width) * 100) / 100;
  }
  const src = svgPath(logo);
  if ((mono && logo.brand.mono) || logo.ink) {
    return (
      <span aria-hidden="true" data-loading="" className={cn("relative inline-block shrink-0", SKELETON, className)} style={{ width: w, height: h }}>
        <span
          className="absolute inset-0 bg-current"
          style={{ mask: `url(${src}) center / contain no-repeat`, WebkitMask: `url(${src}) center / contain no-repeat` }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element -- tracks the mask file's load; same URL, so one request */}
        <img
          src={src}
          alt=""
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          data-track=""
          ref={settle}
          onLoad={onSettled}
          onError={onSettled}
          className="absolute inset-0 size-full opacity-0"
        />
      </span>
    );
  }
  const img = (file: string, theme?: string) => (
    // eslint-disable-next-line @next/next/no-img-element -- static SVG files; next/image adds nothing for SVG
    <img
      src={file}
      alt=""
      width={w}
      height={h}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      data-loading=""
      ref={settle}
      onLoad={onSettled}
      onError={onSettled}
      className={cn("shrink-0", SKELETON, theme, className)}
    />
  );
  if (!logo.darkText || mono) return img(src);
  return (
    <>
      {img(src, "dark:hidden")}
      {img(svgDarkPath(logo), "hidden dark:inline")}
    </>
  );
});
