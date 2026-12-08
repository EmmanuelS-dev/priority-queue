const test = require("node:test");
const assert = require("node:assert/strict");
const heap = require("../js/heap-core.js");

test("zero-indexed parent and child formulas", () => {
  assert.equal(heap.parentIndex(0), -1);
  assert.equal(heap.parentIndex(1), 0);
  assert.equal(heap.parentIndex(6), 2);
  assert.deepEqual(heap.childIndices(0), { left: 1, right: 2 });
  assert.deepEqual(heap.childIndices(3), { left: 7, right: 8 });
});

test("max-heap insertion records meaningful upward states", () => {
  const trace = heap.insertTrace([40, 20, 30], "max", 45, 8);
  assert.deepEqual(trace.finalArray, [45, 40, 30, 20]);
  assert.equal(trace.steps.some((step) => step.phase === "parent"), true);
  assert.equal(trace.steps.some((step) => step.phase === "compare"), true);
  assert.equal(trace.steps.some((step) => step.phase === "swap"), true);
  assert.equal(heap.isHeap(trace.finalArray, "max"), true);
});

test("min-heap insertion supports negatives and preserves the invariant", () => {
  const trace = heap.insertTrace([3, 5, 4], "min", -2, 8);
  assert.deepEqual(trace.finalArray, [-2, 3, 4, 5]);
  assert.equal(trace.swaps, 2);
  assert.equal(heap.isHeap(trace.finalArray, "min"), true);
});

test("max extraction chooses the larger child", () => {
  const trace = heap.extractTrace([90, 70, 80, 20, 60, 75, 10], "max", 12);
  assert.equal(trace.removed, 90);
  assert.deepEqual(trace.finalArray, [80, 70, 75, 20, 60, 10]);
  assert.equal(heap.isHeap(trace.finalArray, "max"), true);
  assert.equal(trace.steps.find((step) => step.phase === "choose-child").comparison.selected, 2);
});

test("min extraction chooses the smaller child", () => {
  const trace = heap.extractTrace([-9, -2, -5, 4, 1, -1], "min", 12);
  assert.equal(trace.removed, -9);
  assert.deepEqual(trace.finalArray, [-5, -2, -1, 4, 1]);
  assert.equal(heap.isHeap(trace.finalArray, "min"), true);
});

test("duplicates and zero preserve the heap ordering rule", () => {
  const max = heap.insertTrace([7, 7, 0], "max", 7, 8);
  const min = heap.insertTrace([-3, 0, -3], "min", -3, 8);
  assert.deepEqual(max.finalArray, [7, 7, 0, 7]);
  assert.deepEqual(min.finalArray, [-3, -3, -3, 0]);
  assert.equal(max.swaps, 0);
  assert.equal(min.swaps, 1);
});

test("empty extraction and peek return errors without mutating", () => {
  const extract = heap.extractTrace([], "max", 4);
  const peek = heap.peekTrace([], "min", 4);
  assert.match(extract.error, /empty/i);
  assert.match(peek.error, /empty/i);
  assert.deepEqual(extract.finalArray, []);
  assert.deepEqual(peek.finalArray, []);
});

test("single-element extraction empties heap without heapifying", () => {
  const trace = heap.extractTrace([-11], "min", 4);
  assert.equal(trace.removed, -11);
  assert.deepEqual(trace.finalArray, []);
  assert.equal(trace.steps.some((step) => step.phase === "swap"), false);
});

test("full insertion and invalid values fail without changing the heap", () => {
  const full = heap.insertTrace([9, 4], "max", 12, 2);
  assert.match(full.error, /full/i);
  assert.deepEqual(full.finalArray, [9, 4]);
  assert.throws(() => heap.insertTrace([1], "max", Number.MAX_SAFE_INTEGER + 1, 4), /safe integer/i);
  assert.throws(() => heap.insertTrace([1], "min", 2, 0), /capacity/i);
});

test("switching heap type rebuilds rather than relabels", () => {
  const oldMax = [10, 4, 8, 1, 2, 7];
  const trace = heap.buildTrace(oldMax, "min", 12, "max", "rebuild");
  assert.equal(trace.initialType, "max");
  assert.equal(trace.type, "min");
  assert.deepEqual([...trace.finalArray].sort((a, b) => a - b), [...oldMax].sort((a, b) => a - b));
  assert.equal(heap.isHeap(trace.finalArray, "min"), true);
  assert.notDeepEqual(trace.finalArray, oldMax);
  assert.equal(trace.steps.some((step) => step.phase === "swap"), true);
});

test("bottom-up build agrees with repeated insertion for both heap types", () => {
  const input = [12, -4, 12, 0, 7, -9, 3, 3, 18, 1];
  for (const type of ["min", "max"]) {
    const bottomUp = heap.buildTrace(input, type, 12).finalArray;
    let repeated = [];
    for (const value of input) repeated = heap.insertTrace(repeated, type, value, 12).finalArray;
    assert.equal(heap.isHeap(bottomUp, type), true);
    assert.equal(heap.isHeap(repeated, type), true);
    assert.deepEqual([...bottomUp].sort((a, b) => a - b), [...repeated].sort((a, b) => a - b));
    assert.deepEqual([...bottomUp].sort((a, b) => a - b), [...input].sort((a, b) => a - b));
  }
});

test("repeated insertions and extractions preserve both heap invariants", () => {
  for (const type of ["min", "max"]) {
    let values = [];
    for (const value of [0, -8, 13, 13, 4, -2, 99, 1]) {
      values = heap.insertTrace(values, type, value, 16).finalArray;
      assert.equal(heap.isHeap(values, type), true);
    }
    let prior = type === "min" ? -Infinity : Infinity;
    while (values.length) {
      const trace = heap.extractTrace(values, type, 16);
      const removed = trace.removed;
      assert.equal(type === "min" ? removed >= prior : removed <= prior, true);
      prior = removed;
      values = trace.finalArray;
      assert.equal(heap.isHeap(values, type), true);
    }
  }
});

test("peek and clear traces keep their advertised behavior", () => {
  const peek = heap.peekTrace([8, 4, 7], "max", 8);
  assert.equal(peek.value, 8);
  assert.deepEqual(peek.finalArray, [8, 4, 7]);
  const clear = heap.clearTrace([8, 4, 7], "max", 8);
  assert.deepEqual(clear.finalArray, []);
});
