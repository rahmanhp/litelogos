import type { MetadataRoute } from "next";
import { en as copy } from "@/content/en";
import { SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: SITE.name,
    description: copy.meta.description,
    start_url: "/",
    lang: SITE.lang,
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0a0a0a",
    icons: [{ src: "/favicon-light.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
