import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { profile } from "../src/content/profile";
import type { ArticleImage } from "../src/sanity/sanity.types";
import { sharingDetails } from "../src/sanity/sharing";

const cover: ArticleImage = {
  _type: "articleImage",
  alt: "The cover",
  asset: { _type: "reference", _ref: "image-abcdefghij-1500x900-jpg" },
};
const article = {
  title: "A reader title",
  summary: "The original summary",
  category: "teaching",
  slug: { _type: "slug", current: "a-reader-title" },
  cover,
} as const;

test("sharing mirrors the published title, description, image and URL fallbacks", () => {
  const defaults = sharingDetails(article);
  assert.equal(defaults.title, article.title);
  assert.equal(defaults.description, article.summary);
  assert.equal(defaults.searchTitle, `${article.title} · ${profile.name}`);
  assert.equal(defaults.source, "Cover image");
  assert.equal(defaults.path, "/writing/a-reader-title");
  assert.equal(defaults.label, "Teaching");
  const seo = {
    title: "A different headline",
    description: "A different description",
    image: { ...cover, alt: "Social" },
  };
  const details = sharingDetails({ ...article, seo });
  assert.equal(details.title, seo.title);
  assert.equal(details.description, seo.description);
  assert.equal(details.image, seo.image);
  assert.equal(details.source, "Sharing image");
  assert.equal(sharingDetails({ ...article, seo: { title: " " } }).title, article.title);
  assert.equal(
    sharingDetails({ slug: { _type: "slug", current: "../draft" } }).path,
    undefined,
  );
  assert.equal(sharingDetails({}).source, "Generated card");
});

test("the draft preview renders the branded card locally even before a slug exists", async () => {
  const hooks = registerHooks({
    load(url, context, next) {
      if (url.endsWith(".module.css") || url.endsWith(".png"))
        return {
          format: "commonjs",
          source: 'module.exports = {src: "/local-asset.png"}',
          shortCircuit: true,
        };
      return next(url, context);
    },
  });
  try {
    const SharingPane = (await import("../src/sanity/sharing-pane")).default;
    const html = renderToStaticMarkup(
      <SharingPane
        host="example.test"
        article={{ title: "A private draft", category: "physics" }}
      />,
    );
    assert.match(html, /A private draft · Promise Benard Augustine/);
    assert.match(html, /Set a valid slug/);
    assert.match(html, /Add a summary/);
    assert.match(html, /Generated card/);
    assert.match(html, /ThePromisebenard/);
    assert.match(html, /Physics/);
    assert.doesNotMatch(html, /href=|\/share\/|\/api\/|undefined|https?:\/\//);
  } finally {
    hooks.deregister();
  }
});
