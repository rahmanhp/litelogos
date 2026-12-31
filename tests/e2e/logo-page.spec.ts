import { expect, test } from "@playwright/test";
import { openPage } from "./helpers";

test.use({ permissions: ["clipboard-read", "clipboard-write"] });
const clipboard = (page: import("@playwright/test").Page) => page.evaluate(() => navigator.clipboard.readText());

test("the preview has a theme and devices of its own", { tag: "@smoke" }, async ({ page, isMobile }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await openPage(page, "/logos/github");
  const preview = page.getByRole("region", { name: "GitHub logo at work" });
  const stage = preview.getByRole("group", { name: "GitHub logo at work" });
  const title = stage.getByText("Integrations");
  const siteColor = await page.locator("body").evaluate((body) => getComputedStyle(body).color);
  await expect(title).toHaveCSS("color", siteColor);
  await preview.getByRole("button", { name: "Show this preview in Dark" }).click();
  await expect(title).toHaveCSS("color", "rgb(250, 250, 250)");
  expect(await page.locator("body").evaluate((body) => getComputedStyle(body).color)).toBe(siteColor);

  await preview.getByRole("button", { name: isMobile ? "Tablet" : "Mobile" }).click();
  await expect(preview.getByRole("button", { name: isMobile ? "Tablet" : "Mobile" })).toHaveAttribute("aria-pressed", "true");
  if (isMobile) await preview.getByRole("button", { name: "On its own" }).click();
  else await stage.locator("[data-part=row]").hover();
  await expect(preview).toContainText(isMobile ? "Wordmark at 24px" : "Icon at 32px");

  await preview.getByRole("tab", { name: "Code" }).click();
  await expect(preview.getByRole("tabpanel")).toContainText('from "@liteds/logos-react"');
  await expect(preview.getByRole("group", { name: "Device" })).toHaveCount(0);
});

test("the explanation at the bottom of the preview is not cut off", async ({ page, isMobile }) => {
  test.skip(isMobile, "On a touch screen the legend under the preview explains the parts.");
  await openPage(page, "/logos/spotify");
  // Scrolled so far that there is no room above the button, the last part of the preview.
  await page.locator("[data-part=mono]").evaluate((node) => window.scrollBy({ top: node.getBoundingClientRect().top - 120, behavior: "instant" }));
  await page.locator("[data-part=mono]").hover();
  const tip = page.locator('[data-slot="preview-tip"]');
  await expect(tip).toContainText("Mono");
  const whole = await tip.evaluate((node: HTMLElement) => {
    node.style.pointerEvents = "auto";
    const { left, bottom } = node.getBoundingClientRect();
    return node.contains(document.elementFromPoint(left + 8, bottom - 4));
  });
  expect(whole).toBe(true);
});

test("the buttons copy the prompt, the code and the page for the picked platform", async ({ page }) => {
  await page.context().addCookies([{ name: "liteds-platform", value: "apple", url: "http://localhost:3100" }]);
  await openPage(page, "/logos/github");
  const actions = page.getByRole("group", { name: "Page actions" });
  await actions.getByRole("button", { name: "Copy prompt" }).click();
  await expect.poll(() => clipboard(page)).toContain("Use the GitHub logo from Lite Logos in my Apple app (SwiftUI).");
  await actions.getByRole("button", { name: "Copy code" }).click();
  await expect.poll(() => clipboard(page)).toContain("struct Example: View");
  await actions.getByRole("button", { name: "Copy page" }).click();
  await expect.poll(() => clipboard(page)).toMatch(/^# GitHub[\s\S]*## Install[\s\S]*Source: http/);
  // v0 makes websites, so it is there for the web alone.
  await expect(actions.getByRole("link", { name: /in Claude/ })).toHaveAttribute("href", /claude\.ai\/new\?q=Use%20the%20GitHub%20logo/);
  await expect(actions.getByRole("link", { name: /in v0/ })).toHaveCount(0);
});

test("the share menu has real links and copies the address", async ({ page }) => {
  await openPage(page, "/logos/spotify");
  await page.getByRole("button", { name: "Share" }).click();
  await expect(page.getByRole("menuitem", { name: /^LinkedIn/ })).toHaveAttribute("href", /linkedin\.com.*%2Flogos%2Fspotify$/);
  await page.getByRole("menuitem", { name: "Copy link" }).click();
  await expect.poll(() => clipboard(page)).toMatch(/\/logos\/spotify$/);
});

test("no two parts of a logo page share an id", async ({ page }) => {
  await openPage(page, "/logos/spotify");
  const ids = await page.locator("main [id]").evaluateAll((all) => all.map((one) => one.id));
  expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
});

test("Previous and Next go through the logos of the category", async ({ page }) => {
  await openPage(page, "/logos/github");
  const pager = page.getByRole("navigation", { name: "Pages" });
  await expect(pager.getByRole("link", { name: /^Next/ })).toHaveAttribute("href", "/logos/github-actions");
  await expect(pager.getByRole("link", { name: /^Previous/ })).toHaveAttribute("href", "/logos/git");
});

test("a brand with only a wordmark or without mono gets the examples it can have", async ({ page }) => {
  await openPage(page, "/logos/adira-finance");
  const preview = page.getByRole("region", { name: /logo at work$/ });
  await expect(preview.locator("[data-part=row]")).toBeVisible();
  await expect(preview.locator("[data-part=mono]")).toHaveCount(0);
  await preview.getByRole("tab", { name: "Code" }).click();
  await expect(preview.getByRole("tabpanel")).toContainText('type="wordmark"');
  await expect(preview.getByRole("tabpanel")).not.toContainText("mono");
});
