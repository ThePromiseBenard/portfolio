import assert from "node:assert/strict";
import { test } from "node:test";
import { isNetworkFailure } from "../src/sanity/network-failure";

const withCode = (code: string) =>
  new TypeError("fetch failed", { cause: Object.assign(new Error(code), { code }) });
const withStatus = (statusCode: number) =>
  Object.assign(new Error("Sanity replied"), { statusCode });

test("an unreachable Sanity host uses the CDN on Node and Workers", () => {
  for (const error of [
    withCode("ENOTFOUND"),
    withCode("ECONNRESET"),
    withCode("UND_ERR_CONNECT_TIMEOUT"),
    // Recorded from the Workers runtime, which sets no code or cause.
    new Error(
      "Network connection failed: failed to lookup address information: nodename nor servname provided, or not known",
    ),
    new Error("Network connection lost."),
    new DOMException("The operation was aborted due to timeout", "TimeoutError"),
    withStatus(530),
  ])
    assert.equal(isNetworkFailure(error), true, error.message);
});

test("an answer from Sanity never triggers the CDN fallback", () => {
  for (const status of [400, 401, 403, 404, 429, 500, 503])
    assert.equal(isNetworkFailure(withStatus(status)), false, String(status));
  for (const error of [new SyntaxError("Bad JSON"), withCode("CERT_HAS_EXPIRED"), null])
    assert.equal(isNetworkFailure(error), false);
});
