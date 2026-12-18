import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { en as copy } from "@/content/en";
import { SITE } from "@/lib/site";

export const alt = copy.meta.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Lite tokens (Light) as hex, since the image is drawn outside the page's CSS. */
const INK = "#0a0a0a";
const MUTED = "#525252";
const PRIMARY = "#1955ff";

/** Share image in Manrope (the site's font): the Lite mark, the name, one line and the address. */
const font = (weight: 400 | 700) =>
  readFile(join(process.cwd(), `node_modules/@fontsource/manrope/files/manrope-latin-${weight}-normal.woff`));

export default async function OpengraphImage() {
  const [regular, bold] = await Promise.all([font(400), font(700)]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", background: "#ffffff", color: INK, padding: "0 104px", fontFamily: "Manrope" }}>
        <svg width="96" height="96" viewBox="0 0 24 24">
          <rect width="24" height="24" rx="6" fill={INK} />
          <path d="M8.5 6V18L10.4236 16.1167V6H8.5Z" fill="#ffffff" />
          <path d="M15.5 18V16.1167H10.4236L8.5 18H15.5Z" fill={PRIMARY} />
        </svg>
        <div style={{ fontSize: 104, fontWeight: 700, letterSpacing: -4, marginTop: 40 }}>{copy.meta.ogTitle}</div>
        <div style={{ fontSize: 38, color: MUTED, marginTop: 12 }}>{copy.meta.ogDescription}</div>
        <div style={{ fontSize: 28, color: MUTED, marginTop: 56 }}>{new URL(SITE.url).host}</div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Manrope", data: regular, weight: 400, style: "normal" },
        { name: "Manrope", data: bold, weight: 700, style: "normal" },
      ],
    },
  );
}
