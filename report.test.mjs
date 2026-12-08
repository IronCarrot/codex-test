import assert from "node:assert/strict";
import test from "node:test";
import { builds } from "./demo-builds.mjs";
import { makeReport, readSeconds, toCsv } from "./report.mjs";

test("collectors can supply numbers as text", () => {
  assert.deepEqual(["18", "0", null, "unknown"].map(readSeconds), [18, 0, null, null]);
});

test("the chart combines four measured builds from five records", () => {
  assert.deepEqual(makeReport(builds).summary, { count: 4, average: 13.5 });
  assert.deepEqual(makeReport(builds, { includeCached: false }).summary, { count: 3, average: 18 });
});

test("detail export quotes commas and quotes inside a note", () => {
  assert.ok(toCsv(makeReport(builds)).includes('102,release,passed,18.0,"runner ""B"", warm"'));
});

test("branch totals retain the count of missing readings", () => {
  const csv = toCsv(makeReport(builds), { view: "branches" });
  assert.ok(csv.includes("docs,1,0,,1"));
});
