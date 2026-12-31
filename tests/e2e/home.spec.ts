import { expect, test } from "@playwright/test";
import { openPage } from "./helpers";

test.describe("moving rows of logos on Home", () => {
  const names = "[data-logo-rows=on] .logo-row";
  const left = (el: Element) => el.getBoundingClientRect().left;

  test("move in turns without an end, and rest under the pointer", async ({ page, isMobile }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await openPage(page, "/");
    const rows = page.locator(names);
    await expect(rows).toHaveCount(3);
    await expect(rows.first().locator("[data-logo]")).toHaveCount(44);
    const before = await rows.evaluateAll((all) => all.map((row) => row.getBoundingClientRect().left));
    await page.waitForTimeout(500);
    const after = await rows.evaluateAll((all) => all.map((row) => row.getBoundingClientRect().left));
    const ways = after.map((x, i) => Math.sign(x - before[i]));
    expect(ways[0]).not.toBe(0);
    expect(ways).toEqual([ways[0], -ways[0], ways[0]]);
    if (isMobile) return;
    await page.locator("[data-logo-rows]").hover();
    await expect(rows.first()).toHaveCSS("animation-play-state", "paused");
    const resting = await rows.first().evaluate(left);
    await page.waitForTimeout(300);
    expect(await rows.first().evaluate(left)).toBe(resting);
  });

  test("show the name of a logo and open its page", async ({ page, isMobile }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await openPage(page, "/");
    const links = page.locator(names).first().locator("li:not([aria-hidden]) a");
    await expect(links).toHaveCount(22);
    // One that fades out stays in the page for a moment.
    const tooltip = page.locator('[data-slot="tooltip-content"]:not([data-state="closed"])');
    if (!isMobile) {
      // One stop for Tab per row; the arrows go through its logos, and the one with the focus is in view.
      await expect(page.locator(".logo-row a[tabindex='0']")).toHaveCount(3);
      await page.getByRole("link", { name: "Browse logos" }).first().focus();
      while (!(await links.first().evaluate((el) => el === document.activeElement))) await page.keyboard.press("Tab");
      await expect(tooltip).toHaveText((await links.first().getAttribute("aria-label"))!);
      await page.keyboard.press("ArrowLeft");
      await expect(links.last()).toBeFocused();
      await expect(links.last()).toBeInViewport({ ratio: 1 });
      // Scrolling closes a tooltip, so look again when everything stands still.
      await page.waitForTimeout(300);
      await expect(tooltip).toHaveText((await links.last().getAttribute("aria-label"))!);
    }
    // The tiles move and leave the screen, so click the one nearest to the middle of the row.
    const card = page.locator("[data-logo-rows]");
    await card.scrollIntoViewIfNeeded();
    if (!isMobile) await card.hover();
    const { href, x, y } = await page.locator(names).first().evaluate((row) => {
      const far = (el: Element) => Math.abs(el.getBoundingClientRect().left + el.getBoundingClientRect().width / 2 - innerWidth / 2);
      const link = [...row.querySelectorAll("a")].sort((a, b) => far(a) - far(b))[0];
      const box = link.getBoundingClientRect();
      return { href: link.getAttribute("href")!, x: box.left + box.width / 2, y: box.top + box.height / 2 };
    });
    expect(href).toMatch(/^\/logos\/[a-z0-9-]+$/);
    await page.mouse.click(x, y);
    await expect(page).toHaveURL(new RegExp(`${href}$`));
  });

  test("show other logos on another visit", async ({ page }) => {
    const seen = new Set<string>();
    for (let i = 0; i < 3; i++) {
      await openPage(page, "/");
      seen.add(await page.locator(names).first().locator("[data-logo]").first().innerHTML());
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  test("stand still with Reduce Motion, and can be paused with the keyboard", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openPage(page, "/");
    await expect(page.locator(names).first()).toHaveCSS("animation-name", "none");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const button = page.getByRole("button", { name: "Pause the logos" });
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(names).first()).toHaveCSS("animation-play-state", "paused");
    await expect(page.getByRole("button", { name: "Play the logos" })).toBeFocused();
  });
});

test("Home shows the numbers of the library", async ({ page }) => {
  await openPage(page, "/");
  const stats = page.locator("dl").first().locator("> div");
  expect(await stats.evaluateAll((all) => all.map((stat) => `${stat.querySelector("dd")!.textContent} ${stat.querySelector("dt")!.textContent}`))).toEqual(["2,516 Logos", "1,981 Brands", "23 Categories", "2 Types"]);
});
