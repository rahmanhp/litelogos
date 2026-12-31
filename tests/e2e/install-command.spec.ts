import { expect, test } from "@playwright/test";

test("install commands switch package manager and keep the pick on other pages", async ({ page }) => {
  await page.goto("/setup/web/react");
  const main = page.getByRole("main");
  const tabs = main.getByRole("tablist", { name: "Package manager" }).first();
  await expect(tabs.getByRole("tab", { name: "npm", exact: true })).toHaveAttribute("aria-selected", "true");
  await expect(main.getByRole("tabpanel").first()).toContainText("npm install @liteds/logos-react");

  await tabs.getByRole("tab", { name: "pnpm", exact: true }).click();
  await expect(main.getByRole("tabpanel").first()).toContainText("pnpm add @liteds/logos-react");
  await page.keyboard.press("End");
  await expect(tabs.getByRole("tab", { name: "bun", exact: true })).toBeFocused();
  await expect(main.getByRole("tabpanel").first()).toContainText("bun add @liteds/logos-react");

  for (const path of ["/setup/web", "/logos/github"]) {
    await page.goto(path);
    await expect(page.getByRole("figure").getByRole("tabpanel").first()).toContainText("bun add @liteds/logos-react");
  }
});
