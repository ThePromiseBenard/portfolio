import { expect, test } from "@playwright/test";

test("the personal introduction is present before hydration", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Promise Benard Augustine");
  await expect(page.getByText("Product Engineer")).toBeVisible();
  await expect(page.locator("figcaption")).toContainText("Nigeria");
  await expect(page.getByText(/For eight years/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Get in touch" })).toHaveAttribute(
    "href",
    /^mailto:/,
  );
  await expect(page.getByRole("link", { name: "Explore my work" })).toHaveAttribute(
    "href",
    "/work",
  );
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link")).toHaveCount(
    5,
  );
  await page.close();
});

test("one square portrait shows the local time in Nigeria", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.clock.install({ time: new Date("2026-06-20T22:59:05Z") });
  await page.goto("/");
  await expect(page).toHaveTitle("Promise Benard Augustine · Product Engineer");
  const logo = page.getByRole("link", {
    name: "ThePromisebenard · Promise Benard Augustine, home",
  });
  await expect(logo).toHaveAttribute("href", "/");
  const face = logo.locator("img");
  await expect
    .poll(() => face.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
  const portrait = await face.boundingBox();
  const signature = await logo.locator("svg").boundingBox();
  expect(signature!.y).toBeGreaterThanOrEqual(portrait!.y + portrait!.height);
  expect(signature!.x + signature!.width / 2).toBeCloseTo(
    portrait!.x + portrait!.width / 2,
    0,
  );
  await expect(page.getByRole("tablist")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Show next portrait" })).toHaveCount(0);
  const photo = page.locator("main figure img");
  await expect(photo).toHaveCount(1);
  await expect(photo).toHaveAttribute("alt", /smiling/);
  await expect
    .poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
  const box = await photo.boundingBox();
  const caption = page.locator("figcaption");
  await expect(caption).toContainText("Nigeria");
  await expect(caption).toContainText("23:59 WAT");
  expect(box!.height).toBeCloseTo(box!.width, 0);
  expect((await caption.boundingBox())!.y).toBeGreaterThanOrEqual(box!.y + box!.height);
  await page.clock.fastForward(60_000);
  await expect(caption).toContainText("00:00 WAT");
  expect(errors).toEqual([]);
});

test("appearance, reduced motion and narrow screens", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const root = page.locator("html");
  await expect(root).toHaveCSS("scroll-behavior", "auto");
  await expect(root).toHaveCSS("color-scheme", "dark");
  const appearance = page.getByRole("button", { name: "Appearance" });
  await appearance.click();
  await page.getByRole("button", { name: "Light" }).click();
  await page.getByRole("button", { name: "Moss" }).click();
  await expect(root).toHaveCSS("background-color", "rgb(245, 249, 240)");
  await page.keyboard.press("Escape");
  await expect(appearance).toBeFocused();
  await page.reload();
  await expect(root).toHaveAttribute("data-tint", "Moss");
  await appearance.click();
  await expect(page.getByRole("button", { name: "Moss" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.keyboard.press("Escape");
  await expect(root).toHaveCSS("color-scheme", "light");
  await expect(page.getByRole("link", { name: "Explore my work" })).toHaveCSS(
    "transition-duration",
    /^0s(, 0s)*$/,
  );
  for (const width of [320, 375, 680, 681, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await root.evaluate((node) => node.scrollWidth)).toBeLessThanOrEqual(width);
  }
});
