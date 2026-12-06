import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

const summarize = (violations: Awaited<ReturnType<AxeBuilder["analyze"]>>["violations"]) =>
  violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`);

for (const url of ["/", "/not-a-page"]) {
  test(`${url} has no WCAG 2.1 A/AA violations`, async ({ page }) => {
    await page.goto(url);
    await page.waitForLoadState("networkidle");
    expect(summarize((await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations)).toEqual([]);
  });
}

test("the Notify me error and success states have no violations", async ({ page }) => {
  await page.route("/api/notify", (route) => route.fulfill({ json: { ok: true } }));
  await page.goto("/");
  const email = page.getByLabel("Get notified at launch");
  await email.fill("nope");
  await email.press("Enter");
  await expect(page.getByRole("form", { name: "Notify me" }).getByRole("alert")).not.toBeEmpty();
  expect(summarize((await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations)).toEqual([]);

  await email.fill("hello@example.com");
  await email.press("Enter");
  await expect(page.getByRole("status")).toBeVisible();
  expect(summarize((await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations)).toEqual([]);
});
