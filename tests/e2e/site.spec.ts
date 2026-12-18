import { expect, test } from "@playwright/test";
import { openPage } from "./helpers";

/** The favicon the browser would use: the icon link whose media query matches. */
const activeIcon = (page: import("@playwright/test").Page) =>
  page.$$eval('link[rel~="icon"]', (links) =>
    links.filter((l) => !l.getAttribute("media") || matchMedia(l.getAttribute("media")!).matches).map((l) => l.getAttribute("href")),
  );

test.describe("site shell", () => {
  test("search finds logos, categories, pages and offers a request", async ({ page }) => {
    await openPage(page, "/");
    await page.getByRole("button", { name: "Search logos" }).first().click();
    const dialog = page.getByRole("dialog", { name: "Search" });
    await dialog.getByRole("combobox").fill("github");
    await expect(dialog.getByRole("option", { name: "GitHub", exact: true })).toBeVisible();
    await expect(dialog.getByRole("option", { name: /See all/ })).toBeVisible();
    await dialog.getByRole("combobox").fill("raycastz");
    await dialog.getByRole("option", { name: /Request a logo/ }).click();
    await expect(page).toHaveURL(/\/request-a-logo\?name=raycastz$/);
    await page.getByRole("button", { name: "Search logos" }).first().click();
    await dialog.getByRole("combobox").fill("trademarks");
    await dialog.getByRole("option", { name: /^Trademarks/ }).first().click();
    await expect(page).toHaveURL(/\/trademarks$/);
  });

  test("the header leads to every section", async ({ page, isMobile }) => {
    await openPage(page, "/");
    if (isMobile) {
      await page.getByRole("button", { name: "Open menu" }).click();
      await page.getByRole("dialog").getByRole("link", { name: "Packages", exact: true }).click();
    } else {
      await page.getByRole("banner").getByRole("link", { name: "Packages", exact: true }).click();
    }
    await expect(page).toHaveURL(/\/packages$/);
    await expect(page.getByRole("heading", { level: 1, name: "Packages & tools" })).toBeVisible();
  });

  for (const [scheme, expected] of [
    ["light", "/favicon-dark.svg"],
    ["dark", "/favicon-light.svg"],
  ] as const) {
    test(`the favicon follows the device's ${scheme} scheme, not the site theme`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await openPage(page, "/docs");
      await expect.poll(() => activeIcon(page)).toEqual([expected]);
      await page.getByRole("button", { name: /Switch to (dark|light) theme/ }).first().click();
      await expect.poll(() => activeIcon(page)).toEqual([expected]);
    });
  }

  test("the theme toggle saves the choice", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await openPage(page, "/");
    await page.getByRole("button", { name: "Switch to dark theme" }).first().click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });
});
