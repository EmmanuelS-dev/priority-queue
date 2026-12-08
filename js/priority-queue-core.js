(() => {
const heap = globalThis.HeapwiseHeapCore || (typeof module === "object" && module.exports ? require("./heap-core.js") : null);
const validModes = new Set(["min", "max"]);
function cloneItems(items) { return items.map((item) => ({ ...item })); }
function cloneState(state) { return { type: state.type, capacity: state.capacity, unsorted: cloneItems(state.unsorted), sorted: cloneItems(state.sorted), heap: cloneItems(state.heap), nextSequence: state.nextSequence }; }
function outranks(a, b, type) {
  if (a.priority !== b.priority) return type === "max" ? a.priority > b.priority : a.priority < b.priority;
  return a.sequence < b.sequence;
}
function sortedBefore(a, b, type) {
  if (a.priority !== b.priority) return type === "max" ? a.priority < b.priority : a.priority > b.priority;
  return a.sequence > b.sequence;
}
function validateState(state) {
  if (!state || !validModes.has(state.type)) throw new TypeError("Choose Max or Min Priority Queue mode.");
  if (!Number.isInteger(state.capacity) || state.capacity < 1 || !Array.isArray(state.unsorted) || !Array.isArray(state.sorted) || !Array.isArray(state.heap)) throw new TypeError("Invalid priority queue state.");
  if (state.unsorted.length > state.capacity || state.sorted.length !== state.unsorted.length || state.heap.length !== state.unsorted.length) throw new RangeError("The three priority queue implementations have inconsistent sizes.");
}
function createState(type = "max", capacity = 16) {
  if (!validModes.has(type)) throw new TypeError("Queue type must be min or max.");
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 64) throw new RangeError("Capacity must be between 1 and 64.");
  return { type, capacity, unsorted: [], sorted: [], heap: [], nextSequence: 1 };
}
function validateItem(item) {
  if (!item || typeof item.id !== "string" || !item.id || typeof item.value !== "string" || !item.value.trim()) throw new TypeError("Enter a non-empty value and identifier.");
  if (!Number.isFinite(item.priority)) throw new TypeError("Priority must be a finite number.");
  if (!Number.isSafeInteger(item.sequence) || item.sequence < 1) throw new TypeError("Insertion sequence must be a positive safe integer.");
}
function isHeap(items, type) { return heap.isHeapWith(items, type, outranks); }
function isSorted(items, type) { for (let i = 1; i < items.length; i += 1) if (sortedBefore(items[i], items[i - 1], type)) return false; return true; }
function assertValid(state) {
  validateState(state);
  state.unsorted.forEach(validateItem);
  const ids = state.unsorted.map((item) => item.id);
  if (new Set(ids).size !== ids.length || !isSorted(state.sorted, state.type) || !isHeap(state.heap, state.type)) throw new Error("Priority queue invariant failed.");
  const expected = new Map(state.unsorted.map((item) => [item.id, item]));
  for (const representation of [state.sorted, state.heap]) {
    if (representation.map((item) => item.id).sort().join("\u0000") !== [...ids].sort().join("\u0000")) throw new Error("Priority queue representations contain different elements.");
    for (const item of representation) {
      const canonical = expected.get(item.id);
      if (!canonical || canonical.value !== item.value || canonical.priority !== item.priority || canonical.sequence !== item.sequence) throw new Error("Priority queue representations contain inconsistent item data.");
    }
  }
  return true;
}
function sortedIndex(items, item, type) {
  let position = 0, comparisons = 0;
  while (position < items.length) {
    comparisons += 1;
    if (!sortedBefore(items[position], item, type)) break;
    position += 1;
  }
  return { position, comparisons };
}
function locateBest(items, type) {
  if (!items.length) return { index: -1, comparisons: 0 };
  let index = 0, comparisons = 0;
  for (let i = 1; i < items.length; i += 1) {
    comparisons += 1;
    if (outranks(items[i], items[index], type)) index = i;
  }
  return { index, comparisons };
}
function insert(state, rawItem) {
  validateState(state); validateItem(rawItem);
  if (state.unsorted.length >= state.capacity) return { error: "The queues are full; increase capacity before inserting.", state: cloneState(state) };
  const next = cloneState(state), item = { ...rawItem, sequence: state.nextSequence };
  const unsorted = next.unsorted.slice(); unsorted.push(item);
  const where = sortedIndex(next.sorted, item, state.type), sorted = next.sorted.slice();
  sorted.splice(where.position, 0, item);
  const heapTrace = heap.insertItemTrace(next.heap, state.type, item, state.capacity, outranks, (entry) => entry.value + " (p=" + entry.priority + ")");
  next.unsorted = unsorted; next.sorted = sorted; next.heap = heapTrace.finalArray; next.nextSequence += 1;
  assertValid(next);
  return { state: next, item, metrics: {
    unsorted: { comparisons: 0, shifts: 0, swaps: 0, action: "Append at index " + (unsorted.length - 1) + "; the array stays in arrival order." },
    sorted: { comparisons: where.comparisons, shifts: state.sorted.length - where.position, swaps: 0, action: "Insert at index " + where.position + "; shift " + (state.sorted.length - where.position) + " element(s) right." },
    heap: { comparisons: heapTrace.comparisons, shifts: 0, swaps: heapTrace.swaps, action: heapTrace.steps.map((step) => step.explanation).join(" "), trace: heapTrace }
  } };
}
function peek(state) {
  validateState(state);
  if (!state.unsorted.length) return { error: "All three queues are empty; there is no element to peek at.", state: cloneState(state) };
  const next = cloneState(state), best = locateBest(state.unsorted, state.type), unsortedItem = state.unsorted[best.index];
  const sortedItem = state.sorted[state.sorted.length - 1], heapItem = state.heap[0];
  if (unsortedItem.id !== sortedItem.id || unsortedItem.id !== heapItem.id) throw new Error("Implementations disagree about the next item.");
  return { state: next, item: unsortedItem, metrics: {
    unsorted: { comparisons: best.comparisons, shifts: 0, swaps: 0, action: "Scan " + state.unsorted.length + " entries; the best candidate is at index " + best.index + "." },
    sorted: { comparisons: 0, shifts: 0, swaps: 0, action: "Read the final array position (index " + (state.sorted.length - 1) + ")." },
    heap: { comparisons: 0, shifts: 0, swaps: 0, action: "Read the root at index 0; no heap changes." }
  } };
}
function extract(state) {
  validateState(state);
  if (!state.unsorted.length) return { error: "All three queues are empty; there is no element to extract.", state: cloneState(state) };
  const next = cloneState(state), best = locateBest(state.unsorted, state.type), item = state.unsorted[best.index];
  const unsorted = next.unsorted.slice(), shifts = unsorted.length - best.index - 1; unsorted.splice(best.index, 1);
  const sorted = next.sorted.slice(), sortedItem = sorted.pop();
  if (sortedItem.id !== item.id) throw new Error("Sorted queue selected a different item.");
  const heapTrace = heap.extractItemTrace(next.heap, state.type, state.capacity, outranks, (entry) => entry.value + " (p=" + entry.priority + ")");
  if (heapTrace.removed.id !== item.id) throw new Error("Heap queue selected a different item.");
  next.unsorted = unsorted; next.sorted = sorted; next.heap = heapTrace.finalArray;
  assertValid(next);
  return { state: next, item, metrics: {
    unsorted: { comparisons: best.comparisons, shifts, swaps: 0, action: "Scan all entries, then remove index " + best.index + " and shift " + shifts + " later value(s) left." },
    sorted: { comparisons: 0, shifts: 0, swaps: 0, action: "Pop the extraction end at index " + (state.sorted.length - 1) + "; no shifting is required." },
    heap: { comparisons: heapTrace.comparisons, shifts: 0, swaps: heapTrace.swaps, action: heapTrace.steps.map((step) => step.explanation).join(" "), trace: heapTrace }
  } };
}
function clear(state) {
  validateState(state);
  const next = cloneState(state), removed = next.unsorted.length;
  next.unsorted = []; next.sorted = []; next.heap = [];
  assertValid(next);
  return { state: next, removed, metrics: {
    unsorted: { comparisons: 0, shifts: 0, swaps: 0, action: "Discard the " + removed + " arrival-order entries; capacity is retained." },
    sorted: { comparisons: 0, shifts: 0, swaps: 0, action: "Discard the ordered entries; capacity is retained." },
    heap: { comparisons: 0, shifts: 0, swaps: 0, action: "Discard the heap entries; capacity is retained." }
  } };
}
function switchType(state, type) {
  validateState(state);
  if (!validModes.has(type)) throw new TypeError("Queue type must be min or max.");
  const next = cloneState(state), prior = state.type, items = cloneItems(state.unsorted);
  next.type = type;
  next.sorted = items.slice().sort((a, b) => sortedBefore(a, b, type) ? -1 : sortedBefore(b, a, type) ? 1 : 0);
  const heapTrace = heap.buildItemTrace(items, type, state.capacity, outranks, prior, "rebuild");
  next.heap = heapTrace.finalArray;
  assertValid(next);
  return { state: next, heapTrace, metrics: {
    unsorted: { comparisons: 0, shifts: 0, swaps: 0, action: "Arrival order is unchanged; only selection priority changes." },
    sorted: { comparisons: "sort", shifts: 0, swaps: 0, action: "Reorder by new priority direction; older equal-priority items remain at the extraction end." },
    heap: { comparisons: heapTrace.comparisons, shifts: 0, swaps: heapTrace.swaps, action: "Rebuild heap order from the existing items.", trace: heapTrace }
  } };
}
const api = { createState, outranks, sortedBefore, isHeap, isSorted, assertValid, locateBest, insert, peek, extract, clear, switchType };
if (typeof globalThis !== "undefined") globalThis.HeapwisePriorityQueueCore = api;
if (typeof module === "object" && module.exports) module.exports = api;
})();
