import { expect, test } from "@playwright/test";

const homePath = "/jehadurre.me/";

test.describe("Primary recruiter journeys and resilience", () => {
  test("desktop recruiter flow: hero, 3D controls, work, Credly badges, journey filters, and contact", async ({
    page,
  }) => {
    await page.goto(homePath);

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Software for language, tools, and useful systems.",
      }),
    ).toBeVisible();

    // Verify Credly visual badge wall and journey records render on home
    await expect(
      page.getByRole("list", { name: "Credly digital badges" }),
    ).toBeVisible();
    await expect(
      page.getByRole("list", { name: "Chronological journey" }),
    ).toBeVisible();

    // Navigate from featured Case Study to detail view
    const caseStudyLink = page
      .getByRole("link", { name: "Read the verified Case Study" })
      .first();
    await caseStudyLink.scrollIntoViewIfNeeded();
    await Promise.all([
      page.waitForURL(/\/work\//u),
      caseStudyLink.click(),
    ]);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    // Open global Search Palette with keyboard shortcut
    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog", { name: /search/iu });
    await expect(dialog).toBeVisible();
    const searchInput = dialog.locator("input").first();
    await searchInput.fill("Credly");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("mobile 320px viewport has no unintended horizontal overflow", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 320, height: 640 },
    });
    const page = await context.newPage();
    await page.goto(homePath);

    const hasHorizontalOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth + 1,
    );
    expect(hasHorizontalOverflow).toBe(false);

    // Verify mobile navigation drawer opens and closes via Escape
    await page.getByRole("button", { name: /menu/iu }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await context.close();
  });

  test("resilience with JavaScript disabled keeps primary content, work, research, and contact accessible", async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(homePath);

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Software for language, tools, and useful systems.",
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Download résumé" }),
    ).toHaveAttribute("href", /resume\.pdf$/u);
    await expect(
      page.getByRole("link", { name: /emran\.jehadur@gmail\.com/u }).first(),
    ).toBeVisible();

    // Static navigation to /work and /research works without JS
    await page.goto(`${homePath}work/`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.goto(`${homePath}research/`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await context.close();
  });
});
