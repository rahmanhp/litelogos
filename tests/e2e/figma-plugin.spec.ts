import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const root = path.resolve(__dirname, "../..");

test.describe("Figma plugin panel", () => {
  test.skip(({ isMobile }) => isMobile, "the plugin panel is a fixed-size desktop iframe");

  test("loads the library, selects a logo, and sends it to Figma", async ({ page }) => {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, "figma-plugin/manifest.json"), "utf8"));
    expect(manifest.networkAccess.allowedDomains).toEqual(["https://litelogos.vercel.app"]);

    // Serve the site's data and logo files locally, as litelogos.vercel.app would.
    await page.route("https://litelogos.vercel.app/**", (route) => {
      const file = new URL(route.request().url()).pathname;
      return route.fulfill({
        path: path.join(root, "out", file),
        contentType: file.endsWith(".svg") ? "image/svg+xml" : "application/json",
        headers: { "access-control-allow-origin": "*" },
      });
    });
    await page.addInitScript(() => {
      (window as unknown as { __msgs: unknown[] }).__msgs = [];
      window.addEventListener("message", (e) => (window as unknown as { __msgs: unknown[] }).__msgs.push(e.data));
    });
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto(`file://${path.join(root, "figma-plugin/ui.html")}`);

    const search = page.getByRole("searchbox", { name: "Search logos" });
    await expect(page.locator("#total")).toHaveText("1,981");
    await expect(search).toHaveAttribute("placeholder", "Search 1,981 brands");
    await expect(page.locator(".cell").first()).toHaveAttribute("data-id", "github:icon");
    const insert = page.locator("#insert");
    await expect(insert).toBeDisabled();

    // A click only selects: the detail bar shows the code name and Insert names the brand.
    await search.fill("github");
    await page.getByRole("button", { name: "Wordmark" }).click();
    const height = page.getByRole("combobox", { name: "Height" });
    await expect(height).toHaveText("48 px");
    await height.click();
    // The footer is at the bottom, so the list opens upwards, inside the window.
    expect((await page.getByRole("listbox", { name: "Height" }).boundingBox())!.y).toBeGreaterThan(0);
    await page.getByRole("option", { name: "32 px", exact: true }).click();
    await expect(height).toHaveText("32 px");
    const github = page.getByRole("option", { name: "GitHub", exact: true });
    await github.click();
    await expect(github).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#code")).toHaveText("GithubLogo");
    await expect(insert).toHaveText("Insert GitHub");

    type Msg = { pluginMessage?: { type: string; name?: string; svg?: string; text?: string } };
    const sent = (type: string) =>
      page.evaluate((t) => (window as unknown as { __msgs: Msg[] }).__msgs.find((m) => m?.pluginMessage?.type === t)?.pluginMessage ?? null, type);
    expect(await sent("insert")).toBeNull();

    await insert.click();
    await expect.poll(() => sent("insert")).toMatchObject({ type: "insert", name: "GitHub / Wordmark" });
    expect((await sent("insert"))!.svg!).toMatch(/^<svg[^>]* width="[\d.]+" height="32"/);

    await page.getByRole("button", { name: "Copy name" }).click();
    await expect.poll(() => sent("notify")).toMatchObject({ text: "Copied GithubLogo" });

    // All lists icons and wordmarks; a search with no match says so.
    await page.getByRole("button", { name: "All" }).click();
    await expect(page.getByRole("option", { name: "GitHub Icon" })).toBeVisible();
    await expect(page.getByRole("option", { name: "GitHub Wordmark" })).toBeVisible();
    await search.fill("zzzz");
    await expect(page.locator("#grid")).toContainText("No logos match");

    // The scroll bar floats and takes no room, and nothing scrolls sideways.
    await search.fill("");
    await page.locator("#grid").hover();
    await page.mouse.wheel(0, 200);
    await expect(page.locator('[data-scroll-bar="y"]')).toHaveAttribute("data-on", "");
    const room = await page.locator("#grid").evaluate((grid) => [(grid as HTMLElement).offsetWidth - grid.clientWidth, grid.scrollWidth - grid.clientWidth, document.documentElement.scrollWidth - window.innerWidth]);
    expect(room).toEqual([0, 0, 0]);
  });
});
