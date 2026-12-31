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

  test("keeps the search and the meta row on screen while the logos scroll", async ({ page }) => {
    await openPage(page, "/logos");
    await page.mouse.wheel(0, 2000);
    await expect(page.locator("[data-id]").first()).not.toBeInViewport();
    await expect(page.getByRole("searchbox", { name: "Search logos" })).toBeInViewport();
    await expect(page.getByText("Showing all 2,516 logos")).toBeInViewport();
  });
});

test("only the categories scroll in the filters, Type stays in place", async ({ page, isMobile }) => {
  test.skip(isMobile, "Phones have the categories as chips above the logos.");
  await page.setViewportSize({ width: 1440, height: 800 });
  await openPage(page, "/logos");
  const filters = page.getByRole("complementary", { name: "Filters" });
  const type = filters.getByText("Type", { exact: true });
  const top = (await type.boundingBox())!.y;
  await filters.getByRole("button", { name: /^All logos/ }).hover();
  // Past the end of the list the page stays where it is.
  for (let i = 0; i < 4; i++) await page.mouse.wheel(0, 800);
  await expect(filters.getByRole("listitem").last()).toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  expect((await type.boundingBox())!.y).toBe(top);
  // At the end of the page the footer does not push Type away, and the last category is still in reach.
  await expect(async () => {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(page.locator("[data-site-footer]")).toBeInViewport({ ratio: 0.9, timeout: 500 });
  }).toPass();
  await filters.getByRole("listitem").last().scrollIntoViewIfNeeded();
  expect((await type.boundingBox())!.y).toBe(top);
  const last = (await filters.getByRole("listitem").last().boundingBox())!;
  const footer = (await page.locator("[data-site-footer]").boundingBox())!;
  expect(last.y + last.height).toBeLessThanOrEqual(footer.y);
});

test("all logos come in sections by category, a category or a search does not", async ({ page, isMobile }) => {
  await openPage(page, "/logos");
  const results = page.getByRole("region", { name: "Logos", exact: true });
  await expect(results.getByRole("heading", { level: 2 })).toHaveCount(23);
  const names = (await results.getByRole("heading", { level: 2 }).allTextContents()).map((text) => text.replace(/\s*[\d,]+$/, ""));
  expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "en")));
  if (!isMobile) {
    const filters = page.getByRole("complementary", { name: "Filters" });
    await results.getByRole("heading", { name: /^Gaming/ }).evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(filters.locator("[data-seen]")).toHaveCount(1);
    await expect(filters.locator("[data-seen]")).toBeInViewport();
    await filters.getByRole("button", { name: /^Retail/ }).click();
    // It starts at the first logo.
    await expect(results.locator("[data-id]").first()).toBeInViewport();
  } else {
    await page.getByRole("button", { name: "Dev tools", exact: true }).click();
  }
  await expect(results.getByRole("heading", { level: 2 })).toHaveCount(0);
  await page.getByRole("searchbox", { name: "Search logos" }).fill("github");
  await expect(results.getByRole("heading", { level: 2 })).toHaveCount(0);
});

test("the space around the grid is the same for all, a category and a search", async ({ page }) => {
  const spaces = [];
  for (const query of ["", "?category=Browser", "?q=git"]) {
    await openPage(page, `/logos${query}`);
    const region = page.getByRole("main").getByRole("region");
    await expect(region.getByRole("heading")).toHaveCount(query ? 0 : 23);
    spaces.push(
      await region.evaluate((el) => {
        // Padding, as the last section is not drawn until it is on the screen.
        const [first, last] = [getComputedStyle(el.firstElementChild!), getComputedStyle(el.lastElementChild!)];
        return [getComputedStyle(el).marginTop, first.paddingTop, last.paddingBottom];
      }),
    );
  }
  expect(spaces[1]).toEqual(spaces[0]);
  expect(spaces[2]).toEqual(spaces[0]);
});
