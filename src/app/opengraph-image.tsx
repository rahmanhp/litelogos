import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

export const alt = "Lite Logos — brand logos, clean and consistent. Coming soon.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Share image in Inter (the site's font), dark like the coming-soon page: name, tagline and the address. */
const font = (weight: 400 | 600) =>
  readFile(join(process.cwd(), `node_modules/@fontsource/inter/files/inter-latin-${weight}-normal.woff`));

export default async function OpengraphImage() {
  const [regular, semibold] = await Promise.all([font(400), font(600)]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", background: "#0a0a0a", color: "#fafafa", padding: "0 104px", fontFamily: "Inter" }}>
        <div style={{ display: "flex" }}>
          <div style={{ fontSize: 26, color: "#a3a3a3", border: "2px solid #333333", borderRadius: 999, padding: "6px 22px" }}>Coming soon</div>
        </div>
        <div style={{ fontSize: 112, fontWeight: 600, letterSpacing: -5, marginTop: 40 }}>{SITE.name}</div>
        <div style={{ fontSize: 42, color: "#a3a3a3", marginTop: 12 }}>{SITE.tagline}</div>
        <div style={{ fontSize: 28, color: "#888888", marginTop: 56 }}>{SITE.url.replace("https://", "")}</div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter", data: regular, weight: 400, style: "normal" },
        { name: "Inter", data: semibold, weight: 600, style: "normal" },
      ],
    },
  );
}
