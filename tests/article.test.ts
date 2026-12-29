import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { createClient } from "@sanity/client";
import { codeSchema } from "@sanity/code-input";
import { validateDocument } from "@sanity/validation";
import { createSchema } from "sanity";
import { schemaTypes } from "../src/sanity/schema";
import { youtubeVideoId } from "../src/lib/youtube";

const schema = createSchema({ name: "portfolio", types: [codeSchema, ...schemaTypes] });
const date = "2026-01-01T10:00:00Z";
const paragraph = {
  _key: "intro",
  _type: "block",
  style: "normal",
  markDefs: [],
  children: [{ _key: "a", _type: "span", text: "A wave has a frequency.", marks: [] }],
};
const draft = {
  _id: "drafts.example",
  _type: "article",
  _rev: "1",
  _createdAt: date,
  _updatedAt: date,
  title: "A wave",
  slug: { _type: "slug", current: "a-wave" },
  summary: "Notes on waves.",
  publishedAt: date,
  category: "physics",
  body: [paragraph],
};

const image = {
  _type: "articleImage",
  asset: {
    _type: "reference",
    _ref: "image-0123456789abcdef0123456789abcdef01234567-800x600-png",
  },
  alt: "Two overlapping waves.",
};

// Use the compiled Studio schema, with local stand-ins for Content Lake lookups.
async function check(
  fields: Record<string, unknown> = {},
  options: { duplicate?: boolean; published?: boolean; level?: "warning" } = {},
) {
  const client = createClient({
    projectId: "example",
    dataset: "development",
    apiVersion: "2026-02-01",
    useCdn: false,
  });
  mock.method(client, "withConfig", () => client);
  mock.method(client, "fetch", async (query: string, params: Record<string, string>) => {
    if (query.includes("sanity::versionOf")) return !options.duplicate;
    if (query.includes("publishedAt") && params.id === "example") {
      return options.published ? { slug: "a-wave", publishedAt: date } : null;
    }
    throw Error(`Unexpected query: ${query}`);
  });
  const result = await validateDocument({
    schema,
    client,
    document: { ...draft, ...fields },
    getDocumentExists: async () => true,
    validateReferenceTypes: false,
  });
  assert.ok(result.complete, JSON.stringify(result.markers));
  return result.markers.filter((marker) => marker.level === (options.level ?? "error"));
}

test("an article needs no optional media, references or SEO overrides", async () => {
  assert.deepEqual(await check(), []);
});

test("rich content and related work can be combined", async () => {
  const math = { _type: "equation", _key: "eq", latex: String.raw`f = \frac{1}{T}` };
  assert.deepEqual(
    await check({
      body: [
        { ...paragraph, children: [...paragraph.children, math] },
        { ...image, _key: "diagram" },
        math,
        {
          _key: "example",
          _type: "code",
          language: "typescript",
          filename: "wave.ts",
          code: "const f = 1 / T;",
          highlightedLines: [1],
        },
        { _key: "note", _type: "callout", kind: "tip", text: "Check your units." },
        {
          _key: "lesson",
          _type: "youtube",
          title: "Frequency",
          url: "https://youtu.be/abcdefghijk",
        },
      ],
      cover: image,
      tags: ["Oscillations", "Physics"],
      relatedArticles: [{ _key: "further", _type: "reference", _ref: "other" }],
      relatedProjects: ["vascon", "livwell"],
      seo: { title: "Waves", description: "Notes on waves", image },
    }),
    [],
  );
});

test("empty text, bad slugs and unrecognised topics cannot be published", async () => {
  const markers = await check({
    title: " ",
    summary: " ",
    slug: { _type: "slug", current: "Mixed Case" },
    category: "unknown",
    tags: ["Web", " web "],
    relatedProjects: ["unknown"],
    publishedAt: undefined,
    body: [{ ...paragraph, children: [{ _key: "b", _type: "span", marks: [], text: "  " }] }],
  });
  for (const key of [
    "title",
    "summary",
    "slug",
    "category",
    "tags",
    "relatedProjects",
    "publishedAt",
    "body",
  ]) {
    assert.ok(
      markers.some((m) => m.path[0] === key),
      `Expected a validation error for ${key}`,
    );
  }
  assert.ok((await check({}, { duplicate: true })).some((m) => m.path[0] === "slug"));
});

test("invalid content is reported on each affected block", async () => {
  const markers = await check({
    body: [
      { _key: "code", _type: "code", code: " ", language: "javascript" },
      { _key: "language", _type: "code", code: "const x = 1" },
      { _key: "math", _type: "equation", latex: String.raw`\frac{` },
      {
        _key: "video",
        _type: "youtube",
        title: "Video",
        url: "https://example.org/watch?v=abcdefghijk",
      },
      { _key: "picture", ...image, alt: " " },
      { _key: "callout", _type: "callout", kind: "note", text: " " },
    ],
  });
  for (const key of ["code", "language", "math", "video", "picture", "callout"]) {
    assert.ok(
      markers.some((m) =>
        m.path.some((part) => typeof part === "object" && "_key" in part && part._key === key),
      ),
      `Expected an error for ${key}: ${JSON.stringify(markers)}`,
    );
  }
});

test("inline equations and link destinations are checked within a paragraph", async () => {
  const markers = await check({
    body: [
      {
        ...paragraph,
        markDefs: [{ _type: "link", _key: "url", href: "ftp://example.org" }],
        children: [
          { ...paragraph.children[0], marks: ["url"] },
          { _type: "equation", _key: "math", latex: "\\frac{" },
        ],
      },
    ],
  });
  assert.ok(markers.some((m) => m.path.at(-1) === "href"));
  assert.ok(markers.some((m) => m.path.at(-1) === "latex"));
});

test("cover and social images require an asset and alternative text", async () => {
  const markers = await check({
    cover: { ...image, asset: undefined },
    seo: { image: { ...image, alt: undefined } },
  });
  assert.ok(markers.some((m) => m.path[0] === "cover"));
  assert.ok(markers.some((m) => m.path.join(".") === "seo.image.alt"));
});

test("article relationships cannot link back to the draft or repeat a target", async () => {
  for (const ids of [["example"], ["other", "other"]]) {
    const relatedArticles = ids.map((_ref, i) => ({
      _type: "reference",
      _key: `item${i}`,
      _ref,
    }));
    assert.ok((await check({ relatedArticles })).some((m) => m.path[0] === "relatedArticles"));
  }
});

test("edits preserve the published URL and original date, including equivalent time zones", async () => {
  assert.deepEqual(
    await check(
      { title: "A new title", publishedAt: "2026-01-01T11:00:00+01:00" },
      { published: true },
    ),
    [],
  );
  const changed = await check(
    { slug: { _type: "slug", current: "a-new-name" }, publishedAt: "2026-02-20T00:00:00Z" },
    { published: true },
  );
  assert.deepEqual(changed.map((m) => m.path[0]).sort(), ["publishedAt", "slug"]);
});

test("YouTube links are limited to single videos from supported hosts", () => {
  for (const url of [
    "https://www.youtube.com/watch?v=abcdefghijk&t=60",
    "https://youtu.be/abcdefghijk",
    "https://youtube.com/shorts/abcdefghijk",
    "https://www.youtube-nocookie.com/embed/abcdefghijk",
  ]) {
    assert.equal(youtubeVideoId(url), "abcdefghijk");
  }
  for (const url of [
    "https://youtu.be/not-valid",
    "https://youtube.com.example.org/watch?v=abcdefghijk",
    "https://youtube.com/@example",
    "https://youtube.com/playlist?list=abcdefghijk",
    "http://youtu.be/abcdefghijk",
  ]) {
    assert.equal(youtubeVideoId(url), null);
  }
});

test("long titles and future dates warn without blocking publication", async () => {
  const fields = { title: "A wave ".repeat(12), publishedAt: "2999-01-01T10:00:00Z" };
  assert.deepEqual(await check(fields), []);
  const warnings = await check(fields, { level: "warning" });
  assert.deepEqual(warnings.map(({ path }) => path[0]).sort(), ["publishedAt", "title"]);
  assert.deepEqual(await check({}, { level: "warning" }), []);
});
