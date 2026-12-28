import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { projects } from "../src/content/projects";
import { dataset, projectId } from "../src/sanity/project";

async function checkPage(page: Page, name: string) {
  await page.evaluate(() => document.fonts.ready);
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect
    .soft(
      violations.map(({ id, nodes }) => ({
        id,
        targets: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
      })),
      name,
    )
    .toEqual([]);
}

test("public pages meet automated accessibility checks", async ({ page }) => {
  const routes = [
    "/",
    "/about",
    "/work",
    ...projects.map(({ slug }) => `/work/${slug}`),
    "/cv",
    "/writing",
  ];
  if (projectId && dataset) routes.push("/writing/echo");
  for (const route of routes) {
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await checkPage(page, route);
  }
});

test("the appearance menu and light theme are accessible", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Appearance" }).click();
  await page.getByRole("button", { name: "Light" }).click();
  await checkPage(page, "Appearance");
  await page.keyboard.press("Escape");
  await checkPage(page, "Light");
  if (isMobile) {
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    await checkPage(page, "Navigation");
  }
});
