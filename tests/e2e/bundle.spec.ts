import fs from "node:fs";
import { expect, test } from "@playwright/test";
import { unzipSync } from "fflate";
import { openPage } from "./helpers";

test.describe("bundle", () => {
  test("adds logos in color or mono, then downloads one ZIP", { tag: "@smoke" }, async ({ page }) => {
    await openPage(page, "/logos?logo=github:icon");
    const add = page.getByRole("button", { name: "Add to bundle" }).first();
    await add.click();
    await expect(page.getByRole("button", { name: "In bundle" }).first()).toBeVisible();
    await page.evaluate(() => {
      const items = JSON.parse(localStorage.getItem("liteds:logos-bundle")!);
      localStorage.setItem("liteds:logos-bundle", JSON.stringify([...items, { slug: "vercel", type: "wordmark", mono: true }]));
    });
    await openPage(page, "/logos");
    await page.getByRole("button", { name: "Bundle, 2 logos" }).click();

    const dialog = page.getByRole("dialog", { name: "Your bundle" });
    await expect(dialog.getByRole("list", { name: "Logos in your bundle" }).getByRole("listitem")).toHaveCount(2);
    const [download] = await Promise.all([page.waitForEvent("download"), dialog.getByRole("button", { name: "Download ZIP" }).click()]);
    expect(download.suggestedFilename()).toBe("lite-logos-bundle.zip");
    const files = unzipSync(new Uint8Array(fs.readFileSync((await download.path())!)));
    expect(Object.keys(files).sort()).toEqual([
      "lite-logos-bundle/LICENSE.txt",
      "lite-logos-bundle/README.txt",
      "lite-logos-bundle/png/github-icon.png",
      "lite-logos-bundle/png/vercel-wordmark-mono.png",
      "lite-logos-bundle/svg/github-icon.svg",
      "lite-logos-bundle/svg/vercel-wordmark-mono.svg",
    ]);
    expect(new TextDecoder().decode(files["lite-logos-bundle/svg/vercel-wordmark-mono.svg"])).toContain("currentColor");

    await dialog.getByRole("button", { name: "Remove Vercel (Wordmark)" }).click();
    await dialog.getByRole("button", { name: "Clear bundle" }).click();
    await dialog.getByRole("button", { name: "Remove all 1?" }).click();
    await expect(dialog.getByRole("heading", { name: "Your bundle is empty" })).toBeVisible();
  });
});
