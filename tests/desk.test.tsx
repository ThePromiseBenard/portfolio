import assert from "node:assert/strict";
import { test } from "node:test";
import { codeSchema } from "@sanity/code-input";
import { renderToStaticMarkup } from "react-dom/server";
import { createSchema, isObjectSchemaType } from "sanity";
import { route, RouterProvider } from "sanity/router";
import { readingStats } from "../src/lib/reading";
import { WritingStats } from "../src/sanity/article-input";
import { DeskView } from "../src/sanity/desk";
import { deskArticles } from "../src/sanity/desk-model";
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
          { level: "warning", path: ["title"], message: "Optional change" },
        ],
      }}
    />,
  );
  assert.match(html, /Before publishing \(2\)/);
  assert.match(html, /Cover image/);
  assert.match(html, /Category/);
  assert.doesNotMatch(html, /Optional change/);
});
