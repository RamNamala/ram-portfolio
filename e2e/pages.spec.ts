import { expect, test } from "@playwright/test";

const PAGES = [
  "/",
  "/projects",
  "/projects/zero-trust-ai-control-plane",
  "/projects/i-mach",
  "/resume",
];

test.describe("public pages", () => {
  for (const path of PAGES) {
    test(`${path} renders with one h1, landmarks and no console errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text());
      });
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("main#main")).toBeVisible();
      await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
      await expect(page.locator("footer")).toBeVisible();
      await page.waitForLoadState("networkidle");
      expect(errors, errors.join("\n")).toEqual([]);
    });

    test(`${path} has no horizontal overflow`, async ({ page }) => {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
    });
  }

  test("every image has alt text", async ({ page }) => {
    for (const path of PAGES) {
      await page.goto(path);
      const missing = await page.locator("img:not([alt])").count();
      expect(missing, `${path} has <img> without alt`).toBe(0);
    }
  });

  test("home shows the sections in order", async ({ page }) => {
    await page.goto("/");
    const ids = await page.locator("main section[id]").evaluateAll((els) => els.map((e) => e.id));
    const want = ["experience", "projects", "skills", "contact"];
    const order = want.map((id) => ids.indexOf(id));
    expect(order.every((i) => i >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  test("resume download link points at the PDF", async ({ page, request }) => {
    await page.goto("/");
    const href = await page
      .getByRole("link", { name: /resume/i })
      .first()
      .getAttribute("href");
    expect(href).toBe("/resume/ram-kishore-namala-ai-engineer.pdf");
    const pdf = await request.get(href!);
    expect(pdf.status()).toBe(200);
    expect(pdf.headers()["content-type"]).toContain("application/pdf");
  });
});

test.describe("projects", () => {
  test("category filter narrows the list", async ({ page }) => {
    await page.goto("/projects");
    const cards = page.locator("main li article");
    await expect(cards).toHaveCount(5);
    await page.getByRole("button", { name: /^Academic/ }).click();
    await expect(cards).toHaveCount(2);
    await expect(page.getByRole("button", { name: /^Academic/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await page.getByRole("button", { name: /^All/ }).click();
    await expect(cards).toHaveCount(5);
  });

  test("I-MACH says 'ran locally' and never claims the GPU", async ({ page }) => {
    await page.goto("/projects/i-mach");
    const text = await page.locator("main").innerText();
    expect(text).toContain("ran locally");
    expect(text).not.toMatch(/RTX\s*2060/i);
  });
});

test.describe("status codes and crawling", () => {
  test("unknown project and page return 404 with the styled page", async ({ page }) => {
    for (const path of ["/projects/does-not-exist", "/nope"]) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(404);
      await expect(page.getByRole("heading", { name: "Nothing retrieved." })).toBeVisible();
    }
  });

  test("/admin redirects to sign-in when signed out", async ({ page }) => {
    for (const path of ["/admin", "/admin/messages", "/admin/projects/new"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/admin\/login$/);
    }
    await expect(page.getByRole("heading", { name: "Admin sign-in" })).toBeVisible();
  });

  test("robots, sitemap and llms.txt", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Disallow: /admin");
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/projects/i-mach</loc>");
    expect(sitemap).not.toContain("/admin");
    const llms = await request.get("/llms.txt");
    expect(llms.status()).toBe(200);
    expect(await llms.text()).toContain("# Ram Kishore Namala");
  });
});
