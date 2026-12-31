import type { PlatformId } from "@/lib/platforms";
import type { Brand } from "@/lib/logos";

/** Copy of the logo pages: the devices of the preview, the texts in it and what each part is. */

export type PreviewPart = {
  /** The CSS selector that finds the part in the preview. */
  match: string;
  name: string;
  text: string;
};

export type PreviewDevice = {
  id: string;
  label: string;
  /** How wide the content is in px. Without it the content fills the preview. */
  width?: number;
};

export const DEVICES: Record<PlatformId, PreviewDevice[]> = {
  web: [
    { id: "desktop", label: "Desktop" },
    { id: "laptop", label: "Laptop", width: 640 },
    { id: "tablet", label: "Tablet", width: 544 },
    { id: "mobile", label: "Mobile", width: 375 },
  ],
  apple: [
    { id: "mac", label: "Mac", width: 680 },
    { id: "ipad", label: "iPad", width: 560 },
    { id: "iphone", label: "iPhone", width: 375 },
  ],
  android: [
    { id: "tablet", label: "Tablet", width: 640 },
    { id: "phone", label: "Phone", width: 375 },
  ],
  windows: [
    { id: "desktop", label: "Desktop", width: 680 },
    { id: "laptop", label: "Laptop", width: 600 },
    { id: "tablet", label: "Tablet", width: 480 },
  ],
  "react-native": [
    { id: "tablet", label: "Tablet", width: 640 },
    { id: "phone", label: "Phone", width: 375 },
  ],
};

const part = (id: string, name: string, text: string): PreviewPart => ({ match: `[data-part="${id}"]`, name, text });

/** The same example on every logo page: a small screen that uses the logo in up to four places, by what the brand has. */
export function partsOf({ types, mono }: Pick<Brand, "types" | "mono">): PreviewPart[] {
  const icon = types.includes("icon");
  const word = types.includes("wordmark");
  return [
    part("row", "In a list", `${icon ? "Icon at 32px" : "Wordmark at 16px"}. The name is beside it, so the logo stays hidden from screen readers.`),
    part("strip", "On its own", `${word ? "Wordmark at 24px" : "Icon at 40px"}. Nothing else says the name, so screen readers read it from the logo.`),
    ...(mono ? [part("mono", "Mono", `${word ? "Wordmark at 16px" : "Icon at 20px"} in one color. It follows the text around it, in Light and Dark.`)] : []),
    part("button", "In a button", `${icon ? "Icon at 16px" : "Wordmark at 12px"}. The button says the name, so the logo stays hidden from screen readers.`),
  ];
}

export const EXAMPLE = {
  title: "Integrations",
  connected: "Connected",
  works: "Works with",
  open: (name: string) => `Open ${name}`,
  footer: "Also available for",
};
