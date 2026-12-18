import type { Page } from "@playwright/test";

/** Every public route. Add new pages here so the page and accessibility tests cover them. */
export const ROUTES = [
  "/",
  "/logos",
  "/logos/github",
  "/docs",
  "/docs/icon-and-wordmark",
  "/docs/size-and-color",
  "/docs/svg",
  "/docs/figma-plugin",
  "/docs/javascript",
  "/docs/react",
  "/docs/vue",
  "/docs/react-native",
  "/docs/svelte",
  "/docs/astro",
  "/docs/angular",
  "/docs/categories",
  "/docs/accessibility",
  "/docs/faq",
  "/packages",
  "/request-a-logo",
  "/trademarks",
  "/license",
  "/terms",
  "/privacy",
  "/changelog",
] as const;

/** Opens a page with Vercel's scripts stubbed (they only exist on Vercel) and waits for it to hydrate. */
export async function openPage(page: Page, path: string) {
  await page.route("**/_vercel/**", (route) => route.fulfill({ status: 204, body: "" }));
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

/** Saves a theme the way the header's toggle does, before the page loads. */
export async function useTheme(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("liteds:theme", t), theme);
}
