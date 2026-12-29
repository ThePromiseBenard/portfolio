import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

// The Studio view normally runs under Next, which loads CSS Modules for it.
async function loadPreview() {
  const hooks = registerHooks({
    load(url, context, next) {
      if (url.endsWith(".module.css"))
        return { format: "commonjs", source: "module.exports = {}", shortCircuit: true };
      return next(url, context);
    },
  });
  try {
    return (await import("../src/sanity/preview-pane")).default;
  } finally {
    hooks.deregister();
  }
}

test("preview accepts an incomplete article before it has a title, slug or date", async () => {
  const Preview = await loadPreview();
  const html = renderToStaticMarkup(<Preview article={{}} version="Draft" related={[]} />);
  assert.match(html, /Draft preview/);
  assert.match(html, /Untitled article/);
  assert.match(html, /Start writing/);
  assert.doesNotMatch(html, /<time|undefined|Invalid Date/);
});

test("the preview uses the reader and sends links outside the editor", async () => {
  const Preview = await loadPreview();
  const html = renderToStaticMarkup(
    <Preview
      version="Draft"
      article={{
        title: "Revisiting frequencies",
        summary: "Only the archive shows this.",
        relatedProjects: ["zynta"],
        category: "physics",
        publishedAt: "2026-02-01T23:30:00Z",
        body: [
          ...["one", "two", "three"].map((_key) => ({
            _key,
            _type: "block" as const,
            style: "h2" as const,
            children: [{ _type: "span" as const, _key: "text", text: "The same heading" }],
          })),
          { _key: "note", _type: "callout", kind: "tip", text: "Listen for a second tone." },
          { _key: "eq", _type: "equation", latex: "2f" },
          {
            _key: "code",
            _type: "code",
            code: "if (x < y) return x;",
            language: "javascript",
          },
        ],
      }}
      related={[
        {
          _id: "one",
          slug: "trace",
          title: "Reading a trace",
          category: "engineering",
          publishedAt: "2026-01-01T23:30:00Z",
          summary: "A request in a queue.",
        },
      ]}
    />,
  );
  assert.match(html, /Revisiting frequencies/);
  assert.match(html, />ThePromisebenard<\/a>/);
  assert.match(html, /2 February 2026/);
  assert.match(html, /1 min read/);
  assert.match(html, /A request in a queue/);
  assert.doesNotMatch(html, /Only the archive shows this/);
  assert.match(html, /katex-display/);
  assert.match(html, /On this page/);
  for (const key of ["one", "two", "three"])
    assert.match(html, new RegExp('id="section-' + key + '"'));
  assert.doesNotMatch(html, /Copy link|mailto:\?subject=|Share this essay/);
  assert.match(html, /x &lt; y/);
  assert.match(html, /target="_blank"[^>]*href="\/writing\/trace"/);
  assert.doesNotMatch(html, /\/work\/zynta/);
  assert.doesNotMatch(html, /\/api\/|\/preview\?/);
});
