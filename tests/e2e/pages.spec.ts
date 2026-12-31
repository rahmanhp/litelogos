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
    await expect(page).toHaveTitle(/^GitHub logo — SVG, PNG & React/);
    await expect(page.getByRole("heading", { level: 1, name: "GitHub" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Download Wordmark as SVG" }).first()).toBeVisible();
    const install = page.getByRole("region", { name: "Install" });
    await install.getByRole("tab", { name: "JavaScript" }).click();
    await expect(install).toContainText("toSvg(githubLogo");
    await expect(install.getByRole("link", { name: "Read the full setup guide" })).toHaveAttribute("href", "/setup/web/javascript");
    await install.getByRole("tab", { name: "SVG" }).click();
    await expect(install).toContainText("cdn.jsdelivr.net/npm/@liteds/logos");
    await expect(page.getByRole("link", { name: /^See all/ })).toHaveAttribute("href", /\/logos\?category=/);
    const tiles = page.getByRole("region", { name: /^More in/ }).getByRole("listitem");
    await expect(tiles).toHaveCount(8);
    // Full rows of square tiles at every width.
    for (const [width, columns] of [[375, 2], [768, 4], [1024, 8], [1440, 8]]) {
      await page.setViewportSize({ width, height: 900 });
      const boxes = await tiles.evaluateAll((all) => all.map((tile) => tile.getBoundingClientRect().toJSON() as DOMRect));
      expect(boxes.filter((box) => box.top === boxes[0].top), `${width}px`).toHaveLength(columns);
      expect(Math.abs(boxes[0].width - boxes[0].height), `${width}px`).toBeLessThan(2);
    }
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

test.describe("downloads", () => {
  test("has the ZIPs, the CDN, Figma and every package with its guide", { tag: "@smoke" }, async ({ page, request }) => {
    await openPage(page, "/download");
    const main = page.getByRole("main");
    const links = main.locator("a[download]");
    await expect(links).toHaveCount(3);
    for (const href of await links.evaluateAll((all) => all.map((link) => link.getAttribute("href")!))) {
      expect(href).toMatch(/^\/downloads\/lite-logos-v.+-(color|mono-black|mono-white)\.zip$/);
      const response = await request.head(href);
      expect(response.status(), href).toBe(200);
      expect(response.headers()["content-type"]).toContain("zip");
    }
    const names = ["react", "vue", "svelte", "astro", "angular"].map((name) => `@liteds/logos-${name}`);
    await expect(main.getByRole("term")).toHaveText([...names, "@liteds/logos", "LiteDSLogos", "io.github.rahmanhp:liteds-logos", "LiteDS.Logos", "@liteds/logos-react-native"]);
    await expect(main.getByRole("link", { name: "Svelte guide" })).toHaveAttribute("href", "/setup/web/svelte");
    await expect(main.getByRole("link", { name: "Windows guide" })).toHaveAttribute("href", "/setup/windows");
    await expect(main.getByText("Coming soon")).toBeVisible();
  });
});

test.describe("SEO files", () => {
  test("the sitemap lists the pages and every brand page", { tag: "@smoke" }, async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    expect(xml).toContain("<loc>https://litelogos.vercel.app/logos</loc>");
    expect(xml).toContain("<loc>https://litelogos.vercel.app/setup/web/react</loc>");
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

test.describe("static files", () => {
  test("every page shares one image, and it exists", async ({ page, request }) => {
    for (const path of ["/", "/logos/github", "/setup/web"]) {
      await page.goto(path);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", "https://litelogos.vercel.app/og.png");
    }
    const image = await request.get("/og.png");
    expect(image.headers()["content-type"]).toBe("image/png");
  });

  test("the file that verifies the site for Google answers", async ({ request }) => {
    const response = await request.get("/google15f00b94d0e2a82c.html", { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain("google-site-verification");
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

test("addresses of earlier versions lead to their new page", async ({ page }) => {
  for (const [from, to] of [
    ["/docs", "/get-started"],
    ["/docs/icon-and-wordmark", "/icon-and-wordmark"],
    ["/docs/size-and-color", "/size-and-color"],
    ["/docs/figma-plugin", "/figma-plugin"],
    ["/docs/categories", "/categories"],
    ["/docs/faq", "/faq"],
    ["/docs/react", "/setup/web/react"],
    ["/docs/svg", "/setup/web/svg"],
    ["/docs/swift", "/setup/apple"],
    ["/docs/android", "/setup/android"],
    ["/docs/react-native", "/setup/react-native"],
    ["/packages", "/download"],
    ["/license", "/legal/license"],
    ["/terms", "/legal/terms"],
    ["/privacy", "/legal/privacy"],
  ] as const) {
    await openPage(page, from);
    await expect(page).toHaveURL(to);
  }
});
