import type { Page } from "@playwright/test";

/** Every public route. Add new pages here so the page and accessibility tests cover them. */
export const ROUTES = [
  "/",
  "/logos",
  "/logos/github",
  "/get-started",
  "/icon-and-wordmark",
  "/size-and-color",
  "/accessibility",
  "/figma-plugin",
  "/download",
  "/setup/web",
  "/setup/web/react",
  "/setup/web/vue",
  "/setup/web/svelte",
  "/setup/web/astro",
  "/setup/web/angular",
  "/setup/web/javascript",
  "/setup/web/svg",
  "/setup/apple",
  "/setup/android",
  "/setup/windows",
  "/setup/react-native",
  "/brands",
  "/categories",
  "/request-a-logo",
  "/trademarks",
  "/resources",
  "/faq",
  "/changelog",
  "/support",
  "/legal",
  "/legal/license",
  "/legal/terms",
  "/legal/privacy",
] as const;

/** One route per kind of page: the ones the smoke set (`@smoke`) checks on every push to `dev`. */
const SMOKE_ROUTES: readonly string[] = [
  "/",
  "/logos",
  "/logos/github",
  "/get-started",
  "/setup/web",
  "/setup/web/react",
  "/download",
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
