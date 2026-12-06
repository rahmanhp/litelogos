import { expect, test, type Page } from "@playwright/test";

const form = (page: Page) => page.getByRole("form", { name: "Notify me" });
const email = (page: Page) => page.getByLabel("Get notified at launch");

test("signing up shows the confirmation and sends the email once", async ({ page }) => {
  const bodies: unknown[] = [];
  await page.route("/api/notify", async (route) => {
    bodies.push(route.request().postDataJSON());
    await new Promise((resolve) => setTimeout(resolve, 300));
    await route.fulfill({ json: { ok: true } });
  });
  await page.goto("/");
  await email(page).fill("  Hello@Example.com ");
  const button = form(page).getByRole("button", { name: "Notify me" });
  await button.click();
  // A second click while sending is ignored.
  await form(page).getByRole("button", { name: "Sending…" }).click({ force: true });
  await expect(page.getByRole("status")).toContainText("You’re on the list.");
  expect(bodies).toEqual([{ email: "hello@example.com", company: "" }]);
});

test("an invalid email is caught before sending", async ({ page }) => {
  let calls = 0;
  await page.route("/api/notify", (route) => {
    calls++;
    return route.fulfill({ json: { ok: true } });
  });
  await page.goto("/");
  await email(page).fill("not-an-email");
  await email(page).press("Enter");
  await expect(form(page).getByRole("alert")).toContainText("That email doesn’t look right");
  await expect(email(page)).toHaveAttribute("aria-invalid", "true");
  await expect(email(page)).toBeFocused();
  expect(calls).toBe(0);
  // Typing again clears the error.
  await email(page).fill("hello@example.com");
  await expect(email(page)).not.toHaveAttribute("aria-invalid", "true");
});

test("a server error keeps the form and explains what to do", async ({ page }) => {
  await page.route("/api/notify", (route) => route.fulfill({ status: 429, json: { error: "rate-limited" } }));
  await page.goto("/");
  await email(page).fill("hello@example.com");
  await form(page).getByRole("button", { name: "Notify me" }).click();
  await expect(form(page).getByRole("alert")).toContainText("Too many tries");
  await expect(email(page)).toHaveValue("hello@example.com");
});

test("the API validates input and only accepts same-site requests", async ({ request, baseURL }) => {
  const invalid = await request.post("/api/notify", { data: { email: "nope" } });
  expect(invalid.status()).toBe(400);

  const bot = await request.post("/api/notify", { data: { email: "bot@example.com", company: "Spam Inc" } });
  expect(bot.status()).toBe(200);

  const crossSite = await request.post("/api/notify", {
    data: { email: "hello@example.com" },
    headers: { origin: "https://evil.example" },
  });
  expect(crossSite.status()).toBe(403);

  // No Upstash in tests: a valid sign-up says the service is unavailable instead of pretending it worked.
  const valid = await request.post("/api/notify", { data: { email: "hello@example.com" }, headers: { origin: baseURL! } });
  expect(valid.status()).toBe(503);
});
