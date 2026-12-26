import { expect, test } from "@playwright/test";
import { projects } from "../src/content/projects";

test("main navigation, keyboard dismissal and contact work across the public site", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Menu", exact: true });
  const main = page.getByRole("navigation", { name: "Main" });
  if (isMobile) {
    await menu.click();
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
    await menu.click();
  }
  await expect(main.getByRole("link")).toHaveText([
    "About",
    "Work",
    "Writing",
    "CV",
    "Contact",
  ]);
  await main.getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL("/about");
  if (isMobile) await menu.click();
  await expect(main.getByRole("link", { name: "About" })).toHaveAttribute(
    "aria-current",
    "location",
  );
  await main.getByRole("link", { name: "Contact" }).click();
  await expect(page.locator("#contact")).toBeInViewport();
  await expect(page.locator("#contact")).toBeFocused();
  await expect(page.locator("#contact a")).toHaveAttribute("href", /^mailto:/);
  await expect(page.getByRole("contentinfo").getByRole("link")).toHaveText([
    "Promise Benard",
    "GitHub",
    "LinkedIn",
    "YouTube",
    "RSS",
  ]);
});

test("the selected work leads to four case studies and the CV", async ({ page }) => {
  await page.goto("/");
  const selection = page.getByRole("region", { name: "Selected work" });
  await expect(selection.getByRole("listitem")).toHaveCount(3);
  await selection.getByRole("link", { name: "All projects" }).click();
  await expect(page).toHaveURL("/work");
  await expect(page.getByRole("article")).toHaveCount(4);
  for (const { slug, name } of projects) {
    const entry = page.getByRole("article").filter({ hasText: name });
    const title = await entry.getByRole("heading").innerText();
    await entry.getByRole("link", { name: /Read case study/ }).click();
    await expect(page).toHaveURL("/work/" + slug);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    await expect(page.getByRole("article").getByRole("heading", { level: 2 })).toHaveCount(3);
    await expect(page.getByRole("link", { name: "See my CV" })).toHaveAttribute("href", "/cv");
    await page.getByRole("link", { name: "All work" }).click();
    await expect(page).toHaveURL("/work");
  }
  for (const route of ["/work/missing", "/work/unknown"]) {
    const missing = await page.goto(route);
    expect(missing?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Project not found." })).toBeVisible();
    await expect(
      page.locator('meta[name="robots"][content*="noindex"]').first(),
    ).toBeAttached();
  }
});

test("years preview milestones and jump to keyboard-focusable stories", async ({ page }) => {
  await page.goto("/about");
  const scale = page.getByRole("navigation", { name: "Jump to a year" });
  await expect(scale.getByRole("link")).toHaveCount(9);
  const year = scale.getByRole("link", { name: /^2024/ });
  await year.focus();
  await expect(page.locator("main p em")).toHaveText("Working across borders.");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/about#year-2024");
  const story = page.locator("#year-2024");
  await expect(story).toBeFocused();
  await expect(story).toBeInViewport();
  await expect(year).toHaveAttribute("aria-current", "location");
  await story.getByRole("link").click();
  await expect(page).toHaveURL("/work/zynta");
  await page.getByRole("link", { name: "See my CV" }).click();
  await expect(page).toHaveURL("/cv");
  await expect(page.getByRole("article").getByRole("heading", { level: 3 })).toHaveCount(7);
  await expect(page.getByRole("link", { name: "Zynta" })).toHaveAttribute(
    "href",
    "/work/zynta",
  );
});

test("the printable CV fits one sheet and omits site controls", async ({ page, isMobile }) => {
  await page.goto("/cv");
  await page.evaluate(() => {
    window.print = () => window.dispatchEvent(new Event("beforeprint"));
  });
  const requested = page.evaluate(
    () =>
      new Promise<boolean>((resolve) => {
        window.addEventListener("beforeprint", () => resolve(true), { once: true });
      }),
  );
  const print = page.getByRole("button", { name: "Print or save PDF" });
  await print.click();
  expect(await requested).toBe(true);
  await page.emulateMedia({ media: "print" });
  await expect(print).toBeHidden();
  await expect(page.getByRole("banner")).toBeHidden();
  await expect(page.getByRole("contentinfo")).toBeHidden();
  await expect(page.locator("#contact")).toBeHidden();
  await expect(page.getByRole("article").locator('a[href^="mailto:"]')).toBeVisible();
  // Check the PDF geometry once, on desktop. Both viewports check the print CSS.
  if (isMobile) return;
  await page.evaluate(() => document.fonts.ready);
  for (const format of ["Letter", "A4"]) {
    const pdf = await page.pdf({ format });
    expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
  }
});

test("portfolio pages fit narrow screens without horizontal scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  for (const route of ["/about", "/work", "/work/livwell", "/writing", "/cv"]) {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.locator("html").evaluate((el) => el.scrollWidth), route).toBe(320);
  }
});
