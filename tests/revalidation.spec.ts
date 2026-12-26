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
