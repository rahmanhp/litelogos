import { expect, type Page, test } from "@playwright/test";
import { openPage } from "./helpers";

/** The platform picker of the sidebar, which is in the menu drawer on a phone. */
async function pickInSidebar(page: Page, isMobile: boolean, name: string) {
  if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("navigation", { name: "Docs", exact: true }).getByRole("combobox", { name: "Platform" }).click();
  await page.getByRole("option", { name }).click();
}

test("the picked platform is remembered on every page and opens /setup", { tag: "@smoke" }, async ({ page, isMobile }) => {
  await page.goto("/setup");
  await expect(page).toHaveURL(/\/setup\/web$/);
  await openPage(page, "/get-started");
  await pickInSidebar(page, isMobile, "Android");
  // A page that is the same for every platform stays; only Setup follows.
  await expect(page).toHaveURL(/\/get-started$/);
  await openPage(page, "/logos/github");
  await expect(page.getByRole("region", { name: "Install" })).toContainText("LiteLogos.Github");
  await openPage(page, "/download");
  await expect(page.getByRole("link", { name: /^Next/ })).toHaveAttribute("href", "/setup/android");
  await page.goto("/setup");
  await expect(page).toHaveURL(/\/setup\/android$/);
});

test("a setup page leads to the same page of another platform", async ({ page, isMobile }) => {
  await openPage(page, "/setup/web");
  if (isMobile) {
    await page.getByRole("main").getByRole("combobox", { name: "Platform" }).click();
    await page.getByRole("option", { name: "Windows" }).click();
  } else {
    await page.getByRole("navigation", { name: "Platforms" }).getByRole("link", { name: "Windows" }).click();
  }
  await expect(page).toHaveURL(/\/setup\/windows$/);
  await expect(page.getByRole("heading", { level: 1, name: "Windows setup" })).toBeVisible();
});

test("the web has a page per framework under Setup, and other platforms don’t", async ({ page, isMobile }) => {
  await openPage(page, "/setup/web/vue");
  if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
  const scope = isMobile ? page.getByRole("dialog") : page.getByRole("navigation", { name: "Docs", exact: true });
  await expect(scope.getByRole("link", { name: "Vue", exact: true })).toHaveAttribute("aria-current", "page");
  await scope.getByRole("link", { name: "Svelte", exact: true }).click();
  await expect(page).toHaveURL(/\/setup\/web\/svelte$/);
  await openPage(page, "/setup/windows");
  if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
  await expect(scope.getByRole("link", { name: "Setup", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(scope.getByRole("link", { name: "Vue", exact: true })).toHaveCount(0);
});
