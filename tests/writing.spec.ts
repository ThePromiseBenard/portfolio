import { expect, test } from "@playwright/test";
import { dataset, projectId } from "../src/sanity/project";

const connected = Boolean(projectId && dataset);

test("writing is in the public navigation, even without Sanity settings", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "Writing" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Writing.");
  await expect(page).toHaveTitle("Writing · Promise Benard Augustine");
  await expect(page.getByText("Tales by Thepromisebenard", { exact: true })).toBeVisible();
  const signature = page.locator('main > header [aria-hidden="true"] em');
  await expect(signature).toHaveText("ThePromisebenard");
  if (!isMobile) await expect(signature).toBeVisible();
  if (!connected) {
    await expect(page.getByText("No essays published yet.")).toBeVisible();
    await expect(page.getByRole("article")).toHaveCount(0);
  }
});

test("unpublished, draft and missing URLs have a non-cacheable 404", async ({ page }) => {
  for (const slug of ["unpublished", "secret", "missing"]) {
    const response = await page.goto("/writing/" + slug);
    expect(response?.status()).toBe(404);
    expect(response?.headers()["cache-control"]).toContain("no-store");
    await expect(
      page.locator('meta[name="robots"][content*="noindex"]').first(),
    ).toBeAttached();
    await expect(page.getByRole("heading", { name: "Essay not found." })).toBeVisible();
    expect(await response?.text()).not.toContain("Draft title");
  }
  await page.getByRole("link", { name: "All writing" }).click();
  await expect(page).toHaveURL("/writing");
});

test.describe("published Sanity articles", () => {
  test.skip(
    !connected,
    "Build with the public Sanity settings to exercise the fixture dataset.",
  );

  test("recent essays, archive order and category navigation agree", async ({ page }) => {
    await page.goto("/");
    const titles = [
      "What a tuning fork leaves behind",
      "The label on the button",
      "An echo in the stairwell",
      "Reading a trace",
    ] as const;
    const firstPage = [...titles, ...[6, 5, 4, 3].map((n) => `Lesson notes, part ${n}`)];
    const recent = page.getByRole("region", { name: "Writing" });
    await expect(recent.getByRole("listitem")).toHaveCount(3);
    await expect(recent.getByRole("listitem")).toContainText(titles.slice(0, 3));
    await page.getByRole("button", { name: "Appearance" }).click();
    await page.getByRole("button", { name: "Light" }).click();
    await page.keyboard.press("Escape");
    await recent.getByRole("link", { name: "All essays" }).click();
    const headings = page
      .getByRole("region", { name: "Essays" })
      .getByRole("heading", { level: 2 });
    await expect(headings).toHaveText(firstPage);
    await page.getByRole("link", { name: "Physics", exact: true }).click();
    await expect(page).toHaveURL("/writing?category=physics");
    await expect(headings).toHaveText([titles[0], titles[2]]);
    await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
    await page.goBack();
    await expect(headings).toHaveText(firstPage);
    await page.getByRole("link", { name: "Reading a trace" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Reading a trace");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /A slow request/,
    );
    await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
  });

  test("the archive splits into pages that keep the category and can be shared", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/writing");
    const pages = page.getByRole("navigation", { name: "Pages of essays" });
    const headings = page
      .getByRole("region", { name: "Essays" })
      .getByRole("heading", { level: 2 });
    await expect(headings).toHaveCount(8);
    await expect(pages.getByRole("link", { name: "Newer" })).toHaveCount(0);
    await pages.getByRole("link", { name: "Older" }).click();
    await expect(page).toHaveURL("/writing?page=2#essays");
    await expect(headings).toHaveText(["Lesson notes, part 2", "Lesson notes, part 1"]);
    await expect(headings.first()).toBeInViewport();
    await expect(page.getByRole("region", { name: "Essays" })).toBeFocused();
    await expect(pages.getByRole("link", { name: "Older" })).toHaveCount(0);
    if (isMobile) await expect(pages).toContainText("Page 2 of 2");
    else
      await expect(pages.getByRole("link", { name: "Page 2" })).toHaveAttribute(
        "aria-current",
        "page",
      );
    await page.goBack();
    await expect(headings).toHaveCount(8);

    // Old links still open the nearest page, and changing topic starts again at the first.
    await page.goto("/writing?page=99");
    await expect(headings).toHaveCount(2);
    await page.getByRole("link", { name: "Teaching", exact: true }).click();
    await expect(page).toHaveURL("/writing?category=teaching");
    await expect(headings).toHaveCount(6);
    await expect(pages).toHaveCount(0);
  });

  test("reader renders the published body, share overrides and valid references", async ({
    page,
    context,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.route("https://www.youtube-nocookie.com/**", (route) =>
      route.fulfill({ contentType: "text/html", body: "" }),
    );
    await page.route("https://cdn.sanity.io/**", (route) =>
      route.fulfill({
        contentType: "image/svg+xml",
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"/>',
      }),
    );
    const response = await page.goto("/writing/tuning-fork");
    expect(response?.status()).toBe(200);
    expect(await response?.text()).not.toContain("The label on the button");
    await expect(page).toHaveTitle("Measuring frequency · Promise Benard Augustine");
    await expect(
      page.getByRole("article").getByRole("link", { name: "ThePromisebenard", exact: true }),
    ).toHaveAttribute("href", "/");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /cdn.sanity.io.*w=1200.*h=630/,
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "Measure the period of a wave.",
    );
    await expect(page.locator("article header time")).toHaveText("2 February 2026");
    await expect(page.getByText("1 min read")).toBeVisible();
    await expect(page.locator(".katex-display").first()).toBeVisible();
    await expect(page.getByRole("complementary")).toContainText("Try a hollow table next.");
    await expect(page.getByAltText("A tuning fork")).toBeVisible();
    await expect(page.getByText("The fork rests on the table.")).toBeVisible();
    await expect(page.locator("iframe[title='Fork demonstration']")).toHaveAttribute(
      "src",
      "https://www.youtube-nocookie.com/embed/abcdefghijk",
    );
    await expect(page.locator("pre [data-highlighted]")).toHaveText(
      "const frequency = 1 / period;",
    );
    await page.getByRole("button", { name: "Copy code" }).click();
    await expect(page.getByRole("button", { name: "Copied", exact: true })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      await page.locator("pre").textContent(),
    );
    await expect(page.locator("article footer h3 a")).toHaveText(["Reading a trace"]);
    await expect(page.locator('article footer a[href^="/work/"]')).toHaveCount(0);
    await page.setViewportSize({ width: 320, height: 720 });
    expect(await page.locator("html").evaluate((node) => node.scrollWidth)).toBe(320);
    const date = await page.locator("article header time").boundingBox();
    const duration = await page.getByText("1 min read").boundingBox();
    expect(date?.y).toBe(duration?.y);
    expect(errors).toEqual([]);
  });
});
