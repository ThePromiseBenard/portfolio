import { expect, test, type Page } from "@playwright/test";
import { dataset, projectId } from "../src/sanity/project";

// Hold the essay behind a link so the loading state stays on screen.
async function holdEssay(page: Page, slug: string) {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(`**/writing/${slug}?*`, async (route) => {
    const headers = route.request().headers();
    if (headers.rsc && !headers["next-router-prefetch"]) await held;
    await route.continue();
  });
  return release;
}

test.describe("published essays", () => {
  test.skip(!projectId || !dataset, "The public reader requires Sanity settings.");

  test("an essay opens on its title and arrives without moving it", async ({ page }) => {
    const release = await holdEssay(page, "tuning-fork");
    await page.goto("/writing");
    await page.waitForLoadState("networkidle");
    await page.getByRole("link", { name: "What a tuning fork leaves behind" }).click();
    const loading = page.getByText("Loading essay…");
    await expect(loading).toBeAttached();
    await expect(page).toHaveURL("/writing/tuning-fork");
    const title = page.getByRole("heading", { level: 1 });
    const date = page.locator("main time").first();
    await expect(title).toHaveText("What a tuning fork leaves behind");
    await page.evaluate(() => document.fonts.ready);
    const before = [await title.boundingBox(), await date.boundingBox()];
    release();
    await expect(loading).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "A steady pitch" })).toBeVisible();
    expect([await title.boundingBox(), await date.boundingBox()]).toEqual(before);
  });

  test("Back during loading returns to the list, and the next essay shows its own title", async ({
    page,
  }) => {
    const release = await holdEssay(page, "tuning-fork");
    await page.goto("/writing");
    await page.waitForLoadState("networkidle");
    await page.getByRole("link", { name: "What a tuning fork leaves behind" }).click();
    await expect(page.getByText("Loading essay…")).toBeAttached();
    await page.goBack();
    await expect(page).toHaveURL("/writing");
    await page.getByRole("link", { name: "Reading a trace" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Reading a trace");
    release();
  });

  test("topics and pages change without waiting for the server", async ({ page, context }) => {
    await page.goto("/writing");
    const list = page.getByRole("region", { name: "Essays" });
    await expect(list.getByRole("heading", { level: 2 })).toHaveCount(8);
    await page.waitForLoadState("networkidle");
    await context.setOffline(true);
    await list.getByRole("link", { name: "Older" }).click();
    await expect(page).toHaveURL("/writing?page=2#essays");
    await expect(list.getByRole("heading", { level: 2 })).toHaveCount(2);
    await expect(list).toBeFocused();
    await list.getByRole("link", { name: "Physics", exact: true }).click();
    await expect(page).toHaveURL("/writing?category=physics");
    await expect(list.getByRole("heading", { level: 2 })).toHaveCount(2);
    await page.goBack();
    await expect(page).toHaveURL("/writing?page=2#essays");
  });

  test("a direct visit has the whole essay in its HTML", async ({ request }) => {
    const html = await (await request.get("/writing/tuning-fork")).text();
    expect(html).toContain("The fork moves the air");
    expect(html).not.toContain("Loading essay…");
    expect(html).toMatch(/rel="canonical" href="[^"]*\/writing\/tuning-fork"/);
  });
});

for (const path of ["/", "/about", "/work", "/work/zynta", "/writing", "/cv"]) {
  test(`${path} stays still while its fonts load`, async ({ page }) => {
    await page.route("**/*.woff2", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 600));
      await route.continue();
    });
    await page.addInitScript(() => {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const total = Number(document.documentElement.dataset.shift ?? 0);
          const { value } = entry as PerformanceEntry & { value: number };
          document.documentElement.dataset.shift = String(total + value);
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForLoadState("networkidle");
    const shift = await page.locator("html").evaluate((node) => node.dataset.shift);
    expect(Number(shift ?? 0)).toBeLessThan(0.01);
  });
}
