import { expect, test } from "@playwright/test";

test("install commands switch package manager and keep the pick on other pages", async ({ page }) => {
  await page.goto("/docs/react");
  const main = page.getByRole("main");
  const tabs = main.getByRole("tablist", { name: "Package manager" }).first();
  await expect(tabs.getByRole("tab", { name: "npm", exact: true })).toHaveAttribute("aria-selected", "true");
  await expect(main.getByRole("tabpanel").first()).toContainText("npm install @liteds/logos-react");

  await tabs.getByRole("tab", { name: "pnpm", exact: true }).click();
  await expect(main.getByRole("tabpanel").first()).toContainText("pnpm add @liteds/logos-react");
  await page.keyboard.press("End");
  await expect(tabs.getByRole("tab", { name: "bun", exact: true })).toBeFocused();
  await expect(main.getByRole("tabpanel").first()).toContainText("bun add @liteds/logos-react");

  await page.goto("/packages");
  const panels = page.getByRole("main").getByRole("tabpanel");
  await expect(panels.first()).toContainText("bun add @liteds/logos");
  for (const text of await panels.allTextContents()) expect(text).toMatch(/^bun add /);
});
