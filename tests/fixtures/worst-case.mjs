// Local stress fixture. Never imported by the app.
//   pnpm build
//   node --import ./tests/fixtures/worst-case.mjs node_modules/next/dist/bin/next start --port 3198
// ?data=demo|worst|empty|one|many selects a dataset and is remembered in a cookie.
import { AsyncLocalStorage } from "node:async_hooks";
import http from "node:http";
import { evaluate, parse } from "groq-js";
import "./sanity.mjs";

const states = {
  demo: "Demo",
  worst: "Worst case",
  empty: "Empty",
  one: "One",
  many: "200 essays",
};
let count = 0;
const key = () => `k${count++}`;
const span = (text, marks = []) => ({ _type: "span", _key: key(), marks, text });
const block = (children, style = "normal", extra = {}) => ({
  _type: "block",
  _key: key(),
  style,
  markDefs: [],
  children: typeof children === "string" ? [span(children)] : children,
  ...extra,
});
const image = (letter, size, alt, caption) => ({
  _type: "articleImage",
  _key: key(),
  alt,
  caption,
  asset: { _type: "reference", _ref: `image-${letter.repeat(40)}-${size}-png` },
});
const essay = (slug, title, category, publishedAt, summary, body = [block(summary)]) => ({
  _id: slug,
  _type: "article",
  _updatedAt: publishedAt,
  slug: { current: slug },
  title,
  category,
  publishedAt,
  summary,
  body,
});

const link =
  "https://example.com/workspaces/acme/projects/q3-launch/docs/9f8e7d6c5b4a?tab=comments&filter=unresolved";
const long = essay(
  "why-the-balance-took-four-seconds",
  "Why the balance took four seconds to appear, and what we learned by measuring the queue, the database and the customer’s own phone before changing any code",
  "performance",
  "2026-12-20T23:30:00Z",
  "Everyone agreed that the database was slow. The traces said otherwise. This is a long account of three weeks spent measuring a single number on a single screen, including the two fixes that made it worse, the one that helped, and the afternoon we discovered that the test phone had been in low-power mode the whole time.",
  [
    block(
      "The four seconds nobody could reproduce on their own laptop during the first week",
      "h2",
    ),
    block(
      [
        span("The first report linked to "),
        span(link, ["link"]),
        span(" and named "),
        span("AccountBalanceReconciliationServiceFactoryProvider", ["code"]),
        span(" as the cause."),
      ],
      "normal",
      { markDefs: [{ _type: "link", _key: "link", href: link }] },
    ),
    {
      _type: "code",
      _key: key(),
      language: "typescript",
      filename:
        "apps/customer-dashboard/src/features/balances/useAccountBalanceReconciliation.integration.test.ts",
      code: 'const balance = await reconcileAccountBalance({ accountId, currency: "NGN", includePendingTransactions: true, consistency: "strong" });\nexpect(balance).toBe(1_234_567.89);',
      highlightedLines: [1],
    },
    block("Queues", "h2"),
    block("Little’s law", "h3"),
    {
      _type: "equation",
      _key: key(),
      latex:
        "W = \\frac{\\sum_{i=1}^{n} \\lambda_i W_i}{\\sum_{i=1}^{n} \\lambda_i} + \\frac{\\rho^2 + \\lambda^2 \\sigma_s^2}{2\\lambda(1-\\rho)} + \\frac{1}{\\mu_1} + \\frac{1}{\\mu_2} + \\frac{1}{\\mu_3}",
    },
    block([
      span("In the text, "),
      {
        _type: "equation",
        _key: key(),
        latex:
          "L = \\lambda W = \\lambda \\left( W_q + \\frac{1}{\\mu} \\right) = \\lambda W_q + \\rho + \\varepsilon_{retry} + \\varepsilon_{timeout}",
      },
      span(" has to share a line with words."),
    ]),
    { _type: "equation", _key: key(), latex: "\\frac{1}{" },
    image(
      "b",
      "4000x200",
      "Trace of one request across four services",
      "A panorama of one request. The gap in the middle is the queue.",
    ),
    image(
      "c",
      "900x6000",
      "Full-page screenshot of the dashboard",
      "A full-page phone screenshot.",
    ),
    {
      _type: "callout",
      _key: key(),
      kind: "warning",
      text: `Check the phone first.\nLow-power mode halves the clock speed. See ${link}`,
    },
    ...[
      "Measuring the queue",
      "Measuring the database",
      "Measuring the network in Lagos, Abuja and Port Harcourt on three different carriers",
      "The first fix",
      "The second fix",
      "The third fix",
      "Benachrichtigungseinstellungen",
      "What the dashboard hid",
      "Percentiles",
      "The cost of a retry",
      "What we kept",
      "What I would do differently next time",
    ].flatMap((title, i) => [
      block(title, i % 3 ? "h3" : "h2"),
      block(
        "We changed one thing at a time and wrote the number down. Most of the changes did nothing, which was useful to know before the release.",
      ),
    ]),
  ],
);
long.tags = [
  "TypeScript",
  "queues",
  "PostgreSQL",
  "observability",
  "OpenTelemetry",
  "percentiles",
  "mobile",
  "Nigeria",
  "customer-feedback-from-enterprise-onboarding",
  "performance",
  "tracing",
  "retries",
];
long.relatedProjects = ["vascon", "livwell", "zynta", "platform"];
long.relatedArticles = ["pi", "light"].map((_ref) => ({ _type: "reference", _ref }));
long.cover = image("d", "800x2400", "A phone propped against a notebook", "Portrait cover");
const worst = [
  long,
  essay("pi", "π", "physics", "2026-12-19T09:00:00Z", "Short."),
  essay(
    "light",
    "Kí ni ìmọ́lẹ̀? Ẹ̀kọ́ nípa ìmọ́lẹ̀ àti ojú",
    "teaching",
    "2026-12-18T09:00:00Z",
    "Ẹ̀kọ́ fún àwọn akẹ́kọ̀ọ́ ní èdè Yorùbá.",
  ),
  essay(
    "escaping",
    "When <script>alert(1)</script> &amp; **bold** are just text",
    "engineering",
    "2026-12-17T09:00:00Z",
    "Line one\nLine two & <b>three</b>",
  ),
  essay(
    "identifier",
    "Renaming AccountBalanceReconciliationServiceFactoryProvider",
    "engineering",
    "2026-12-16T09:00:00Z",
    link,
  ),
  essay(
    "retired",
    "An essay in a category that was later removed",
    "career-notes",
    "2026-12-15T09:00:00Z",
    "The category no longer exists in the code.",
  ),
  essay(
    "interface",
    "The label",
    "interface-design",
    "2027-03-01T09:00:00Z",
    "Dated in the future.",
  ),
];
const topics = ["engineering", "interface-design", "performance", "physics", "teaching"];
const many = Array.from({ length: 200 }, (_, i) =>
  essay(
    `essay-${i}`,
    `${["Reading a trace", "The label on the button", "An echo in the stairwell"][i % 3]}, part ${i + 1}`,
    topics[i % 5],
    new Date(Date.UTC(2026, 11, 20 - i * 7)).toISOString(),
    "A slow request can spend more time in the queue than it does on the network.",
  ),
);
const datasets = { worst, empty: [], one: [worst[1]], many };

const store = new AsyncLocalStorage();
const demoFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = new URL(input.url ?? input);
  const dataset = datasets[store.getStore()];
  if (
    !dataset ||
    !url.hostname.endsWith("sanity.io") ||
    !url.pathname.includes("/data/query/")
  )
    return demoFetch(input, init);
  const query = url.searchParams.get("query");
  const params = { slug: JSON.parse(url.searchParams.get("$slug") ?? "null") };
  const result = await (await evaluate(parse(query), { dataset, params })).get();
  return Response.json({ query, result, ms: 1 });
};

function toggle(states, state) {
  addEventListener("load", () => {
    const bar = document.createElement("div");
    bar.id = "data-toggle";
    bar.style.cssText =
      "position:fixed;bottom:12px;left:50%;transform:translateX(-50%);z-index:99;display:flex;background:#ddd;border-radius:8px;padding:3px;font:12px system-ui;white-space:nowrap";
    for (const [name, label] of Object.entries(states)) {
      const a = document.createElement("a");
      const url = new URL(location.href);
      url.searchParams.set("data", name);
      a.href = url;
      a.textContent = label;
      a.style.cssText = `padding:5px 8px;border-radius:6px;color:#111;text-decoration:none;${name === state ? "background:#fff" : ""}`;
      bar.append(a);
    }
    document.documentElement.append(bar);
  });
}

const emit = http.Server.prototype.emit;
http.Server.prototype.emit = function (event, req, res, ...rest) {
  if (event !== "request") return emit.call(this, event, req, res, ...rest);
  const picked = new URL(req.url, "http://localhost").searchParams.get("data");
  const saved = /(?:^|; )data-state=(\w+)/.exec(req.headers.cookie ?? "")?.[1];
  const state = [picked, saved].find((name) => name && Object.hasOwn(states, name)) ?? "worst";
  if (picked === state)
    res.setHeader("Set-Cookie", `data-state=${state}; Path=/; SameSite=Lax`);
  delete req.headers["accept-encoding"];
  const end = res.end;
  res.end = function (...args) {
    if (
      String(res.getHeader("content-type")).startsWith("text/html") &&
      req.method === "GET"
    ) {
      const script = `<script>(${toggle})(${JSON.stringify(states)},${JSON.stringify(state)})</script>`;
      if (args[0] && typeof args[0] !== "function") res.write(args.shift());
      if (!res.getHeader("content-length")) res.write(script);
    }
    return end.apply(this, args);
  };
  return store.run(state, () => emit.call(this, event, req, res, ...rest));
};
