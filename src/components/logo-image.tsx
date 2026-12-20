import { memo } from "react";
import { cn } from "@/lib/cn";
import { svgDarkPath, svgPath, widthFor, type Logo } from "@/lib/logos";

/**
 * A logo on screen, `height` pixels high (the width follows), fitting `maxWidth` when given. Color logos load the SVG
 * file as an <img>, so ids never clash and the browser can lazy-load them. Mono logos, and one-color black or white
 * logos ("ink"), are drawn through a mask in the text color, so they show in Light and Dark. Wordmarks with black
 * lettering beside a colored mark (Slack) switch to a copy with white lettering in Dark. Until an <img> has loaded, its
 * box shows a still skeleton (`data-loading`), so the grid keeps its shape while logos come in. It doesn't pulse:
 * thousands of animated boxes cost style work. One document-wide listener (`LOGO_LOADING_SCRIPT`) drops it, so a page
 * of thousands of logos adds no JavaScript per logo.
 */
const SKELETON = "data-loading:rounded-sm data-loading:bg-muted";

/**
 * Runs inline in <head>, before any logo is parsed: `load` and `error` don't bubble, so a capturing listener on the
 * document sees every <img>, from the server render or added later by React. The skeleton sits on the <img> itself, or
 * on the masked logo's box for a hidden <img> (`data-track`) that only tracks the mask file.
 */
export const LOGO_LOADING_SCRIPT = `(function(){var f=function(e){var t=e.target;if(!t||t.tagName!=="IMG")return;var o=t.hasAttribute("data-track")?t.parentElement:t;if(o)o.removeAttribute("data-loading")};document.addEventListener("load",f,true);document.addEventListener("error",f,true)})()`;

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
      <span aria-hidden="true" data-loading="" suppressHydrationWarning className={cn("relative inline-block shrink-0", SKELETON, className)} style={{ width: w, height: h }}>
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
      suppressHydrationWarning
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
