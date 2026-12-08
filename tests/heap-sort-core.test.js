const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("../js/heap-sort-core.js");

function subtreeIsHeap(values, size, root, type) {
  const pending = [root];
  while (pending.length) {
    const parent = pending.pop();
    for (const child of [2 * parent + 1, 2 * parent + 2]) {
      if (child >= size) continue;
      if (type === "max" ? values[parent] < values[child] : values[parent] > values[child]) return false;
      pending.push(child);
    }
  }
  return true;
}

function verifyTrace(input, direction) {
  const trace = core.sortTrace(input, direction);
  const expected = input.slice().sort((a, b) => direction === "ascending" ? a - b : b - a);
  assert.deepEqual(trace.output, expected);
  assert.equal(trace.heapType, direction === "ascending" ? "max" : "min");
  assert.equal(trace.lastNonLeafIndex, Math.floor(input.length / 2) - 1);
  assert.equal(trace.stats.extractionPasses, Math.max(0, input.length - 1));
  assert.equal(trace.steps[0].phase, "initial");
  assert.equal(trace.steps.at(-1).phase, "complete");

  for (let i = 0; i < trace.steps.length; i += 1) {
    const step = trace.steps[i];
    assert.equal(step.index, i);
    assert.equal(step.array.length, input.length);
    assert.ok(Object.isFrozen(step));
    assert.ok(Object.isFrozen(step.array));
    if (step.phase === "heap-built" || step.phase === "heap-restored") {
      assert.equal(core.isHeap(step.array, step.activeHeapSize, trace.heapType), true, `heap property at step ${i}`);
    }
    if (step.phase === "subtree-restored") {
      assert.equal(subtreeIsHeap(step.array, step.activeHeapSize, step.currentIndex, trace.heapType), true, `subtree property at step ${i}`);
    }
    if (step.activeHeapSize < input.length && step.phase !== "complete" && step.phase !== "initial") {
      const suffix = step.array.slice(step.activeHeapSize);
      assert.deepEqual(suffix, suffix.slice().sort((a, b) => direction === "ascending" ? a - b : b - a), `sorted suffix at step ${i}`);
    }
    if (i > 0) {
      const previous = trace.steps[i - 1];
      assert.ok(step.comparisons >= previous.comparisons);
      assert.ok(step.swaps >= previous.swaps);
      assert.equal(step.comparisons - previous.comparisons, step.phase === "compare" ? 1 : 0);
      assert.equal(step.swaps - previous.swaps, ["root-to-sorted", "sift-swap"].includes(step.phase) ? 1 : 0);
      if (previous.phase !== "initial" && step.phase !== "complete") {
        assert.ok(step.activeHeapSize <= previous.activeHeapSize || step.phase === "build-start");
      }
    }
  }

  assert.equal(trace.stats.comparisons, trace.steps.filter((step) => step.phase === "compare").length);
  assert.equal(trace.stats.swaps, trace.steps.filter((step) => ["root-to-sorted", "sift-swap"].includes(step.phase)).length);
  assert.equal(trace.stats.heapifyCalls, trace.steps.filter((step) => step.phase === "heapify-start").length);
  assert.equal(trace.stats.extractionPasses, trace.steps.filter((step) => step.phase === "root-to-sorted").length);
  assert.deepEqual(core.sortTrace(input, direction), trace, "trace generation is deterministic");
  return trace;
}

test("ascending uses bottom-up max-heap construction and matches reference sort", () => {
  const trace = verifyTrace([4, 10, 3, 5, 1, 8, 2, 7], "ascending");
  assert.ok(trace.steps.some((step) => step.phase === "subtree-restored"));
  assert.ok(trace.steps.some((step) => step.phase === "root-to-sorted"));
});

test("descending uses bottom-up min-heap construction and matches reference sort", () => {
  verifyTrace([12, -4, 0, 9, -12, 9, 1], "descending");
});

test("empty, single, and two-element arrays have correct boundaries and results", () => {
  for (const direction of ["ascending", "descending"]) {
    verifyTrace([], direction);
    verifyTrace([8], direction);
    verifyTrace([9, -2], direction);
  }
});

test("duplicates, negatives, zero, sorted and reverse-sorted arrays work both ways", () => {
  const cases = [
    [5, 5, 5, 0, -1, 0, -1],
    [-20, -3, 0, 2, 7, 19],
    [19, 7, 2, 0, -3, -20]
  ];
  for (const values of cases) for (const direction of ["ascending", "descending"]) verifyTrace(values, direction);
});

test("large safe integers retain their order in both directions", () => {
  const values = [Number.MAX_SAFE_INTEGER, -Number.MAX_SAFE_INTEGER, 0, Number.MAX_SAFE_INTEGER - 1, -1];
  verifyTrace(values, "ascending");
  verifyTrace(values, "descending");
});

test("maximum-size input sorts correctly and stays within its active prefix", () => {
  const values = Array.from({ length: core.MAX_ARRAY_SIZE }, (_, i) => ((i * 37) % 17) - 8);
  verifyTrace(values, "ascending");
  verifyTrace(values, "descending");
});

test("prior snapshots do not change when later states are generated", () => {
  const input = [7, 2, 11, 3, 5];
  const trace = core.sortTrace(input, "ascending");
  const original = trace.steps[0].array.slice();
  assert.deepEqual(trace.steps.at(-1).array, [2, 3, 5, 7, 11]);
  assert.deepEqual(trace.steps[0].array, original);
  try { trace.steps[0].array[0] = 99; } catch {}
  assert.deepEqual(trace.steps[0].array, original, "frozen snapshot cannot be changed");
});

test("input validation rejects malformed arrays, values, direction, and oversized arrays", () => {
  assert.throws(() => core.sortTrace("1, 2", "ascending"), TypeError);
  assert.throws(() => core.sortTrace([1, NaN], "ascending"), TypeError);
  assert.throws(() => core.sortTrace([Number.MAX_SAFE_INTEGER + 1], "ascending"), TypeError);
  assert.throws(() => core.sortTrace([1], "sideways"), TypeError);
  assert.throws(() => core.sortTrace(Array(core.MAX_ARRAY_SIZE + 1).fill(0), "ascending"), RangeError);
});
