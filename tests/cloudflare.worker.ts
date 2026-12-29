import { expect, test } from "@playwright/test";
import { verifySite } from "../scripts/site-check";

// This suite reads the published dataset. Only the Node suite uses test fixtures.
test("the Worker serves the site, latest essay and social images", async ({
  baseURL,
  page,
  request,
}) => {
  const origin = process.env.SITE_URL?.trim() || baseURL!;
  const { article } = await verifySite(page, baseURL!, undefined, new URL(origin).origin);
  const cards = ["/share/home", "/share/work/zynta", "/share/writing"];
  if (article) cards.push("/share" + article);

  for (const path of cards) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(response.headers()["content-type"]).toContain("image/png");
    const png = await response.body();
    expect(png.toString("hex", 0, 8)).toBe("89504e470d0a1a0a");
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  }
});

test("the Worker serves the portrait and preserves missing-page status codes", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const portrait = page.getByRole("img", { name: /Promise smiling/ });
  await expect
    .poll(() => portrait.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
  for (const path of ["/writing/invalid_slug", "/work/missing", "/share/work/missing"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});
