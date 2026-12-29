import assert from "node:assert/strict";
import type { Page } from "@playwright/test";
import { projects } from "../src/content/projects";
import { essaysPerPage } from "../src/lib/pagination";
import { validSlug } from "../src/sanity/slug";

// Use Chromium only as a parser. Never run the site's scripts or follow URLs from the feed.
export async function verifySite(page: Page, target: string, slug?: string, origin = target) {
  if (slug !== undefined) assert(validSlug(slug), "Expected a published essay slug.");

  async function read(path: string) {
    const response = await page.request.get(target + path, {
      maxRedirects: 0,
      timeout: 15_000,
    });
    assert.equal(response.status(), 200, `${path} returned HTTP ${response.status()}`);
    assert.doesNotMatch(
      response.headers()["x-robots-tag"] ?? "",
      /\b(noindex|none)\b/i,
      `${path} blocks indexing`,
    );
    return response.text();
  }

  async function inspect(path: string) {
    const html = await read(path);
    const info = await page.evaluate((html) => {
      const template = document.createElement("template");
      template.innerHTML = html;
      const doc = template.content;
      return {
        canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute("href"),
        robots: [...doc.querySelectorAll('meta[name="robots"],meta[name="googlebot"]')]
          .map((tag) => tag.getAttribute("content"))
          .join(","),
        // Streamed sections can arrive in a hidden container outside <main>.
        links: [...doc.querySelectorAll('a[href^="/writing/"]')].map((a) =>
          a.getAttribute("href"),
        ),
        title: doc.querySelector("article h1")?.textContent?.trim(),
        failed: !!doc.querySelector("[role=alert]"),
      };
    }, html);
    const canonical = info.canonical && new URL(info.canonical).href;
    assert.equal(canonical, origin + path, `Wrong canonical URL for ${path}`);
    assert.doesNotMatch(info.robots, /\b(noindex|none)\b/i, `${path} blocks indexing`);
    assert(!info.failed, `${path} rendered an error`);
    return info;
  }

  const [robots, sitemap, rss, home, writing] = await Promise.all([
    read("/robots.txt"),
    read("/sitemap.xml"),
    read("/rss.xml"),
    inspect("/"),
    inspect("/writing"),
  ]);
  assert(
    robots.split(/\r?\n/).includes("Sitemap: " + origin + "/sitemap.xml"),
    "Incorrect sitemap in robots.txt",
  );
  assert.match(robots, /^Allow:\s*\/\s*$/im, "robots.txt does not allow the public site");
  assert.doesNotMatch(
    robots,
    /^Disallow:\s*\/(?:writing\/?|\*)?\s*$/im,
    "robots.txt blocks the site or its essays",
  );
  const { locations, items } = await page.evaluate(
    ({ sitemap, rss }) => {
      const xml = new DOMParser();
      const map = xml.parseFromString(sitemap, "application/xml");
      const feed = xml.parseFromString(rss, "application/xml");
      if (
        !map.querySelector("urlset") ||
        !feed.querySelector("rss > channel") ||
        map.querySelector("parsererror") ||
        feed.querySelector("parsererror")
      ) {
        throw new Error("Invalid sitemap or RSS document");
      }
      return {
        locations: [...map.querySelectorAll("url > loc")].map((tag) => tag.textContent.trim()),
        items: [...feed.querySelectorAll("channel > item")].map((item) => ({
          link: item.querySelector("link")?.textContent.trim() ?? "",
          title: item.querySelector("title")?.textContent.trim(),
        })),
      };
    },
    { sitemap, rss },
  );

  const prefix = origin + "/writing/";
  const paths = items.map(({ link }) => {
    assert(
      link.startsWith(prefix) && validSlug(link.slice(prefix.length)),
      "Unexpected essay URL in RSS",
    );
    return link.slice(origin.length);
  });
  assert.equal(new Set(paths).size, paths.length, "Duplicate essay URL in RSS");
  const pages = [
    "/",
    "/about",
    "/cv",
    "/work",
    "/writing",
    ...projects.map(({ slug }) => "/work/" + slug),
  ];
  assert.deepEqual(
    locations.sort(),
    [...pages, ...paths].map((path) => origin + path).sort(),
    "Sitemap disagrees with public pages or RSS",
  );
  assert.deepEqual(
    writing.links,
    paths.slice(0, essaysPerPage),
    "Writing and RSS disagree on published essays or their order",
  );
  assert.deepEqual(home.links, paths.slice(0, 3), "Recent essays on Home are out of date");

  const article = slug ? "/writing/" + slug : paths[0];
  if (article) {
    const item = items.find(({ link }) => link === origin + article);
    assert(item?.title, `${article} is missing from the feed or has no title`);
    const reader = await inspect(article);
    assert.equal(reader.title, item.title, `${article} and the RSS title disagree`);
  }
  return { count: paths.length, article };
}
