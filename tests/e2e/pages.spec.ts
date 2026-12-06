import { expect, test } from "@playwright/test";

const INDEXNOW_KEY = "4d1897b518cc068b2558ce0335b9305d";

test("home has the SEO basics", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Lite Logos — free brand logos as clean SVGs (coming soon)");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Brand logos, clean and consistent.");
  await expect(page.getByText("Coming soon", { exact: true })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://litelogos.vercel.app");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /free library of brand logos/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /opengraph-image/);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
  const jsonLd = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
  expect(jsonLd["@graph"].map((node: { "@type": string }) => node["@type"])).toEqual(["WebSite", "Organization"]);
});

test("home shows the trademark note and the Lite family", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("contentinfo")).toContainText("All logos are trademarks of their respective owners");
  await expect(page.getByRole("contentinfo")).toContainText("Created by Rahman Haryanto");
  await expect(page.getByRole("link", { name: /Lite Icons/ })).toHaveAttribute("href", "https://liteicons.vercel.app");
});

test("unknown pages answer 404", async ({ page }) => {
  const res = await page.goto("/logos/not-a-brand");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page doesn’t exist yet");
});

test("sitemap, robots, manifest, favicon, share image and IndexNow key are served", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("<loc>https://litelogos.vercel.app</loc>");
  expect(sitemap).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}T00:00:00.000Z<\/lastmod>/);

  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Sitemap: https://litelogos.vercel.app/sitemap.xml");
  expect(robots).toContain("Allow: /");

  expect((await request.get("/manifest.webmanifest")).ok()).toBe(true);
  expect((await request.get("/icon.svg")).headers()["content-type"]).toContain("image/svg+xml");
  const og = await request.get("/opengraph-image");
  expect(og.headers()["content-type"]).toBe("image/png");

  expect((await (await request.get(`/${INDEXNOW_KEY}.txt`)).text()).trim()).toBe(INDEXNOW_KEY);
  // Google Search Console verification: removing this file un-verifies the site.
  expect(await (await request.get("/google15f00b94d0e2a82c.html")).text()).toContain("google-site-verification: google15f00b94d0e2a82c.html");
});

test("the page never scrolls sideways", async ({ page }) => {
  for (const width of [1440, 768, 375]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `at ${width}px`).toBe(0);
  }
});
