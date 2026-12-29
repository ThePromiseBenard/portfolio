import { expect, test } from "@playwright/test";
import { verifySite } from "../scripts/site-check";
import { dataset, projectId } from "../src/sanity/project";

const connected = Boolean(projectId && dataset);
const origin = new URL(process.env.SITE_URL?.trim() || "http://localhost:3333").origin;
const publicPaths = [
  "/",
  "/about",
  "/work",
  "/writing",
  "/cv",
  "/work/vascon",
  "/work/livwell",
  "/work/zynta",
  "/work/platform",
];
const essays = connected
  ? [
      "tuning-fork",
      "label",
      "echo",
      "trace",
      ...[6, 5, 4, 3, 2, 1].map((part) => `lesson-${part}`),
    ].map((slug) => origin + "/writing/" + slug)
  : [];

test("the launch check verifies a published essay and rejects a missing one", async ({
  page,
  baseURL,
}) => {
  const report = await verifySite(page, baseURL!, connected ? "echo" : undefined, origin);
  expect(report.count).toBe(essays.length);
  expect(report.article).toBe(connected ? "/writing/echo" : undefined);
  await expect(verifySite(page, baseURL!, "unpublished", origin)).rejects.toThrow(
    /missing from the feed/,
  );
});

test("local visits never load the analytics script", async ({ page }) => {
  const requests: string[] = [];
  await page.route("https://static.cloudflareinsights.com/**", (route) => {
    requests.push(route.request().url());
    return route.fulfill({ contentType: "text/javascript", body: "" });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Appearance" }).click();
  await expect(page.locator("script[data-cf-beacon]")).toHaveCount(0);
  expect(requests).toEqual([]);
});

test("the sitemap and feed expose only published URLs", async ({ page, request }) => {
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain("Sitemap: " + origin + "/sitemap.xml");
  for (const route of ["/sitemap.xml", "/rss.xml"]) {
    const response = await request.get(route);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain(
      route === "/rss.xml" ? "application/rss+xml" : "application/xml",
    );
    const xml = await response.text();
    expect(xml).not.toMatch(/Draft title|\/writing\/(secret|unpublished)|\/studio|\/api\//);
    const content = await page.evaluate((text) => {
      const doc = new DOMParser().parseFromString(text, "application/xml");
      const values = (selector: string) =>
        [...doc.querySelectorAll(selector)].map((el) => el.textContent);
      return {
        errors: values("parsererror"),
        urls: values("loc"),
        links: values("item link"),
        descriptions: values("item description"),
        guids: values("item guid"),
        title: values("channel > title"),
      };
    }, xml);
    expect(content.errors).toEqual([]);
    if (route === "/sitemap.xml") {
      expect(content.urls.sort()).toEqual(
        [...publicPaths.map((path) => origin + path), ...essays].sort(),
      );
    } else {
      expect(content.title).toEqual(["Writing by Promise Benard Augustine"]);
      expect(content.links).toEqual(essays);
      expect(content.guids).toEqual(essays);
      if (connected)
        expect(content.descriptions[2]).toContain("microphone & a timer in <10 minutes");
    }
  }
});

test("each public section advertises its canonical URL, RSS feed and unique share image", async ({
  page,
  request,
}) => {
  for (const path of [
    "/",
    "/about",
    "/cv",
    "/work",
    "/work/zynta",
    "/writing?category=physics",
    ...(connected ? ["/writing/echo"] : []),
  ]) {
    const canonical = new URL(path, origin).pathname;
    const headUrl = canonical === "/" ? origin : origin + canonical;
    await page.goto(path);
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
      "href",
      /^\/favicon\.ico(?:\?|$)/,
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", headUrl);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", headUrl);
    await expect(page.locator('link[type="application/rss+xml"]')).toHaveAttribute(
      "href",
      origin + "/rss.xml",
    );
    const card = "/share" + (path === "/" ? "/home" : canonical);
    for (const selector of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
      await expect(page.locator(selector)).toHaveAttribute("content", origin + card);
    }
    if (path === "/" || path === "/work/zynta" || path === "/writing/echo") {
      const image = await request.get(card);
      expect(image.status()).toBe(200);
      expect(image.headers()["content-type"]).toContain("image/png");
      const png = await image.body();
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    }
    const type = new Map([
      ["/", "WebSite"],
      ["/about", "ProfilePage"],
      ["/work/zynta", "CreativeWork"],
      ["/writing/echo", "BlogPosting"],
    ]).get(path);
    if (type) {
      const schema = await page
        .locator('script[type="application/ld+json"]')
        .evaluate((node) => JSON.parse(node.textContent!));
      expect(schema["@type"]).toBe(type);
      expect(schema.url).toBe(origin + canonical);
      expect(schema.author ?? schema.mainEntity).toMatchObject({
        name: "Promise Benard Augustine",
        alternateName: "ThePromisebenard",
        jobTitle: "Product Engineer",
      });
    }
  }
});

test("unpublished articles and unknown projects have no share card", async ({ request }) => {
  for (const slug of [
    "home/extra",
    "work/unlisted",
    "writing/unpublished",
    "writing/secret",
    "writing/missing",
  ]) {
    const response = await request.get("/share/" + slug);
    expect(response.status()).toBe(404);
    expect(response.headers()["cache-control"]).toContain("no-store");
    expect(await response.text()).not.toContain("Draft title");
  }
});
