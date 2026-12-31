import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { WORDMARK } from "@/components/site/site-logo";
import { en as copy } from "@/content/en";

/** `/og.png`, a file with an extension so a static host serves it as an image. */
export const dynamic = "force-static";
const size = { width: 1200, height: 630 };

/** Lite tokens (Light) as hex, since the image is drawn outside the page's CSS. */
const INK = "#0a0a0a";
const MUTED = "#525252";
const PRIMARY = "#1955ff";

/** Share image in Lite Sans (the site's font): the Lite mark, the wordmark, one line and the address. */
const font = () => readFile(join(process.cwd(), "node_modules/@liteds/fonts/static/lite-sans-400.ttf"));

export async function GET() {
  const regular = await font();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", background: "#ffffff", color: INK, padding: "0 104px", fontFamily: "Lite Sans" }}>
        <svg width="96" height="96" viewBox="0 0 24 24">
          <rect width="24" height="24" rx="6" fill={INK} />
          <path d="M8.5 6V18L10.4236 16.1167V6H8.5Z" fill="#ffffff" />
          <path d="M15.5 18V16.1167H10.4236L8.5 18H15.5Z" fill={PRIMARY} />
        </svg>
        <svg width="448" height="110" viewBox="32 5.5 70 17.1875" style={{ marginTop: 56 }}>
          {WORDMARK.map((d) => (
            <path key={d} d={d} fill={INK} />
          ))}
        </svg>
        <div style={{ fontSize: 38, color: MUTED, marginTop: 12 }}>{copy.meta.ogDescription}</div>
        <div style={{ fontSize: 28, color: MUTED, marginTop: 56 }}>litelogos.vercel.app</div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Lite Sans", data: regular, weight: 400, style: "normal" }],
    },
  );
}
