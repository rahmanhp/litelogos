import { expect, test } from "@playwright/test";
import { openPage } from "./helpers";

/** The favicon the browser would use: the icon link whose media query matches. */
const activeIcon = (page: import("@playwright/test").Page) =>
  page.$$eval('link[rel~="icon"]', (links) =>
    links.filter((l) => !l.getAttribute("media") || matchMedia(l.getAttribute("media")!).matches).map((l) => l.getAttribute("href")),
  ).then((hrefs) => [...new Set(hrefs)]);

test.describe("site shell", () => {
  test("search finds logos, categories, pages and offers a request", { tag: "@smoke" }, async ({ page }) => {
    await openPage(page, "/");
    await page.getByRole("button", { name: "Search logos" }).first().click();
    const dialog = page.getByRole("dialog", { name: "Search" });
    await dialog.getByRole("combobox").fill("github");
    await expect(dialog.getByRole("option", { name: "GitHub", exact: true })).toBeVisible();
    await expect(dialog.getByRole("option", { name: /See all/ })).toBeVisible();
    await dialog.getByRole("combobox").fill("raycastz");
    await dialog.getByRole("option", { name: /Request a logo/ }).click();
    await expect(page).toHaveURL(/\/request-a-logo\?name=raycastz$/);
    await page.getByRole("button", { name: "Search logos" }).first().click();
    await dialog.getByRole("combobox").fill("trademarks");
    await dialog.getByRole("option", { name: /^Trademarks/ }).first().click();
    await expect(page).toHaveURL(/\/trademarks$/);
  });

  test("the menu leads to every section", { tag: "@smoke" }, async ({ page, isMobile }) => {
    await openPage(page, "/");
    if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
    const scope = isMobile ? page.getByRole("dialog") : page.getByRole("banner");
    await scope.getByRole("link", { name: "Brands", exact: true }).click();
    await expect(page).toHaveURL(/\/brands$/);
    await page.locator("main").getByRole("link", { name: "Trademarks", exact: true }).first().click();
    await expect(page).toHaveURL(/\/trademarks$/);
    await expect(page.getByRole("heading", { level: 1, name: "Trademarks" })).toBeVisible();
  });

  test("the header has the same sections on every page and marks the current one", async ({ page, isMobile }) => {
    test.skip(isMobile, "up to 1024px the sections are in the drawer");
    const nav = page.getByRole("navigation", { name: "Main", exact: true });
    for (const [path, current] of Object.entries({ "/": [], "/logos": ["Logos"], "/logos/github": ["Logos"], "/download": ["Get Started"], "/categories": ["Brands"], "/changelog": ["Resources"], "/legal/license": [], "/setup/web": [] })) {
      await openPage(page, path);
      await expect(nav.getByRole("link")).toHaveText(["Logos", "Get Started", "Brands", "Resources"]);
      await expect(nav.locator("[aria-current]"), path).toHaveText(current);
    }
  });

  test("the header fits from laptop to desktop widths", { tag: "@smoke" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "the desktop project sets the widths");
    await openPage(page, "/categories");
    for (const width of [1025, 1080, 1279, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${width}px`).toBeLessThanOrEqual(0);
      const [nav, search] = await Promise.all([page.getByRole("navigation", { name: "Main", exact: true }).boundingBox(), page.getByRole("button", { name: "Search logos" }).boundingBox()]);
      expect(nav!.x + nav!.width, `${width}px`).toBeLessThan(search!.x);
    }
  });

  test("a breadcrumb leads to the page of the section", async ({ page }) => {
    for (const [path, name, href] of [["/logos/github", "Logos", "/logos"], ["/categories", "Brands", "/brands"], ["/setup/web/vue", "Web setup", "/setup/web"], ["/faq", "Resources", "/resources"], ["/download", "Get Started", "/get-started"], ["/legal/privacy", "Legal", "/legal"]]) {
      await openPage(page, path);
      await expect(page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link")).toContainText(["Home", name]);
      await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name }).click();
      await expect(page).toHaveURL(href);
    }
  });

  test("Support and Legal are in the sidebar and the footer", async ({ page, isMobile }) => {
    await openPage(page, "/support");
    for (const href of ["/support", "/legal/license", "/legal/terms", "/legal/privacy"]) await expect(page.locator(`footer[data-site-footer] a[href="${href}"]`)).toHaveCount(1);
    await expect(page.locator("main").getByRole("link", { name: /^Support with PayPal/ })).toHaveAttribute("href", "https://paypal.me/rahmanhape");
    if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
    const scope = isMobile ? page.getByRole("dialog") : page.getByRole("navigation", { name: "Docs", exact: true });
    await expect(scope.getByRole("link", { name: "Support", exact: true })).toHaveAttribute("aria-current", "page");
    await scope.getByRole("link", { name: "Legal", exact: true }).click();
    await expect(page).toHaveURL("/legal");
  });

  test("a touch never focuses the field of the search or the menu by itself", { tag: "@smoke" }, async ({ browser, isMobile }) => {
    test.skip(isMobile, "it makes its own touch screen");
    const context = await browser.newContext({ hasTouch: true, viewport: { width: 390, height: 800 } });
    const page = await context.newPage();
    // Some phones say that they have a mouse.
    await page.addInitScript(() => {
      const real = window.matchMedia.bind(window);
      window.matchMedia = (query) => real(query.includes("pointer: fine") ? "all" : query);
    });
    await openPage(page, "/get-started");
    await expect(page.locator("html")).toHaveAttribute("data-kbd", /^(mac|ctrl)$/);
    for (const [button, dialog, field] of [["Search logos", "Search", "combobox"], ["Open menu", "Menu", "searchbox"]] as const) {
      await page.getByRole("button", { name: button }).tap();
      const open = page.getByRole("dialog", { name: dialog });
      await expect(open).toBeFocused();
      await open.getByRole(field).first().tap();
      await expect(open.getByRole(field).first()).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(open).toBeHidden();
    }
    await context.close();
  });

  test("with a mouse the search is ready to type in", async ({ page, isMobile }) => {
    test.skip(isMobile, "for a computer");
    await openPage(page, "/get-started");
    await page.getByRole("button", { name: "Search logos" }).click();
    await expect(page.getByRole("dialog", { name: "Search" }).getByRole("combobox")).toBeFocused();
  });

  test("the favicon follows the site theme, picked or from the system", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await openPage(page, "/get-started");
    await expect.poll(() => activeIcon(page)).toEqual(["/favicon-dark.svg"]);
    await page.getByRole("button", { name: "Switch to light theme" }).first().click();
    await expect.poll(() => activeIcon(page)).toEqual(["/favicon-light.svg"]);
    await page.getByRole("button", { name: "Switch to dark theme" }).first().click();
    await expect.poll(() => activeIcon(page)).toEqual(["/favicon-dark.svg"]);
  });

  test("browsers without SVG icons get the PNG icons and favicon.ico", async ({ page, request }) => {
    await openPage(page, "/");
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute("href", "/apple-touch-icon.png");
    const manifest = await (await request.get("/manifest.webmanifest")).json();
    expect(manifest.icons.map((icon: { src: string }) => icon.src)).toEqual([
      "/favicon-light.svg",
      "/icon-192.png",
      "/icon-512.png",
      "/icon-maskable-512.png",
    ]);
    for (const path of ["/favicon.ico", "/apple-touch-icon.png", "/icon-192.png", "/icon-512.png", "/icon-maskable-512.png"]) {
      expect((await request.get(path)).ok(), path).toBe(true);
    }
  });

  test("only the current section starts open in the sidebar", async ({ page, isMobile }) => {
    const openSidebar = async () => {
      if (!isMobile) return page.getByRole("navigation", { name: "Docs" });
      await page.getByRole("button", { name: "Open menu" }).click();
      return page.getByRole("dialog");
    };
    const expectDefault = async (scope: Awaited<ReturnType<typeof openSidebar>>) => {
      await expect(scope.getByRole("button", { expanded: true })).toHaveCount(1);
      await expect(scope.getByRole("button", { name: "Show Brands" })).toHaveAttribute("aria-expanded", "true");
      await expect(scope.getByRole("link", { name: "Categories", exact: true })).toHaveAttribute("aria-current", "page");
      await expect(scope.getByRole("link", { name: "FAQ", exact: true })).toHaveCount(0);
    };
    await openPage(page, "/categories");
    const scope = await openSidebar();
    await expectDefault(scope);

    // Sections open and close by hand, and a reload goes back to the default.
    await scope.getByRole("button", { name: "Show Resources" }).click();
    await scope.getByRole("button", { name: "Show Brands" }).click();
    await expect(scope.getByRole("link", { name: "FAQ", exact: true })).toBeVisible();
    await expect(scope.getByRole("link", { name: "Categories", exact: true })).toHaveCount(0);
    await page.reload();
    await expectDefault(await openSidebar());
  });

  test("the name of a section with its own page opens it, and the arrow beside it the list", async ({ page, isMobile }) => {
    await openPage(page, "/categories");
    if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
    const scope = isMobile ? page.getByRole("dialog") : page.getByRole("navigation", { name: "Docs" });
    const arrow = scope.getByRole("button", { name: "Show Get Started" });
    await arrow.click();
    await expect(arrow).toHaveAttribute("aria-expanded", "true");
    await expect(page).toHaveURL(/\/categories$/);
    await expect(scope.getByRole("link", { name: "Figma plugin", exact: true })).toBeVisible();
    await scope.getByRole("link", { name: "Get Started", exact: true }).click();
    await expect(page).toHaveURL(/\/get-started$/);
  });

  test("Home shows the four Lite sites in their order", async ({ page }) => {
    await openPage(page, "/");
    await expect(page.getByRole("region", { name: "Part of the Lite Design System." }).getByRole("heading", { level: 3 })).toHaveText(["Lite Design System", "Lite Fonts", "Lite Icons", "Lite Logos"]);
  });

  test("the sidebar finds a page and ends with the Lite ecosystem", async ({ page, isMobile }) => {
    await openPage(page, "/get-started");
    let scope = page.getByRole("navigation", { name: "Docs" });
    if (isMobile) {
      // Up to 1024px the sidebar is in the drawer.
      await page.getByRole("button", { name: "Open menu" }).click();
      scope = page.getByRole("dialog");
    }
    await scope.getByRole("button", { name: "Lite ecosystem" }).click();
    for (const [name, href] of [["Lite Design System", "https://litedesignsystem.vercel.app"], ["Lite Fonts", "https://litefonts.vercel.app"], ["Lite Icons", "https://liteicons.vercel.app"]]) {
      const link = scope.getByRole("link", { name: new RegExp(`^${name}`) });
      await expect(link).toHaveAttribute("href", href);
      await expect(link).toHaveAttribute("target", "_blank");
    }
    await scope.getByRole("searchbox", { name: "Find a page" }).fill("categ");
    await expect(scope.getByRole("link", { name: "Categories", exact: true })).toBeVisible();
    await expect(scope.getByRole("link", { name: "Get Started", exact: true })).toHaveCount(0);
    await scope.getByRole("searchbox", { name: "Find a page" }).fill("zzzz");
    await expect(scope.getByText("No pages match.")).toBeVisible();
  });

  test("a docs page links to Give feedback and Discussions on GitHub", async ({ page, isMobile }) => {
    test.skip(isMobile, "the links sit beside On this page above 1024px");
    await openPage(page, "/get-started");
    await expect(page.getByRole("link", { name: /^Give feedback/ })).toHaveAttribute("href", "https://github.com/rahmanhp/litelogos/issues/new/choose");
    await expect(page.getByRole("link", { name: /^Ask in Discussions/ })).toHaveAttribute("href", "https://github.com/rahmanhp/litelogos/discussions");
  });

  test("the theme toggle saves the choice", { tag: "@smoke" }, async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await openPage(page, "/");
    await page.getByRole("button", { name: "Switch to dark theme" }).first().click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });
});
