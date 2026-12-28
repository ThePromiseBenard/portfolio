import assert from "node:assert/strict";
import { test } from "node:test";
import { onRequestError } from "../src/instrumentation";
import { reportFailure } from "../src/lib/monitoring";

test("server reports require opt-in and exclude Studio and request details", async (t) => {
  const previous = process.env.PORTFOLIO_ERROR_LOGS;
  t.after(() => {
    if (previous === undefined) delete process.env.PORTFOLIO_ERROR_LOGS;
    else process.env.PORTFOLIO_ERROR_LOGS = previous;
  });
  const output = t.mock.method(console, "error", () => {});
  const error = new TypeError("private message");
  delete process.env.PORTFOLIO_ERROR_LOGS;
  reportFailure("/", "render", error);
  process.env.PORTFOLIO_ERROR_LOGS = "1";
  reportFailure("/studio/desk", "render", error);
  reportFailure("/unknown", "proxy", error);
  assert.equal(output.mock.calls.length, 0);

  await onRequestError(
    error,
    {
      path: "/writing/private-name?param=value",
      method: "GET",
      headers: { cookie: "private" },
    },
    {
      routerKind: "App Router",
      routePath: "/writing/[slug]",
      routeType: "render",
      revalidateReason: undefined,
    },
  );
  reportFailure("/rss.xml", "sanity", new Error("query text"));
  assert.deepEqual(
    output.mock.calls.map(({ arguments: args }) => JSON.parse(String(args[0]))),
    [
      {
        event: "portfolio.error",
        route: "/writing/[slug]",
        source: "render",
        kind: "TypeError",
      },
      { event: "portfolio.error", route: "/rss.xml", source: "sanity", kind: "Error" },
    ],
  );
});
