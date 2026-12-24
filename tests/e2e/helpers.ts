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
  "/docs/swift",
  "/docs/android",
  "/docs/windows",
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

/** One route per kind of page: the ones the smoke set (`@smoke`) checks on every push to `dev`. */
const SMOKE_ROUTES: readonly string[] = [
  "/",
  "/logos",
  "/logos/github",
  "/docs",
  "/docs/react",
  "/packages",
  "/request-a-logo",
] satisfies (typeof ROUTES)[number][];

/** Tags a per-route test as `@smoke` when its route is in the smoke set. */
export const smokeTag = (path: string) => (SMOKE_ROUTES.includes(path) ? ["@smoke"] : []);

/** Opens a page with Vercel's scripts stubbed (they only exist on Vercel) and waits for it to hydrate. */
export async function openPage(page: Page, path: string) {
  await page.route("**/_vercel/**", (route) => route.fulfill({ status: 204, body: "" }));
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  // The logo browser is large: on a slow machine a click or typed text gets lost before it is hydrated.
  if (/^\/logos(\?|$)/.test(path)) await page.locator("[data-ready]").waitFor();
}

/** Saves a theme the way the header's toggle does, before the page loads. */
export async function useTheme(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("liteds:theme", t), theme);
}
