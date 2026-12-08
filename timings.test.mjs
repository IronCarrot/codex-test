import assert from "node:assert/strict";
import test from "node:test";
import { summarizeDurations } from "./timings.mjs";

test("a cached build counts as zero seconds and a missing reading is skipped", () => {
  const summary = summarizeDurations([24, 18, 0, null, 12]);
  assert.deepEqual(summary, { count: 4, average: 13.5 });
});

test("a batch without valid readings has no average", () => {
  const summary = summarizeDurations([null, -1, NaN]);
  assert.deepEqual(summary, { count: 0, average: null });
});
