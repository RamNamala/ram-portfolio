import { expect, test } from "@playwright/test";

test.describe("keyboard", () => {
  test.skip(({ isMobile }) => isMobile, "keyboard checks run on desktop");

  test("skip link is the first stop and jumps to main", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });

  test("focus is visible on interactive elements", async ({ page }) => {
    await page.goto("/");
    for (let i = 0; i < 4; i++) await page.keyboard.press("Tab");
    const outline = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el);
      return { style: s.outlineStyle, width: parseFloat(s.outlineWidth), shadow: s.boxShadow };
    });
    expect(outline).not.toBeNull();
    expect((outline!.style !== "none" && outline!.width > 0) || outline!.shadow !== "none").toBe(
      true,
    );
  });

  test("experience 'Full details' opens from the keyboard", async ({ page }) => {
    await page.goto("/#experience");
    const summary = page.locator("#experience details > summary").first();
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#experience details").first()).toHaveAttribute("open", "");
  });
});

test.describe("contact form", () => {
  test("empty submit shows field errors without sending", async ({ page }) => {
    await page.goto("/#contact");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.locator("#contact-name")).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#contact-email")).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#contact-message")).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#contact-status")).toContainText("fix the highlighted fields");
  });

  test("a bad email keeps the visitor's text", async ({ page }) => {
    await page.goto("/#contact");
    await page.locator("#contact-name").fill("Test Visitor");
    await page.locator("#contact-email").fill("not-an-email");
    await page
      .locator("#contact-message")
      .fill("Hello, this message should survive a validation error.");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.locator("#contact-email")).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#contact-message")).toHaveValue(/should survive/);
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("no smooth scroll, no 3D, content shown at its final state", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    // Lenis never starts
    await expect(page.locator("html")).not.toHaveClass(/lenis/);
    // No WebGL scene: at most the still 2D poster canvas
    // three.js tags its canvas with data-engine="three.js rNNN"
    const webgl = await page.evaluate(() =>
      [...document.querySelectorAll("canvas")].some((c) => c.dataset.engine?.startsWith("three")),
    );
    expect(webgl).toBe(false);
    // Impact numbers are already final, section titles already visible
    // (the visible digits are the absolutely-positioned span; it must read the final value)
    await expect(
      page.locator("span.absolute.inset-0", { hasText: /^45K\+$/ }).first(),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: /Experience/i }).first()).toBeVisible();
    // No custom cursor ring
    await expect(page.locator("[data-cursor-ring]")).toHaveCount(0);
  });
});

test.describe("full motion (desktop)", () => {
  test.skip(({ isMobile }) => isMobile, "3D is desktop-only");

  test("smooth scroll and the 3D hero load after first paint", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/lenis/);
    // Same rule as the site (hooks/use-motion-profile.ts, hero-visual.tsx):
    // 3D only with WebGL on a machine that isn't low-power (>4 cores, >4 GB).
    // CI runners have 4 cores, so they correctly get the 2D canvas instead.
    const expects3d = await page.evaluate(() => {
      const n = navigator as Navigator & { deviceMemory?: number };
      const c = document.createElement("canvas");
      const webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
      return webgl && (n.hardwareConcurrency ?? 8) > 4 && (n.deviceMemory ?? 8) > 4;
    });
    if (!expects3d) {
      await expect(page.locator("canvas").first()).toBeAttached({ timeout: 20_000 });
    } else {
      await expect
        .poll(
          () =>
            page.evaluate(() =>
              [...document.querySelectorAll("canvas")].some((c) =>
                c.dataset.engine?.startsWith("three"),
              ),
            ),
          { timeout: 20_000 },
        )
        .toBe(true);
    }
    await expect(page.locator("#hero-title")).toBeVisible();
  });
});
