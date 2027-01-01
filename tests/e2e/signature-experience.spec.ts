import { expect, test, type Page } from "@playwright/test";

const homePath = "/jehadurre.me/";
const isMobileProject = (projectName: string) => projectName.includes("mobile");

test.describe.configure({ mode: "serial" });

async function disableWebGL(page: Page) {
  await page.addInitScript(() => {
    Object.defineProperty(window, "WebGLRenderingContext", {
      configurable: true,
      value: undefined,
    });
    Object.defineProperty(window, "WebGL2RenderingContext", {
      configurable: true,
      value: undefined,
    });
  });
}

async function setStoredTheme(page: Page, theme: "light" | "dark") {
  await page.addInitScript((storedTheme) => {
    window.localStorage.setItem("portfolio-theme", storedTheme);
  }, theme);
}

async function waitForBrowserExperience(page: Page) {
  await page.waitForFunction(
    () =>
      document.querySelector('[data-testid="signature-experience"]') !== null ||
      document.querySelector(
        '[data-testid="alternative-rendering"][data-rendering-state="failure"]',
      ) !== null,
    undefined,
    { timeout: 30_000 },
  );

  const experience = page.getByTestId("signature-experience");
  test.skip(
    (await experience.count()) === 0,
    "This Chromium host cannot initialize WebGL; component tests cover the controller state.",
  );
  return experience;
}

async function waitForAlternativeState(
  page: Page,
  state: "failure" | "loading" | "no-webgl" | "reduced-motion",
) {
  const alternative = page.locator(
    `[data-testid="alternative-rendering"][data-rendering-state="${state}"]`,
  ).last();
  await expect(alternative).toBeVisible({ timeout: 30_000 });
  await page.evaluate(() => document.fonts.ready);
  return alternative;
}

test.describe("Signature Experience resilience", () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(isMobileProject(testInfo.project.name), "Behavior runs once in desktop Chromium.");
  });

  /** Validates: Requirements 2.5, 6.7, 11.3 */
  test("Reduced Motion keeps a stable Alternative Rendering", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(homePath);

    const alternative = await waitForAlternativeState(page, "reduced-motion");
    await expect(page.getByTestId("signature-experience")).toHaveCount(0);
    await expect(alternative.locator("animate, animateMotion, animateTransform")).toHaveCount(0);
  });

  /** Validates: Requirements 2.6, 11.3 */
  test("WebGL unavailability preserves the Alternative Rendering", async ({ page }) => {
    await disableWebGL(page);
    await page.goto(homePath);

    await waitForAlternativeState(page, "no-webgl");
    await expect(page.locator("main")).toBeVisible();
    await expect(page.getByRole("link", { name: "View selected work" })).toBeVisible();
  });

  /** Validates: Requirements 2.6, 11.3 */
  test("context loss switches to the fallback without retrying", async ({ page }) => {
    await page.goto(homePath);

    const experience = await waitForBrowserExperience(page);
    await expect(experience).toHaveAttribute("data-ready", "true", {
      timeout: 30_000,
    });
    const canvas = experience.locator("canvas");
    await expect(canvas).toHaveCount(1);

    const contextLossSupported = await canvas.evaluate((element) => {
      const canvasElement = element as HTMLCanvasElement;
      const context =
        canvasElement.getContext("webgl2") ?? canvasElement.getContext("webgl");
      const extension = context?.getExtension("WEBGL_lose_context");
      extension?.loseContext();
      return Boolean(extension);
    });

    expect(contextLossSupported).toBe(true);
    await waitForAlternativeState(page, "failure");
    await expect(page.getByTestId("signature-experience")).toHaveCount(0);
  });

  /** Validates: Requirements 2.7, 7.4, 11.3 */
  test("off-screen and hidden-document states pause the animation loop", async ({ page }) => {
    await page.goto(homePath);

    const experience = await waitForBrowserExperience(page);
    await expect(experience).toHaveAttribute("data-animating", "true", {
      timeout: 30_000,
    });

    await page.locator("#contact").scrollIntoViewIfNeeded();
    await expect(experience).toHaveAttribute("data-animating", "false");

    await experience.scrollIntoViewIfNeeded();
    await expect(experience).toHaveAttribute("data-animating", "true");
    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", {
        configurable: true,
        value: "hidden",
      });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect(experience).toHaveAttribute("data-animating", "false");
  });

  /** Validates: Requirements 7.5, 11.3 */
  test("avatar asset failure keeps local HTML and the Alternative Rendering", async ({
    page,
  }) => {
    await page.route(/\/(?:model\/JehadurRE\.glb|animations\/Idle\.fbx)$/, (route) =>
      route.abort("failed"),
    );
    await page.goto(homePath);

    await waitForAlternativeState(page, "failure");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: "Download résumé" })).toBeVisible();
  });

  /** Validates: Requirements 2.3, 11.3 */
  test("fine-pointer response remains bounded", async ({ page }) => {
    await page.goto(homePath);

    const experience = await waitForBrowserExperience(page);
    await expect(experience).toBeVisible({ timeout: 30_000 });
    const bounds = await experience.boundingBox();
    expect(bounds).not.toBeNull();

    await page.mouse.move(bounds!.x + bounds!.width - 2, bounds!.y + bounds!.height - 2);
    await expect
      .poll(async () =>
        Math.abs(Number(await experience.getAttribute("data-parallax-x"))),
      )
      .toBeGreaterThan(0.05);
    await expect
      .poll(async () =>
        Math.abs(Number(await experience.getAttribute("data-parallax-y"))),
      )
      .toBeGreaterThan(0.05);

    const x = Number(await experience.getAttribute("data-parallax-x"));
    const y = Number(await experience.getAttribute("data-parallax-y"));
    expect(Math.abs(x)).toBeLessThanOrEqual(0.65);
    expect(Math.abs(y)).toBeLessThanOrEqual(0.45);
  });
});

test.describe("Signature Experience visual snapshots", () => {
  /** Validates: Requirements 2.5, 2.6, 6.7 */
  test("captures deterministic light and dark desktop alternatives", async ({
    page,
  }, testInfo) => {
    test.skip(isMobileProject(testInfo.project.name), "Desktop visual baseline.");
    await disableWebGL(page);
    await setStoredTheme(page, "light");
    await page.goto(homePath);
    let alternative = await waitForAlternativeState(page, "no-webgl");
    await expect(alternative).toHaveScreenshot("signature-light-desktop.png", {
      animations: "disabled",
    });

    await page.getByRole("button", { name: "Dark" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    alternative = page.getByTestId("alternative-rendering");
    await expect(alternative).toHaveScreenshot("signature-dark-desktop.png", {
      animations: "disabled",
    });
  });

  /** Validates: Requirements 2.6, 11.3 */
  test("captures the mobile Alternative Rendering", async ({ page }, testInfo) => {
    test.skip(!isMobileProject(testInfo.project.name), "Mobile visual baseline.");
    await disableWebGL(page);
    await setStoredTheme(page, "light");
    await page.goto(homePath);

    const alternative = await waitForAlternativeState(page, "no-webgl");
    await expect(alternative).toHaveScreenshot("signature-light-mobile.png", {
      animations: "disabled",
    });
  });

  /** Validates: Requirements 2.5, 6.7 */
  test("captures the Reduced Motion Alternative Rendering", async ({
    page,
  }, testInfo) => {
    test.skip(isMobileProject(testInfo.project.name), "Desktop state baseline.");
    await setStoredTheme(page, "light");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(homePath);

    const alternative = await waitForAlternativeState(page, "reduced-motion");
    await expect(alternative).toHaveScreenshot("signature-reduced-motion.png", {
      animations: "disabled",
    });
  });

  /** Validates: Requirements 7.5, 11.3 */
  test("captures the asset-failure Alternative Rendering", async ({
    page,
  }, testInfo) => {
    test.skip(isMobileProject(testInfo.project.name), "Desktop state baseline.");
    await setStoredTheme(page, "light");
    await page.route(/\/(?:model\/JehadurRE\.glb|animations\/Idle\.fbx)$/, (route) =>
      route.abort("failed"),
    );
    await page.goto(homePath);

    const alternative = await waitForAlternativeState(page, "failure");
    await expect(alternative).toHaveScreenshot("signature-asset-failure.png", {
      animations: "disabled",
    });
  });
});
