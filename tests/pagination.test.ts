import assert from "node:assert/strict";
import { test } from "node:test";
import { pageSlots, paginate } from "../src/lib/pagination";

test("pages cover every essay once and clamp unusual page numbers", () => {
  const items = Array.from({ length: 17 }, (_, i) => i);
  assert.deepEqual(
    [1, 2, 3].flatMap((page) => paginate(items, String(page)).items),
    items,
  );
  for (const value of [undefined, "", "0", "-2", "1.5", "two", ["2", "3"]])
    assert.equal(paginate(items, value).page, 1);
  for (const value of ["4", "9".repeat(400)]) assert.equal(paginate(items, value).page, 3);
  assert.equal(paginate(items.slice(0, 8), "1").total, 1);
  assert.deepEqual(paginate([], "3"), { page: 1, total: 1, items: [] });
});

test("page controls keep the same width and always reach both ends", () => {
  assert.deepEqual(pageSlots(1, 2), [1, 2]);
  for (let page = 1; page <= 25; page++) {
    const slots = pageSlots(page, 25);
    assert.equal(slots.length, 7);
    assert(slots.includes(page));
    assert.equal(slots[0], 1);
    assert.equal(slots.at(-1), 25);
  }
});
