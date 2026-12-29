import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { dataset, projectId } from "../src/sanity/project";

test.skip(!projectId || !dataset, "The public reader requires Sanity settings.");

test.beforeEach(async ({ page }) => {
  await page.route("https://www.youtube-nocookie.com/**", (route) =>
    route.fulfill({ contentType: "text/html", body: "" }),
  );
  await page.route("https://cdn.sanity.io/**", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="1200" height="800" fill="#c1c1ed"/></svg>',
    }),
  );
});

test("section links distinguish repeated headings and stay inside the article", async ({
  page,
  isMobile,
}) => {
  await page.goto("/writing/tuning-fork");
  const nav = page.getByRole("navigation", { name: "On this page" });
  await expect(nav).toBeVisible();
  if (isMobile) await nav.getByRole("button").click();
  const links = nav.getByRole("link");
  await expect(links).toHaveCount(5);
  await expect(links.nth(1)).toHaveAttribute("href", "#section-cycle");
  await expect(links.last()).toHaveAttribute("href", "#section-further");
  await links.nth(2).click();
  await expect(page).toHaveURL(/#section-calculation$/);
  await expect(page.locator("#section-calculation")).toBeFocused();
  await expect(page.locator("#section-calculation")).toBeInViewport();
  await expect(links.nth(2)).toHaveAttribute("aria-current", "location");
  await page.setViewportSize({ width: 320, height: 740 });
  expect(await page.locator("html").evaluate((node) => node.scrollWidth)).toBe(320);
  const math = page.getByRole("region", { name: "Equation" });
  await expect(math).toHaveCount(1);
  await expect(math).toHaveAttribute("tabindex", "0");
  const hint = page.getByText("Scroll sideways to read the full equation.");
  await expect(hint).toBeVisible();
  await math.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => math.evaluate((node) => node.scrollLeft)).toBeGreaterThan(0);
  await page.setViewportSize({ width: 1200, height: 800 });
  await expect(hint).toHaveCount(0);
});

test("the image viewer supports keyboard dismissal and restores focus", async ({ page }) => {
  await page.goto("/writing/tuning-fork");
  const trigger = page.getByRole("button", { name: /Enlarge image/ });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const modal = page.getByRole("dialog", { name: "A tuning fork" });
  await expect(modal).toBeVisible();
  await expect(modal).toContainText("The fork rests on the table.");
  const image = modal.getByRole("img");
  await expect(image).toBeVisible();
  const fitted = await image.evaluate((el) => el.clientWidth);
  await modal.getByRole("button", { name: "Zoom in" }).click();
  await expect.poll(() => image.evaluate((el) => el.clientWidth)).toBeGreaterThan(fitted);
  await expect(modal.getByRole("region", { name: "Zoomed image" })).toBeFocused();
  await modal.getByRole("button", { name: "Fit image" }).click();
  await expect.poll(() => image.evaluate((el) => el.clientWidth)).toBe(fitted);
  await page.keyboard.press("Escape");
  await expect(modal).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await modal.getByRole("button", { name: "Close image" }).click();
  await expect(trigger).toBeFocused();
});

test("sharing uses the canonical link without any query or reading position", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", {
      value: async (data: ShareData) => {
        document.body.dataset.shared = data.url;
      },
    });
  });
  await page.goto("/writing/echo?via=reader#top");
  const url = await page.locator('link[rel="canonical"]').getAttribute("href");
  await page.getByRole("button", { name: "Copy link" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(url);
  await page.getByRole("link", { name: "Share", exact: true }).click();
  await expect(page.locator("body")).toHaveAttribute("data-shared", url!);
});

test("copying a link keeps the neighbouring controls still", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-write"]);
  await page.goto("/writing/echo");
  const before = await page.getByRole("button", { name: "Copy link" }).boundingBox();
  await page.getByRole("button", { name: "Copy link" }).click();
  const copied = page.getByRole("button", { name: "Copied", exact: true });
  await expect(copied).toBeVisible();
  expect(await copied.boundingBox()).toEqual(before);
});

test("a failed image shows its description and can be loaded again", async ({ page }) => {
  let online = false;
  await page.route("https://cdn.sanity.io/**", (route) =>
    online ? route.fallback() : route.fulfill({ status: 404 }),
  );
  await page.goto("/writing/tuning-fork");
  await page.locator("figure").last().scrollIntoViewIfNeeded();
  await expect(page.getByText("This image didn’t load.")).toBeVisible();
  await expect(page.getByText("A tuning fork", { exact: true })).toBeVisible();
  const enlarge = page.getByRole("button", { name: /Enlarge image/ });
  await expect(enlarge).toHaveCount(0);
  const retry = page.getByRole("button", { name: "Try again" });
  await retry.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("The image still didn’t load.")).toBeVisible();
  await expect(retry).toBeFocused();
  online = true;
  await page.keyboard.press("Enter");
  await expect(enlarge).toBeFocused();
  await expect(retry).toHaveCount(0);
});

test("a long contents list keeps the current section in view", async ({ page, isMobile }) => {
  test.skip(isMobile, "The contents list folds into the article on phones.");
  await page.setViewportSize({ width: 1440, height: 260 });
  await page.goto("/writing/tuning-fork");
  const nav = page.getByRole("navigation", { name: "On this page" });
  await page.locator("#section-further").evaluate((node) => node.scrollIntoView());
  const current = nav.locator('[aria-current="location"]');
  await expect(current).toHaveAttribute("href", "#section-further");
  await expect(current).toBeInViewport({ ratio: 1 });
});

test("clipboard refusal leaves the URL and source available for manual copying", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined }),
  );
  await page.goto("/writing/tuning-fork");
  await page.getByRole("button", { name: "Copy link" }).click();
  const link = page.getByRole("textbox", { name: "Article link" });
  await expect(link).toBeFocused();
  await expect(link).toHaveValue(/\/writing\/tuning-fork$/);
  await page.getByRole("button", { name: "Copy code" }).click();
  expect(await page.evaluate(() => getSelection()?.toString())).toBe(
    await page.locator("pre").textContent(),
  );
});

test("short essays skip contents and suggest published reading from the same topic first", async ({
  page,
}) => {
  await page.goto("/writing/echo");
  await expect(page.getByRole("navigation", { name: "On this page" })).toHaveCount(0);
  await expect(page.locator("article footer h3 a")).toHaveText([
    "What a tuning fork leaves behind",
    "The label on the button",
  ]);
  await page.locator("article header").getByRole("link", { name: "Physics" }).click();
  await expect(page).toHaveURL("/writing?category=physics");
});

test("the technical reader and image viewer pass automated accessibility checks", async ({
  page,
}) => {
  await page.goto("/writing/tuning-fork");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const check = async () => {
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect
      .soft(
        violations.map(({ id, nodes }) => ({
          id,
          targets: nodes.map((n) => [n.target, n.failureSummary]),
        })),
      )
      .toEqual([]);
  };
  await check();
  await page.getByRole("button", { name: /Enlarge image/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await check();
});

test.describe("without scripting", () => {
  test.use({ javaScriptEnabled: false });

  test("the outline, source and email link are usable before hydration", async ({ page }) => {
    await page.goto("/writing/tuning-fork");
    const outline = page.getByRole("navigation", { name: "On this page" });
    await expect(outline.getByRole("link")).toHaveCount(5);
    await expect(page.getByRole("button", { name: "Copy code" })).toHaveCount(0);
    await expect(page.locator("pre")).toContainText("const frequency");
    const email = await page
      .getByRole("link", { name: "Share", exact: true })
      .getAttribute("href");
    expect(email).toMatch(/^mailto:/);
    expect(new URL(email!).searchParams.get("body")).toBe(
      await page.locator('link[rel="canonical"]').getAttribute("href"),
    );
    await outline.getByRole("link").first().click();
    await expect(page.locator("#section-pitch")).toBeInViewport();
  });
});
