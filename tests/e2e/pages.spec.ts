import { expect, test } from "@playwright/test";
import { ROUTES, openPage, smokeTag } from "./helpers";

test.describe("every page", () => {
  for (const path of ROUTES) {
    test(`${path} renders one h1, a description and a canonical URL`, { tag: smokeTag(path) }, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{40,}/);
      const canonical = path === "/" ? "https://litelogos.vercel.app" : `https://litelogos.vercel.app${path}`;
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
    });
  }

  test("an unknown page or brand answers 404 with ways on", { tag: "@smoke" }, async ({ page }) => {
    expect((await page.goto("/logos/not-a-real-brand"))?.status()).toBe(404);
    const res = await page.goto("/not-a-page");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
    await expect(page.getByRole("main").getByRole("link", { name: /Request a logo/ })).toHaveAttribute("href", "/request-a-logo");
    await page.getByRole("button", { name: "Search logos" }).last().click();
    await expect(page.getByRole("dialog", { name: "Search" })).toBeVisible();
  });
});

test.describe("brand page", () => {
  test("shows the logo's types with actions, usage and more brands", async ({ page }) => {
    await openPage(page, "/logos/github");
    await expect(page.getByRole("heading", { level: 1, name: "GitHub" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Download Wordmark as SVG" }).first()).toBeVisible();
    await page.getByRole("tab", { name: "HTML" }).click();
    await expect(page.getByText("cdn.jsdelivr.net/npm/@liteds/logos", { exact: false }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /^See all/ })).toHaveAttribute("href", /\/logos\?category=/);
    const ld = await page.locator('script[type="application/ld+json"]').textContent();
    expect(ld).toContain('"ImageObject"');
  });
});

test.describe("request a logo", () => {
  test("needs a name, then opens a prefilled GitHub issue", { tag: "@smoke" }, async ({ page, context }) => {
    await openPage(page, "/request-a-logo?name=Raycast");
    const name = page.getByRole("textbox", { name: /Brand name/ });
    await expect(name).toHaveValue("Raycast");
    await name.fill("");
    await page.getByRole("button", { name: /Open request on GitHub/ }).click();
    await expect(page.getByText("Enter the brand name.")).toBeVisible();
    await name.fill("Raycast");
    await page.getByRole("textbox", { name: /Official website/ }).fill("https://www.raycast.com");
    await context.route("https://github.com/**", (route) => route.fulfill({ status: 200, body: "ok" }));
    const [popup] = await Promise.all([context.waitForEvent("page"), page.getByRole("button", { name: /Open request on GitHub/ }).click()]);
    const url = new URL(popup.url());
    // The Request a logo form on GitHub, its fields filled in by id.
    expect(url.origin + url.pathname).toBe("https://github.com/rahmanhp/litelogos/issues/new");
    expect(url.searchParams.get("template")).toBe("logo-request.yml");
    expect(url.searchParams.get("title")).toBe("[Logo]: Raycast");
    expect(url.searchParams.get("brand")).toBe("Raycast");
    expect(url.searchParams.get("website")).toBe("https://www.raycast.com");
    expect(url.searchParams.get("notes")).toContain("Variants: Icon, Wordmark");
  });
});

test.describe("packages", () => {
  test("lists the packages, the CDN, the plugin and the downloads", async ({ page }) => {
    await openPage(page, "/packages");
    const packages = ["logos", "logos-react", "logos-vue", "logos-react-native", "logos-svelte", "logos-astro", "logos-angular"].map((name) => `@liteds/${name}`).concat("LiteDSLogos", "liteds-logos", "LiteDS.Logos");
    for (const name of [...packages, "jsDelivr", "Lite Logos for Figma", "Lite Logos on Figma Community", "ZIP · SVG and PNG"]) {
      await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
    }
    // The cards keep this order, and every package has a row in Versions.
    const headings = await page.getByRole("heading", { level: 2 }).allTextContents();
    expect(headings.slice(0, packages.length)).toEqual(packages);
    for (const name of packages) await expect(page.getByRole("cell", { name, exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Read the docs" }).nth(3)).toHaveAttribute("href", "/docs/react-native");
    await expect(page.locator("#figma-plugin")).toBeVisible();
    await expect(page.locator("#figma-library")).toBeVisible();
    await expect(page.getByRole("link", { name: /Download · Mono black/ })).toHaveAttribute("href", /\/downloads\/lite-logos-v.+-mono-black\.zip$/);
  });
});

test.describe("SEO files", () => {
  test("the sitemap lists the pages and every brand page", { tag: "@smoke" }, async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    expect(xml).toContain("<loc>https://litelogos.vercel.app/logos</loc>");
    expect(xml).toContain("<loc>https://litelogos.vercel.app/docs/react</loc>");
    expect(xml).toContain("<loc>https://litelogos.vercel.app/logos/github</loc>");
    expect(xml.match(/<url>/g)!.length).toBeGreaterThan(1981 + 20);
  });

  test("robots points to the sitemap", async ({ request }) => {
    const txt = await (await request.get("/robots.txt")).text();
    expect(txt).toContain("Sitemap: https://litelogos.vercel.app/sitemap.xml");
  });

  test("the IndexNow key file is served as plain text at the site root", async ({ request }) => {
    const key = "4d1897b518cc068b2558ce0335b9305d";
    const response = await request.get(`/${key}.txt`, { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/plain");
    expect((await response.text()).trim()).toBe(key);
  });
});

test.describe("header", () => {
  test("shows the version, and the release date on tap or hover", async ({ page }) => {
    await openPage(page, "/");
    const chip = page.getByRole("banner").getByRole("button", { name: /^Version v\d+\.\d+\.\d+$/ });
    await expect(chip).toBeVisible();
    await chip.click();
    await expect(page.getByRole("tooltip")).toContainText("Last updated");
  });
});

