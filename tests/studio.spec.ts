import { expect, test } from "@playwright/test";
import { dataset, projectId } from "../src/sanity/project";

test("the public homepage is independent of Studio", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("script[data-sanity-core]")).toHaveCount(0);
  await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
});

test("the editor and its deep links are excluded from search", async ({ request }) => {
  for (const path of ["/studio", "/studio/desk", "/studio/structure"]) {
    const response = await request.get(path);
    // A checkout without Sanity settings intentionally disables Studio.
    if (!projectId || !dataset) {
      expect(response.status()).toBe(404);
      expect(await response.text()).not.toContain("data-sanity-core");
      continue;
    }
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain('name="robots" content="noindex"');
    expect(html).toContain("data-sanity-core");
  }
});
