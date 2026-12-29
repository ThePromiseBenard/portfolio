import assert from "node:assert/strict";
import { test } from "node:test";
import { codeSchema } from "@sanity/code-input";
import { renderToStaticMarkup } from "react-dom/server";
import { createSchema, isObjectSchemaType } from "sanity";
import { route, RouterProvider } from "sanity/router";
import { readingStats } from "../src/lib/reading";
import { WritingStats } from "../src/sanity/article-input";
import { DeskView } from "../src/sanity/desk";
import { articleTools, coverFromImage } from "../src/sanity/article-tools";
import {
  deskArticles,
  deskFilters,
  editedAt,
  nextStep,
  searchArticles,
} from "../src/sanity/desk-model";
import { schemaTypes } from "../src/sanity/schema";

const published = {
  _id: "example",
  title: "The first title",
  category: "engineering",
  _updatedAt: "2026-01-01T08:00:00Z",
  slug: "first-title",
} as const;
const draft = {
  ...published,
  _id: "drafts.example",
  title: "The revised title",
  _updatedAt: "2026-01-04T08:00:00Z",
};
const untitled = {
  _id: "drafts.new",
  title: null,
  category: null,
  slug: null,
  _updatedAt: "2026-01-02T08:00:00Z",
};

test("an article with unpublished edits appears once, regardless of query order", () => {
  const versions = [published, untitled, draft];
  const list = deskArticles(versions);
  assert.deepEqual(deskArticles(versions.toReversed()), list);
  assert.deepEqual(
    list.map((article) => article.id),
    ["example", "new"],
  );
  assert.equal(list[0]?.title, draft.title);
  assert.ok(list[0]?.isPublished && list[0].hasDraft);
  assert.match(list[0].searchText, /the first title/);
  assert.match(list[0].searchText, /engineering/);
  assert.match(list[0].searchText, /first-title/);
  assert.equal(list[1]?.title, "Untitled article");
  assert.ok(list[1]?.hasDraft && !list[1].isPublished);
  assert.equal(deskArticles([published])[0]?.hasDraft, false);
});

function desk(articles: Parameters<typeof DeskView>[0]["articles"]) {
  return renderToStaticMarkup(
    <RouterProvider
      router={route.create("/studio", [route.intents("/intent")])}
      state={{}}
      onNavigate={() => {}}
    >
      <DeskView dataset="development" articles={articles} retry={() => {}} />
    </RouterProvider>,
  );
}

test("the desk creates articles and opens each draft by its canonical ID", () => {
  const html = desk(deskArticles([draft, published, untitled]));
  assert.match(html, /href="\/studio\/intent\/create\/type=article\/?"/);
  assert.match(html, /href="\/studio\/intent\/edit\/type=article;id=example\/?"/);
  assert.doesNotMatch(html, /id=drafts\./);
  assert.match(html, /Unpublished edits/);
  assert.match(html, /Drafts, 2 articles/);
  assert.match(html, /Published, 1 article/);
});

test("the desk picks out unfinished writing and says what is still blank", () => {
  const [edits, blank] = deskArticles([
    { ...draft, hasSummary: true, hasBody: true, publishedAt: "2025-12-10T12:00:00Z" },
    published,
    untitled,
  ]);
  assert.ok(edits && blank);
  assert.equal(nextStep(edits), "Edits ready to review");
  assert.equal(nextStep(blank), "6 fields left to fill in");
  assert.equal(
    nextStep({ ...blank, missing: ["summary", "date"] }),
    "Needs a summary and date",
  );
  assert.equal(nextStep({ ...blank, missing: [] }), "Ready to review");
  assert.match(desk([edits, blank]), /Pick up where you left off/);
  assert.doesNotMatch(desk(deskArticles([published])), /Pick up where you left off/);
});

test("edit times are relative for a week, then use the date", () => {
  const now = Date.parse("2026-01-10T08:00:00Z");
  assert.equal(editedAt("2026-01-10T08:00:20Z", now), "just now");
  assert.equal(editedAt("2026-01-10T07:59:00Z", now), "1 minute ago");
  assert.equal(editedAt("2026-01-09T08:00:00Z", now), "yesterday");
  assert.equal(editedAt("2026-01-04T08:00:00Z", now), "6 days ago");
  assert.equal(editedAt("2026-01-03T08:00:00Z", now), "3 Jan 2026");
});

test("an empty desk is distinct from loading and a failed connection", () => {
  assert.match(desk([]), /No articles yet/);
  assert.match(desk(null), /Loading articles/);
  assert.match(desk("error"), /Try again/);
});

test("reading time counts prose across formatting, captions and notes, excluding source code", () => {
  assert.deepEqual(readingStats(), { words: 0, minutes: 0 });
  assert.deepEqual(
    readingStats([
      {
        _key: "p",
        _type: "block",
        children: [
          { _key: "a", _type: "span", text: "A wave" },
          { _key: "b", _type: "span", text: "form", marks: ["strong"] },
          { _key: "e", _type: "equation", latex: "1 + 1" },
        ],
      },
      { _key: "c", _type: "code", code: "const x = 3;" },
      { _key: "n", _type: "callout", kind: "note", text: "word ".repeat(218) },
      {
        _key: "i",
        _type: "articleImage",
        alt: "An example",
        caption: "Figure",
        asset: { _type: "reference", _ref: "image-example" },
      },
    ]),
    { words: 221, minutes: 2 },
  );
});

test("the editor groups nested errors by field and keeps warnings out of the checklist", () => {
  const schemaType = createSchema({ name: "test", types: [codeSchema, ...schemaTypes] }).get(
    "article",
  );
  assert.ok(schemaType && isObjectSchemaType(schemaType));
  const html = renderToStaticMarkup(
    <WritingStats
      value={{ _id: "drafts.example" }}
      onPathFocus={() => {}}
      schemaType={schemaType}
      status={{
        isValidating: false,
        validation: [
          { level: "error", path: ["cover", "alt"], message: "Missing text" },
          { level: "error", path: ["cover", "asset"], message: "Missing asset" },
          { level: "error", path: ["category"], message: "Required" },
          { level: "error", path: ["slug"], message: "Required" },
          { level: "error", path: ["slug", "current"], message: "Required" },
          { level: "error", path: ["body", { _key: "a" }], message: "Same" },
          { level: "error", path: ["body", { _key: "b" }], message: "Same" },
          { level: "warning", path: ["title"], message: "Optional change" },
        ],
      }}
    />,
  );
  assert.match(html, /4 left before publishing/);
  assert.equal(html.match(/Article URL/g)?.length, 1);
  assert.equal(html.match(/Same/g)?.length, 2);
  assert.match(html, /Cover image/);
  assert.match(html, /Missing text/);
  assert.match(html, /Missing asset/);
  assert.match(html, /Required fields/);
  assert.match(html, /Publication date/);
  assert.match(html, /Category/);
  assert.doesNotMatch(html, /Optional change/);
});

test("desk searches both versions without ever linking to the draft slug", () => {
  const rows = deskArticles([
    { ...published, tags: ["Latency"], publishedAt: "2025-12-10T12:00:00Z" },
    { ...draft, slug: "still-drafting", tags: ["Reactions"] },
    untitled,
    {
      ...published,
      _id: "other",
      slug: "another",
      title: "An introduction",
      publishedAt: "2026-01-08T08:00:00Z",
    },
  ]);
  const edits = rows.filter(deskFilters["Unpublished edits"]);
  assert.equal(edits.length, 1);
  assert.deepEqual(searchArticles(rows, "  latency  REACT ", "engineering", "edited"), edits);
  assert.deepEqual(searchArticles(rows, "reactions", "physics", "edited"), []);
  assert.equal(searchArticles(rows, "", "uncategorised", "edited")[0]?.id, "new");
  assert.deepEqual(
    searchArticles(rows, "", "", "published").map((item) => item.id),
    ["other", "example", "new"],
  );
  assert.equal(searchArticles(rows, "", "", "title")[0]?.id, "other");
  assert.equal(rows[0]?.id, "example");
  const html = desk(rows);
  assert.match(html, /href="\/writing\/first-title"/);
  assert.doesNotMatch(html, /still-drafting/);
  assert.doesNotMatch(
    desk(deskArticles([{ ...published, slug: "../", publishedAt: "2025-12-10T12:00:00Z" }])),
    /View live/,
  );
  assert.doesNotMatch(
    desk(deskArticles([{ ...published, publishedAt: "bad date" }])),
    /View live/,
  );
});

test("outline points to keyed blocks and inline equations after reordering", () => {
  const { outline, images } = articleTools({
    body: [
      {
        _type: "block",
        _key: "h",
        style: "h2",
        children: [
          { _type: "span", _key: "span", text: "Deriving " },
          { _type: "equation", _key: "eq", latex: "f = 1/T" },
        ],
      },
      {
        _type: "code",
        _key: "snippet",
        filename: "wave.ts",
        language: "typescript",
        code: "start()\nend()",
      },
      { _type: "equation", _key: "block", latex: "x=1" },
      { _type: "callout", _key: "callout", kind: "tip", text: "Look again." },
      {
        _type: "youtube",
        _key: "video",
        title: "Example",
        url: "https://youtu.be/abcdefghijk",
      },
    ],
  });
  assert.deepEqual(
    outline.map((item) => item.label),
    ["H2", "Inline equation", "typescript", "Equation", "Callout", "Video"],
  );
  assert.equal(outline[0]?.text, "Deriving f = 1/T");
  assert.deepEqual(outline[1]?.path, [
    "body",
    { _key: "h" },
    "children",
    { _key: "eq" },
    "latex",
  ]);
  assert.equal(outline[2]?.text, "wave.ts · 2 lines");
  assert.deepEqual(outline[3]?.path, ["body", { _key: "block" }, "latex"]);
  assert.deepEqual(images, []);
  assert.deepEqual(articleTools(), { outline: [], images: [] });
});

test("cover reuse keeps the crop and alt text without copying a body key or upload metadata", () => {
  const image = {
    _type: "articleImage",
    asset: { _type: "reference", _ref: "image-abcd-1200x630-png" },
    alt: "Two overlapping circles",
    caption: "Wave fronts",
    crop: { _type: "sanity.imageCrop", left: 0, top: 0, right: 0.2, bottom: 0 },
    hotspot: { _type: "sanity.imageHotspot", x: 0.45, y: 0.6, width: 0.2, height: 0.2 },
  } as const;
  const block = { ...image, _key: "i", _upload: { progress: 99 } };
  const { images } = articleTools({ cover: image, body: [block], seo: { image } });
  assert.deepEqual(
    images.map((item) => item.path),
    [["cover"], ["body", { _key: "i" }], ["seo", "image"]],
  );
  assert.deepEqual(coverFromImage(block), image);
});
