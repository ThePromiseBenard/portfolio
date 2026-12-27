import assert from "node:assert/strict";
import { test } from "node:test";
import StudioEventSource from "../src/sanity/studio-event-source";

const endpoint = "https://studio.example.test/events";

test(
  "a broken Studio stream reconnects without logging an application error",
  { timeout: 5000 },
  async (t) => {
    const requests: Headers[] = [];
    const errors = t.mock.method(console, "error", () => {});
    let active: ReadableStreamDefaultController<Uint8Array>;
    t.mock.method(globalThis, "fetch", async (_url: URL | string, init: RequestInit) => {
      requests.push(new Headers(init.headers));
      const body = new ReadableStream<Uint8Array>({
        start(controller) {
          active = controller;
          const id = requests.length;
          controller.enqueue(
            new TextEncoder().encode(`retry: 10\nid: ${id}\nevent: bundles\ndata: ${id}\n\n`),
          );
        },
      });
      return new Response(body, { headers: { "Content-Type": "text/event-stream" } });
    });

    const stream = new StudioEventSource(endpoint, {
      headers: { "X-Test-Stream": "studio" },
      withCredentials: true,
    });
    t.after(() => stream.close());
    const states: number[] = [];
    const messages: string[] = [];
    stream.addEventListener("error", () => states.push(stream.readyState));
    await new Promise<void>((resolve) => {
      stream.addEventListener("bundles", (event) => {
        messages.push(event.data);
        if (messages.length === 1) active.error(new TypeError("network error"));
        else resolve();
      });
    });

    assert.deepEqual(messages, ["1", "2"]);
    assert.deepEqual(states, [stream.CONNECTING]);
    assert.equal(stream.readyState, stream.OPEN);
    assert.equal(stream.withCredentials, true);
    assert.equal(requests[1]?.get("Last-Event-ID"), "1");
    for (const request of requests) {
      assert.equal(request.get("X-Test-Stream"), "studio");
      assert.equal(request.get("Accept"), "text/event-stream");
    }
    assert.equal(errors.mock.callCount(), 0);
  },
);

test("a rejected Studio stream reports the status and stops", { timeout: 5000 }, async (t) => {
  const fetchMock = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 403 }),
  );
  const stream = new StudioEventSource(endpoint);
  t.after(() => stream.close());
  const status = await new Promise<number | undefined>((resolve) => {
    stream.addEventListener("error", (event) => resolve(event.code));
  });
  assert.equal(status, 403);
  assert.equal(stream.readyState, stream.CLOSED);
  assert.equal(fetchMock.mock.callCount(), 1);
});
