import { memo } from "react";
import { cn } from "@/lib/cn";
import { svgPath, widthFor, type Logo } from "@/lib/logos";

/**
 * A logo on screen, `height` pixels high (the width follows), fitting `maxWidth` when given. Color logos load the SVG
 * file as an <img>, so ids never clash and the browser can lazy-load them. Mono logos, and one-color black or white
 * logos ("ink"), are drawn through a mask in the text color, so they show in Light and Dark.
 */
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
      <span
        aria-hidden="true"
        className={cn("inline-block shrink-0 bg-current", className)}
        style={{ width: w, height: h, mask: `url(${src}) center / contain no-repeat`, WebkitMask: `url(${src}) center / contain no-repeat` }}
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static SVG files; next/image adds nothing for SVG
    <img
      src={src}
      alt=""
      width={w}
      height={h}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      className={cn("shrink-0", className)}
    />
  );
});
