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
  async function pages() {
    return Promise.all(
      ["/", "/writing", "/writing/publication"].map(async (url) => {
        const response = await request.get(url);
        expect(response.status()).toBe(200);
        return response.text();
      }),
    );
  }

  try {
    for (const url of ["/", "/writing"]) {
      expect(await (await request.get(url)).text()).not.toContain("First edition");
    }
    writeFileSync(fixture, JSON.stringify({ title: "First edition" }));
    expect(await send()).toBe(200);
    for (const html of await pages()) expect(html).toContain("First edition");

    writeFileSync(fixture, JSON.stringify({ title: "Revised edition" }));
    expect(await send(event, Date.now(), key + "-other")).toBe(401);
    expect(await send(event, Date.now() - 600_000)).toBe(401);
    expect(await send({ ...event, dataset: "elsewhere" })).toBe(400);
    expect(await send({ ...event, _id: "drafts.publication" })).toBe(204);
    expect(await send({ ...event, _id: "versions.release.publication" })).toBe(204);
    expect(await send({ ...event, _type: "unrelated" })).toBe(204);
    for (const html of await pages()) expect(html).toContain("First edition");

    expect(await send()).toBe(200);
    for (const html of await pages()) expect(html).toContain("Revised edition");

    rmSync(fixture);
    expect((await request.get("/writing/publication")).status()).toBe(404);
    expect(await send()).toBe(200);
    for (const url of ["/", "/writing", "/writing/publication"]) {
      const response = await request.get(url);
      expect(response.status()).toBe(url === "/writing/publication" ? 404 : 200);
      expect(await response.text()).not.toContain("Revised edition");
    }
  } finally {
    rmSync(fixture, { force: true });
  }
});
