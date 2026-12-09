const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const source = fs.readFileSync(path.join(__dirname, "../src/format.ts"), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const api = {};
vm.runInNewContext(compiled, { exports: api });
const { masteryChange30d } = api;
const now = Date.parse("2026-12-09T12:00:00Z");
const recent = "2026-12-08T12:00:00Z";

test("teacher trend displays a probability difference in percentage points once", () => {
  for (const [value, label] of [
    [0.04, "+4.0"], [0.08, "+8.0"], [-0.025, "-2.5"],
    [0.0001, "0.0"], [-0.0001, "0.0"], [1, "+100.0"], [-1, "-100.0"],
  ]) {
    assert.equal(masteryChange30d(value, recent, now), label);
  }
});

test("out-of-range values and unavailable comparisons show a dash", () => {
  for (const value of [4, 8, -4, 1.01, -1.01, Infinity, NaN]) {
    assert.equal(masteryChange30d(value, recent, now), "—");
  }
  for (const date of [null, "invalid", "2026-11-08T12:00:00Z", "2026-12-10T12:00:00Z"]) {
    assert.equal(masteryChange30d(0.04, date, now), "—");
  }
});
