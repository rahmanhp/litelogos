import { expect, test } from "@playwright/test";
import { openPage } from "./helpers";

test.describe("logo browser", () => {
  test("searches by name and keeps the view in the URL", { tag: "@smoke" }, async ({ page }) => {
    await openPage(page, "/logos");
    await expect(page.getByRole("heading", { level: 1, name: "2,516 brand logos" })).toBeVisible();
    await expect(page.locator('[data-id="github:icon"]')).toBeAttached();
    const search = page.getByRole("searchbox", { name: "Search logos" });
    await search.fill("spotify");
    await expect(page.locator('[data-id="spotify:icon"]')).toBeVisible();
    await expect(page).toHaveURL(/\?q=spotify$/);

    await page.getByRole("radio", { name: "Mono" }).first().click();
    await expect(page).toHaveURL(/mono=1/);
    await page.reload();
    await expect(search).toHaveValue("spotify");
    await expect(page.getByRole("radio", { name: "Mono" }).first()).toHaveAttribute("aria-checked", "true");
  });

  test("shows No results with a way back and a request link", async ({ page }) => {
    await openPage(page, "/logos?q=zzqqxx");
    await expect(page.getByRole("heading", { name: "No logos match “zzqqxx”" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Request a logo/ }).last()).toHaveAttribute("href", /\/request-a-logo/);
    await page.getByRole("button", { name: "Clear search" }).last().click();
    await expect(page.locator('[data-id="github:icon"]')).toBeAttached();
    await expect(page).toHaveURL(/\/logos$/);
  });

  test("filters by type and category", async ({ page }) => {
    await openPage(page, "/logos?type=wordmark");
    await expect(page.locator('[data-id="github:wordmark"]')).toBeAttached();
    await expect(page.locator('[data-id="github:icon"]')).toHaveCount(0);
    await openPage(page, "/logos?category=Social");
    await expect(page.getByText(/Social logos/).first()).toBeVisible();
  });

  test("opens a logo's panel and closes it with Escape", { tag: "@smoke" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "the panel is a bottom sheet on phones (covered below)");
    await openPage(page, "/logos?q=github");
    await page.locator('[data-id="github:icon"]').click();
    const panel = page.getByRole("complementary", { name: "GitHub details" });
    await expect(panel).toBeVisible();
    await expect(page).toHaveURL(/logo=github%3Aicon|logo=github:icon/);
    await expect(panel.getByText(/GithubLogo/).first()).toBeVisible();
    await expect(panel.getByRole("link", { name: "Open brand page" })).toHaveAttribute("href", "/logos/github");

    await page.locator('[data-id="github:icon"]').focus();
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
  });

  test("on phones the panel is a sheet", { tag: "@smoke" }, async ({ page, isMobile }) => {
    test.skip(!isMobile, "phones only");
    await openPage(page, "/logos?logo=github:icon");
    const sheet = page.getByRole("dialog", { name: "GitHub" });
    await expect(sheet).toBeVisible();
    await sheet.getByRole("button", { name: "Close" }).first().click();
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL(/\/logos$/);
  });

  test("copies the SVG", { tag: "@smoke" }, async ({ page, context, isMobile }) => {
    test.skip(isMobile, "clipboard permissions are desktop-only in this setup");
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await openPage(page, "/logos?logo=github:icon&mono=1");
    await page.getByRole("complementary", { name: "GitHub details" }).getByRole("button", { name: "Copy SVG" }).click();
    await expect(page.getByText("SVG copied", { exact: true })).toBeVisible();
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text).toContain("<svg");
    expect(text).toContain("currentColor");
  });

  test("“/” focuses the search", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard shortcut");
    await openPage(page, "/logos");
    await page.keyboard.press("/");
    await expect(page.getByRole("searchbox", { name: "Search logos" })).toBeFocused();
  });

  test("Download all offers color and mono ZIPs", async ({ page, request }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await openPage(page, "/logos");
    await page.getByRole("button", { name: "Download all" }).click();
    const dialog = page.getByRole("dialog", { name: "Download all logos" });
    await expect(dialog.getByRole("radio", { name: /Color/ })).toHaveAttribute("aria-checked", "true");
    const link = dialog.getByRole("link", { name: "Download ZIP" });
    await expect(link).toHaveAttribute("href", /-color\.zip$/);
    await dialog.getByRole("radio", { name: /Mono/ }).click();
    await expect(link).toHaveAttribute("href", /-mono-black\.zip$/);
    expect((await request.head((await link.getAttribute("href"))!)).status()).toBe(200);
  });
});
