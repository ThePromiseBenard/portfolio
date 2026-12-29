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
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "smooth");
  if (isMobile) await menu.click();
  await expect(main.getByRole("link", { name: "About" })).toHaveAttribute(
    "aria-current",
    "location",
  );
  await main.getByRole("link", { name: "Contact" }).click();
  await expect(page).toHaveURL("/about#contact");
  await expect(page.locator("#contact")).toBeInViewport();
  await expect(page.locator("#contact")).toBeFocused();
  await expect(page.locator("#contact a")).toHaveAttribute("href", /^mailto:/);
  await expect(page.getByRole("contentinfo").getByRole("link")).toHaveText([
    "ThePromisebenard",
    "Back to top",
    "GitHub",
    "LinkedIn",
    "YouTube",
    "RSS",
  ]);
  const top = page.getByRole("link", { name: "Back to top" });
  await expect(top).toBeInViewport();
  await top.click();
  await expect(page).toHaveURL("/about#top");
  await expect(page.getByRole("banner")).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test("opening illustrations leave room for text and respect reduced motion", async ({
  page,
  isMobile,
}) => {
  const art = page.locator('main > header > [aria-hidden="true"]');
  for (const route of ["/work", "/writing"]) {
    await page.goto(route);
    if (isMobile) {
      await expect(art).toBeHidden();
      continue;
    }
    await expect(art).toBeVisible();
    const animated = art.locator("svg, span").first();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(animated).toHaveCSS("animation-name", "none");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(animated).not.toHaveCSS("animation-name", "none");
    await expect(animated).toHaveCSS("animation-iteration-count", "1");
  }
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

test.describe("case studies without scripting", () => {
  test.use({ javaScriptEnabled: false });

  test("each diagram explains the decision and readers can follow the project order", async ({
    page,
  }) => {
    const diagrams = {
      vascon: /shared field/i,
      livwell: /10 am.*11 am/i,
      zynta: /250 ms.*target/i,
      platform: /zero.*missing/i,
    };
    const first = `/work/${projects[0].slug}`;
    await page.goto(first);
    const study = page.getByRole("article");
    for (const project of projects) {
      await expect(page).toHaveURL(`/work/${project.slug}`);
      await expect(study.getByRole("img", { name: diagrams[project.slug] })).toBeVisible();
      await expect(study.getByRole("figure").locator("figcaption")).not.toBeEmpty();
      if (project.slug === "vascon") await expect(study).toContainText("10%");
      if (project.slug === "zynta")
        await expect(study).toContainText("250 ms response target");
      const next = study.getByRole("link", { name: /Next case study/ });
      await next.focus();
      await page.keyboard.press("Enter");
    }
    await expect(page).toHaveURL(first);
  });
});

test("About tells nine stories, each with its own address", async ({ page }) => {
  await page.goto("/about");
  const stories = page.getByRole("region", { name: "Career story" }).getByRole("article");
  await expect(stories).toHaveCount(9);
  await expect(stories.filter({ hasText: "Teaching" }).getByRole("heading")).toHaveText([
    "Six beginners in Uyo.",
    "Back to teaching.",
  ]);
  await page.goto("/about#year-2024");
  const story = page.locator("#year-2024");
  await expect(story).toBeInViewport();
  await expect(story.getByRole("heading")).toHaveText("Working across borders.");
  // Tabbing carries on from the linked story.
  await page.keyboard.press("Tab");
  await expect(story.getByRole("link")).toBeFocused();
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
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Promise Benard Augustine");
  await expect(page.getByText("Product Engineer · Nigeria")).toBeVisible();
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
  for (const route of [
    "/about",
    "/work",
    ...projects.map(({ slug }) => `/work/${slug}`),
    "/writing",
    "/cv",
  ]) {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.locator("html").evaluate((el) => el.scrollWidth), route).toBe(320);
  }
});
