// Loaded only by the Playwright server. Run the real GROQ against local documents.
import { evaluate, parse } from "groq-js";
import { existsSync, readFileSync } from "node:fs";

function essay(slug, title, category, date, summary) {
  const publishedAt = date + "T23:30:00Z";
  return {
    _id: slug,
    _type: "article",
    slug: { current: slug },
    title,
    category,
    summary,
    publishedAt,
    _updatedAt: publishedAt,
    body: [
      {
        _type: "block",
        _key: "opening",
        style: "normal",
        markDefs: [],
        children: [
          {
            _type: "span",
            _key: "text",
            marks: [],
            text: "Tap the fork, then hold the handle against a table. Listen to how the sound changes.",
          },
        ],
      },
    ],
  };
}

const latest = essay(
  "tuning-fork",
  "What a tuning fork leaves behind",
  "physics",
  "2026-02-01",
  "An experiment with a tuning fork, a wooden table and a phone microphone.",
);
latest.body.push(
  { _key: "period", _type: "equation", latex: "f = \\frac{1}{T}" },
  {
    _key: "example",
    _type: "code",
    filename: "frequency.ts",
    language: "typescript",
    code: "const period = 1 / 440;\nconst frequency = 1 / period;",
    highlightedLines: [2],
  },
  { _key: "tip", _type: "callout", kind: "tip", text: "Try a hollow table next." },
  {
    _key: "video",
    _type: "youtube",
    url: "https://youtu.be/abcdefghijk",
    title: "Fork demonstration",
  },
);
latest.seo = {
  title: "Measuring frequency",
  description: "Measure the period of a wave.",
  image: {
    _type: "articleImage",
    alt: "A tuning fork",
    asset: { _ref: "image-" + "a".repeat(40) + "-1200x800-png", _type: "reference" },
  },
};
latest.body.push({
  ...latest.seo.image,
  _key: "diagram",
  caption: "The fork rests on the table.",
});
latest.relatedArticles = ["trace", "missing", "unpublished"].map((_ref) => ({
  _type: "reference",
  _ref,
}));
latest.relatedProjects = ["vascon"];
const documents = [
  essay(
    "trace",
    "Reading a trace",
    "engineering",
    "2026-01-01",
    "A slow request can spend more time in the queue than it does on the network.",
  ),
  essay(
    "label",
    "The label on the button",
    "interface-design",
    "2026-01-15",
    "A single word changed what the people in my class expected to happen.",
  ),
  essay(
    "echo",
    "An echo in the stairwell",
    "physics",
    "2026-01-01",
    "How to measure a stairwell with a microphone & a timer in <10 minutes.",
  ),
  latest,
  { ...latest, _id: "unpublished", slug: { current: "unpublished" }, publishedAt: undefined },
  { ...latest, _id: "drafts.secret", slug: { current: "secret" }, title: "Draft title" },
];

const originalFetch = globalThis.fetch;
globalThis.fetch = async function (input, init) {
  const url = new URL(input.url ?? input);
  const cdn = url.hostname.endsWith(".apicdn.sanity.io");
  if (
    !(cdn || url.hostname.endsWith(".api.sanity.io")) ||
    !url.pathname.includes("/data/query/")
  ) {
    return originalFetch(input, init);
  }
  const query = url.searchParams.get("query");
  const params = { slug: JSON.parse(url.searchParams.get("$slug") ?? "null") };
  const perspective = url.searchParams.get("perspective");
  if (perspective !== "published")
    throw new Error("The public reader must request published content");
  const versions = [...documents];
  const fixture = "test-results/publication.json";
  const { title, draftTitle, offline } = existsSync(fixture)
    ? JSON.parse(readFileSync(fixture, "utf8"))
    : {};
  if (cdn && (!offline || url.searchParams.get("cacheMode") !== "noStale"))
    throw new Error("Use the CDN only for network failures and refuse stale data");
  if (offline && !cdn) {
    const cause = Object.assign(new Error("DNS lookup failed"), { code: "ENOTFOUND" });
    throw new TypeError("fetch failed", { cause });
  }
  if (title || draftTitle) {
    const article = essay(
      "publication",
      title,
      "physics",
      "2026-03-01",
      "A local publishing test.",
    );
    if (title) versions.push(article);
    if (draftTitle)
      versions.push({
        ...article,
        _id: "drafts.publication",
        title: draftTitle,
        seo: { title: "Private search title", description: "Private description" },
      });
  }
  const dataset = versions.filter((d) => !d._id.startsWith("drafts."));
  const result = await (await evaluate(parse(query), { dataset, params })).get();
  return Response.json({ query, result, ms: 1 });
};
