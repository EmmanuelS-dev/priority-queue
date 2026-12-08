const test = require("node:test");
const assert = require("node:assert/strict");
const queue = require("../js/priority-queue-core.js");

function fill(type, elements, capacity = 16) {
  return elements.reduce((state, element) => queue.insert(state, element).state, queue.createState(type, capacity));
}

test("all implementations select the same item with separated value and priority", () => {
  for (const type of ["min", "max"]) {
    const state = fill(type, [
      { id: "A", value: "Task A", priority: 5, sequence: 1 },
      { id: "B", value: "Task B", priority: 9, sequence: 2 },
      { id: "C", value: "Task C", priority: 2, sequence: 3 }
    ]);
    const result = queue.peek(state);
    assert.equal(result.item.id, type === "max" ? "B" : "C");
    assert.equal(result.item.value, type === "max" ? "Task B" : "Task C");
    assert.equal(state.unsorted.length, 3);
    assert.equal(queue.assertValid(state), true);
  }
});

test("all three implementations apply stable FIFO ties in Max and Min modes", () => {
  for (const type of ["min", "max"]) {
    let state = fill(type, [
      { id: "A", value: "Earlier", priority: 4, sequence: 1 },
      { id: "B", value: "Other priority", priority: type === "max" ? 1 : 9, sequence: 2 },
      { id: "C", value: "Later", priority: 4, sequence: 3 },
      { id: "D", value: "Last", priority: 4, sequence: 4 }
    ]);
    const ids = [];
    let local = state;
    while (local.unsorted.length) {
      const operation = queue.extract(local);
      ids.push(operation.item.id);
      local = operation.state;
    }
    assert.deepEqual(ids, ["A", "C", "D", "B"], type);
  }
});

test("array implementations expose their expected operation tradeoffs", () => {
  const state = fill("max", [
    { id: "A", value: "A", priority: 3, sequence: 1 },
    { id: "B", value: "B", priority: 8, sequence: 2 },
    { id: "C", value: "C", priority: 5, sequence: 3 }
  ]);
  const added = queue.insert(state, { id: "D", value: "D", priority: 7, sequence: 4 });
  assert.equal(added.metrics.unsorted.shifts, 0);
  assert.equal(added.metrics.sorted.shifts, 1);
  assert.equal(added.metrics.heap.swaps >= 0, true);
  const read = queue.peek(state);
  assert.equal(read.metrics.unsorted.comparisons, 2);
  assert.equal(read.metrics.sorted.comparisons, 0);
  assert.equal(read.metrics.heap.comparisons, 0);
  const removed = queue.extract(state);
  assert.equal(removed.metrics.unsorted.comparisons, 2);
  assert.equal(removed.metrics.sorted.shifts, 0);
  assert.equal(removed.item.id, "B");
  assert.equal(queue.assertValid(removed.state), true);
});

test("switching priority direction rebuilds sorted and heap representations", () => {
  const initial = fill("max", [
    { id: "A", value: "A", priority: 8, sequence: 1 },
    { id: "B", value: "B", priority: -2, sequence: 2 },
    { id: "C", value: "C", priority: 3, sequence: 3 }
  ]);
  const switched = queue.switchType(initial, "min");
  assert.equal(switched.state.type, "min");
  assert.equal(switched.state.unsorted[0].id, "A");
  assert.equal(switched.state.sorted.at(-1).id, "B");
  assert.equal(switched.state.heap[0].id, "B");
  assert.equal(queue.assertValid(switched.state), true);
});

test("empty, full capacity, negative priorities, and clear are safe", () => {
  const empty = queue.createState("min", 2);
  assert.match(queue.peek(empty).error, /empty/i);
  assert.match(queue.extract(empty).error, /empty/i);
  let full = queue.insert(empty, { id: "N", value: "Negative", priority: -4, sequence: 1 }).state;
  full = queue.insert(full, { id: "Z", value: "Zero", priority: 0, sequence: 2 }).state;
  assert.match(queue.insert(full, { id: "X", value: "Overflow", priority: 1, sequence: 3 }).error, /full/i);
  const cleared = queue.clear(full).state;
  assert.equal(cleared.unsorted.length, 0);
  assert.equal(cleared.capacity, 2);
  assert.equal(queue.assertValid(cleared), true);
});

test("fractional priorities are accepted, non-finite priorities and duplicate identifiers are rejected", () => {
  let state = queue.createState("max", 4);
  state = queue.insert(state, { id: "A", value: "fractional", priority: 1.25, sequence: 1 }).state;
  assert.equal(queue.peek(state).item.priority, 1.25);
  assert.throws(() => queue.insert(state, { id: "B", value: "bad", priority: Infinity, sequence: 2 }), /finite/i);
  assert.throws(() => queue.insert(state, { id: "A", value: "duplicate id", priority: 3, sequence: 2 }), /invariant/i);
});
