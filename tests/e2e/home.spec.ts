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
    await rows.first().locator("..").hover();
    await expect(rows.first()).toHaveCSS("animation-play-state", "paused");
    const resting = await rows.first().evaluate(left);
    await page.waitForTimeout(300);
    expect(await rows.first().evaluate(left)).toBe(resting);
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
