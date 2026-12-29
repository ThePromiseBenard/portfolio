import { expect, test } from "@playwright/test";
import { encodeSignatureHeader, SIGNATURE_HEADER_NAME } from "@sanity/webhook";
import { rmSync, writeFileSync } from "node:fs";
import { dataset, projectId } from "../src/sanity/project";

const endpoint = "/api/sanity/revalidate";
const fixture = "test-results/publication.json";

test("only fresh, signed publication events refresh every public surface", async ({
  request,
}) => {
  const unsigned = await request.post(endpoint);
  if (!projectId || !dataset) {
    expect(unsigned.status()).toBe(503);
    return;
  }
  expect(unsigned.status()).toBe(401);

  const key = process.env.PW_SANITY_SIGNING_KEY!;
  const event = { projectId, dataset, _id: "publication", _type: "article" };
  async function send(payload = event, timestamp = Date.now(), secret = key) {
    const data = JSON.stringify(payload);
    const signature = await encodeSignatureHeader(data, timestamp, secret);
    const result = await request.post(endpoint, {
      data,
      headers: { [SIGNATURE_HEADER_NAME]: signature },
    });
    return result.status();
  }
  async function pages(published = true) {
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    expect((await sitemap.text()).includes("/writing/publication</loc>")).toBe(published);
    const card = await request.get("/share/writing/publication");
    expect(card.status()).toBe(published ? 200 : 404);
    if (published) expect(card.headers()["content-type"]).toContain("image/png");
    return Promise.all(
      ["/", "/writing", "/writing/publication", "/rss.xml"].map(async (url) => {
        const response = await request.get(url);
        const missing = !published && url === "/writing/publication";
        expect(response.status()).toBe(missing ? 404 : 200);
        const html = await response.text();
        expect(html).not.toContain("Private search title");
        expect(html).not.toContain("Private description");
        if (missing) {
          expect(response.headers()["cache-control"]).toContain("no-store");
          expect(html).toContain('name="robots" content="noindex"');
        }
        return html;
      }),
    );
  }

  try {
    writeFileSync(fixture, JSON.stringify({ draftTitle: "First edition" }));
    for (const html of await pages(false)) expect(html).not.toContain("First edition");
    writeFileSync(fixture, JSON.stringify({ title: "First edition" }));
    expect(await send()).toBe(200);
    for (const html of await pages()) expect(html).toContain("First edition");

    // Force a fresh read while a draft and the previous publication share one slug.
    writeFileSync(
      fixture,
      JSON.stringify({ title: "First edition", draftTitle: "Revised edition" }),
    );
    expect(await send()).toBe(200);
    for (const html of await pages()) {
      expect(html).toContain("First edition");
      expect(html).not.toContain("Revised edition");
    }

    writeFileSync(fixture, JSON.stringify({ title: "Revised edition" }));
    expect(await send(event, Date.now(), key + "-other")).toBe(401);
    expect(await send(event, Date.now() - 600_000)).toBe(401);
    expect(await send({ ...event, dataset: "elsewhere" })).toBe(400);
    expect(await send({ ...event, _id: "drafts.publication" })).toBe(204);
    expect(await send({ ...event, _id: "versions.release.publication" })).toBe(204);
    expect(await send({ ...event, _type: "unrelated" })).toBe(204);
    for (const html of await pages()) expect(html).toContain("First edition");

    expect(await send()).toBe(200);
    for (const html of await pages()) {
      expect(html).toContain("Revised edition");
      expect(html).not.toContain("First edition");
    }

    // A DNS outage on the direct API must not hide essays or expose draft changes.
    writeFileSync(
      fixture,
      JSON.stringify({
        offline: true,
        title: "Published via fallback",
        draftTitle: "Private revision",
      }),
    );
    expect(await send()).toBe(200);
    for (const html of await pages()) {
      expect(html).toContain("Published via fallback");
      expect(html).not.toContain("Private revision");
    }

    // Sanity keeps the draft after unpublishing.
    writeFileSync(fixture, JSON.stringify({ draftTitle: "Revised edition" }));
    expect((await request.get("/writing/publication")).status()).toBe(404);
    expect(await send()).toBe(200);
    for (const html of await pages(false)) {
      expect(html).not.toContain("Revised edition");
      expect(html).not.toContain("Published via fallback");
    }
  } finally {
    rmSync(fixture, { force: true });
  }
});

test("About follows published stories, and keeps its own until there are some", async ({
  page,
  request,
}) => {
  test.skip(!projectId || !dataset, "Publishing needs the public Sanity settings");
  const story = (id: string, year: number, fields = {}) => ({
    _id: id,
    _type: "story",
    _createdAt: "2026-01-01T00:00:00Z",
    year,
    thread: "building",
    title: `Story ${id}`,
    text: "A few words about it.",
    ...fields,
  });
  const image = (width: number, height: number, alt: string) => ({
    _type: "articleImage",
    alt,
    asset: { _type: "reference", _ref: `image-${"b".repeat(40)}-${width}x${height}-png` },
  });
  async function publish(stories: object[], _id = "one") {
    writeFileSync(fixture, JSON.stringify({ stories }));
    const data = JSON.stringify({ projectId, dataset, _id, _type: "story" });
    const signature = await encodeSignatureHeader(
      data,
      Date.now(),
      process.env.PW_SANITY_SIGNING_KEY!,
    );
    return (
      await request.post(endpoint, { data, headers: { [SIGNATURE_HEADER_NAME]: signature } })
    ).status();
  }
  await page.route("https://cdn.sanity.io/**", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600"><rect width="900" height="600" fill="tomato"/></svg>',
    }),
  );
  const rows = page.getByRole("region", { name: "Career story" }).getByRole("article");

  try {
    expect(
      await publish([
        story("later", 2022, {
          month: 9,
          thread: "teaching",
          image: image(900, 600, "A room"),
        }),
        story("earlier", 2022, { month: 2, caseStudy: "platform" }),
        story("first", 2012, { thread: "physics" }),
        story("tall", 2024, {
          image: { ...image(600, 1300, "A phone"), caption: "The app." },
        }),
        story("drafts.secret", 2025, { title: "Not yet" }),
        story("unfinished", 2026, { text: undefined }),
      ]),
    ).toBe(200);
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/about");
      await expect(rows.getByRole("heading")).toHaveText([
        "Story first",
        "Story earlier",
        "Story later",
        "Story tall",
      ]);
      // Stories that share a year still have their own addresses.
      await expect(page.locator("#year-2022")).toContainText("Story earlier");
      await expect(page.locator("#year-2022-2")).toContainText("Story later");
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      ).toBe(true);

      // The space is there before the image, and tall ones stay beside their story.
      for (const name of ["A room", "A phone"]) {
        const open = page.getByRole("button", { name: `Enlarge image · ${name}` });
        await open.scrollIntoViewIfNeeded();
        const box = (await open.boundingBox())!;
        const text = (await rows.filter({ has: open }).getByRole("heading").boundingBox())!;
        expect(box.height).toBeLessThan(420);
        if (width === 390) expect(box.y).toBeGreaterThan(text.y);
        else expect(box.x > text.x).toBe(name === "A room");
      }
      await page.getByRole("button", { name: "Enlarge image · A phone" }).press("Enter");
      await expect(page.getByRole("dialog")).toContainText("The app.");
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toBeHidden();
    }

    // Drafts never refresh the page. Unpublishing everything brings the backup back.
    expect(await publish([story("only", 2020)], "drafts.one")).toBe(204);
    await page.goto("/about");
    await expect(rows).toHaveCount(4);
    expect(await publish([])).toBe(200);
    await page.goto("/about");
    await expect(rows).toHaveCount(9);
  } finally {
    rmSync(fixture, { force: true });
  }
});
