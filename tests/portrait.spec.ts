import { expect, test } from "@playwright/test";

test("the personal introduction is present before hydration", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Promise Benard");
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

test("the portrait, biography and links stay in sync without moving the controls", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const tabs = page.getByRole("tablist");
  const photo = page.getByRole("button", { name: "Show next portrait" });
  const engineer = page.getByRole("tab", { name: "Engineer" });
  await expect(engineer).toHaveAttribute("aria-selected", "true");
  const initial = await tabs.boundingBox();
  await engineer.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Teacher" })).toBeFocused();
  await expect(page.getByRole("tabpanel")).toContainText("Uyo");
  await expect(page.getByRole("link", { name: "Watch my lessons" })).toHaveAttribute(
    "href",
    /^https:\/\/www.youtube.com\//,
  );
  await expect(photo).toHaveAccessibleDescription(/smiling/);
  await expect(tabs).toHaveCount(1);
  expect(await tabs.boundingBox()).toEqual(initial);
  await photo.click();
  await expect(page.getByRole("tab", { name: "Off duty" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.getByRole("tabpanel")).toContainText("physics");
  await expect(photo).toHaveAccessibleDescription(/leaning/);
  await expect(page.getByRole("link", { name: "Read my story" })).toHaveAttribute(
    "href",
    "/about",
  );
  expect(await tabs.boundingBox()).toEqual(initial);
  await photo.click();
  await expect(engineer).toHaveAttribute("aria-selected", "true");
  await expect
    .poll(() =>
      page
        .locator("main img")
        .evaluateAll((images) =>
          images.every((image) => (image as HTMLImageElement).naturalWidth > 0),
        ),
    )
    .toBe(true);
  expect(errors).toEqual([]);
});

test("appearance, reduced motion and narrow screens", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const root = page.locator("html");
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
  await expect(page.locator("#portrait-description")).toHaveCSS("transition-duration", "0s");
  for (const width of [320, 375, 680, 681, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await root.evaluate((node) => node.scrollWidth)).toBeLessThanOrEqual(width);
  }
});
