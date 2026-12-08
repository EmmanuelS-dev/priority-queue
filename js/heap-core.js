(() => {
const validTypes = new Set(["min", "max"]);
function validate(values, type, capacity) {
  if (!validTypes.has(type)) throw new TypeError("Heap type must be min or max.");
  if (!Array.isArray(values) || !values.every(Number.isSafeInteger)) throw new TypeError("Heap values must be safe integers.");
  if (!Number.isInteger(capacity) || capacity < 1 || values.length > capacity) throw new RangeError("Invalid heap capacity.");
}
function parentIndex(i) { return Number.isInteger(i) && i > 0 ? Math.floor((i - 1) / 2) : -1; }
function childIndices(i) { return Number.isInteger(i) && i >= 0 ? { left: 2 * i + 1, right: 2 * i + 2 } : { left: -1, right: -1 }; }
function preferred(a, b, type) { return type === "max" ? a > b : a < b; }
function isHeap(values, type) {
  if (!Array.isArray(values) || !validTypes.has(type)) return false;
  for (let i = 1; i < values.length; i += 1) if (preferred(values[i], values[parentIndex(i)], type)) return false;
  return true;
}
function recorder(initial, type, operation, initialType = type) {
  const values = initial.slice(), steps = [];
  let comparisons = 0, swaps = 0;
  function record(phase, explanation, details = {}) {
    steps.push({ operation, phase, type: details.type || type, array: values.slice(),
      highlights: { active: (details.highlights?.active || []).slice(), compare: (details.highlights?.compare || []).slice(), swap: (details.highlights?.swap || []).slice(), root: details.highlights?.root !== false },
      indices: (details.indices || []).slice(), comparison: details.comparison || null, explanation, comparisons, swaps });
  }
  record("initial", "Starting state for " + operation + ".", { type: initialType, highlights: { active: initial.length ? [0] : [], root: true } });
  return { values, steps, record, compare(n = 1) { comparisons += n; }, swap() { swaps += 1; },
    finish(extra = {}) {
      const finalType = extra.type || type;
      if (!isHeap(values, finalType)) throw new Error(operation + " ended without satisfying the " + finalType + "-heap property.");
      return { operation, type: finalType, initialType, initialArray: initial.slice(), finalArray: values.slice(), comparisons, swaps, steps, ...extra };
    } };
}
function failed(values, type, operation, message, initialType = type) {
  const t = recorder(values, type, operation, initialType);
  t.record("error", message, { type: initialType, highlights: { root: false } });
  return { operation, type: initialType, initialType, initialArray: values.slice(), finalArray: values.slice(), comparisons: 0, swaps: 0, steps: t.steps, error: message };
}
function insertTrace(values, type, value, capacity) {
  validate(values, type, capacity);
  if (!Number.isSafeInteger(value)) throw new TypeError("Inserted value must be a safe integer.");
  if (values.length >= capacity) return failed(values, type, "insert", "Heap is full (capacity " + capacity + "); " + value + " was not inserted.");
  const t = recorder(values, type, "insert"), a = t.values; let i = a.length;
  a.push(value);
  t.record("append", "Append " + value + " at index " + i + ". The complete-tree shape is preserved; only its parent edge may violate heap order.", { highlights: { active: [i] }, indices: [i] });
  while (i > 0) {
    const p = parentIndex(i);
    t.record("parent", "Parent of index " + i + " is floor((" + i + " − 1) / 2) = " + p + ".", { highlights: { active: [i], compare: [p, i] }, indices: [p, i] });
    t.compare();
    const bad = preferred(a[i], a[p], type);
    const relation = type === "max" ? (bad ? ">" : "≤") : (bad ? "<" : "≥");
    t.record("compare", a[i] + " " + relation + " " + a[p] + (bad ? ": heap order is violated; swap." : ": parent-child order is valid; stop."),
      { highlights: { compare: [p, i] }, indices: [p, i], comparison: { indices: [p, i], values: [a[p], a[i]], violates: bad } });
    if (!bad) { t.record("restored", "The parent-child relation is valid. Heapify up is complete.", { highlights: { active: [i] }, indices: [p, i] }); break; }
    [a[i], a[p]] = [a[p], a[i]]; t.swap();
    t.record("swap", "Swap indices " + i + " and " + p + ". The inserted value moves toward the root.", { highlights: { swap: [i, p] }, indices: [i, p] });
    i = p;
  }
  if (i === 0) t.record("restored", "The value reached the root; there is no parent edge left to check.", { highlights: { active: [0], root: true }, indices: [0] });
  return t.finish({ value });
}
function extractTrace(values, type, capacity) {
  validate(values, type, capacity);
  if (!values.length) return failed(values, type, "extract", "The heap is empty; there is no root to extract.");
  const t = recorder(values, type, "extract"), a = t.values, removed = a[0];
  t.record("root", "Root " + removed + " is the " + (type === "max" ? "maximum" : "minimum") + " and will be returned.", { highlights: { active: [0], root: true }, indices: [0] });
  if (a.length === 1) { a.pop(); t.record("single", "Remove the only element, " + removed + ". No heapify is needed.", { highlights: { root: false }, indices: [0] }); return t.finish({ removed }); }
  const last = a.length - 1, replacement = a.pop(); a[0] = replacement;
  t.record("move-last", "Move " + replacement + " from index " + last + " to root and reduce size to " + a.length + ".", { highlights: { active: [0, last], root: true }, indices: [0, last] });
  let i = 0;
  while (true) {
    const { left, right } = childIndices(i);
    if (left >= a.length) { t.record("restored", "Index " + i + " is a leaf. Heapify down is complete.", { highlights: { active: [i] }, indices: [i] }); break; }
    let best = left, childComparisons = 0;
    if (right < a.length) { childComparisons += 1; if (preferred(a[right], a[left], type)) best = right; }
    t.compare(childComparisons);
    t.record("choose-child", right < a.length
      ? "Compare children " + a[left] + " (index " + left + ") and " + a[right] + " (index " + right + "); choose " + (type === "max" ? "larger" : "smaller") + " child " + a[best] + "."
      : "Only child " + a[left] + " at index " + left + " exists; use it.", {
      highlights: { compare: right < a.length ? [left, right] : [left] }, indices: right < a.length ? [left, right] : [left],
      comparison: { indices: right < a.length ? [left, right] : [left], values: right < a.length ? [a[left], a[right]] : [a[left]], selected: best } });
    t.compare();
    const bad = preferred(a[best], a[i], type);
    t.record("compare-parent", "Compare parent " + a[i] + " at index " + i + " with child " + a[best] + " at index " + best + ". " + (bad ? "The child outranks the parent; swap." : "The parent-child order is valid; stop."),
      { highlights: { compare: [i, best] }, indices: [i, best], comparison: { indices: [i, best], values: [a[i], a[best]], violates: bad } });
    if (!bad) { t.record("restored", "The parent dominates its best child. Heapify down is complete.", { highlights: { active: [i] }, indices: [i, best] }); break; }
    [a[i], a[best]] = [a[best], a[i]]; t.swap();
    t.record("swap", "Swap indices " + i + " and " + best + ". Continue from the value moved down.", { highlights: { swap: [i, best] }, indices: [i, best] });
    i = best;
  }
  return t.finish({ removed });
}
function peekTrace(values, type, capacity) {
  validate(values, type, capacity);
  if (!values.length) return failed(values, type, "peek", "The heap is empty; there is no root to peek at.");
  const t = recorder(values, type, "peek");
  t.record("root", "Peek reads root " + values[0] + ", the " + (type === "max" ? "maximum" : "minimum") + ". The heap is unchanged.", { highlights: { active: [0], root: true }, indices: [0] });
  return t.finish({ value: values[0] });
}
function clearTrace(values, type, capacity) {
  validate(values, type, capacity);
  const t = recorder(values, type, "clear");
  t.values.length = 0;
  t.record("cleared", "All values are removed. Heap size is zero; configured capacity is unchanged.", { highlights: { root: false } });
  return t.finish();
}
function buildTrace(values, type, capacity, sourceType = type, operation = "build") {
  validate(values, sourceType, capacity);
  if (!validTypes.has(type)) throw new TypeError("Heap type must be min or max.");
  const t = recorder(values, type, operation, sourceType), a = t.values;
  if (sourceType !== type) t.record("rebuild-start", "Rebuild the existing values as a " + type + " heap. The current arrangement may violate the new order.", { type, highlights: { active: a.map((_, i) => i).slice(0, 7) } });
  else t.record("build-start", "Treat the values as level order and process internal nodes from floor(n / 2) − 1 back to the root.", { type });
  for (let start = Math.floor(a.length / 2) - 1; start >= 0; start -= 1) {
    t.record("process-node", "Process node at index " + start + "; its child subtrees have already been repaired.", { type, highlights: { active: [start] }, indices: [start] });
    let i = start;
    while (true) {
      const { left, right } = childIndices(i);
      if (left >= a.length) break;
      let best = left, n = 0;
      if (right < a.length) { n += 1; if (preferred(a[right], a[left], type)) best = right; }
      t.compare(n);
      t.record("choose-child", right < a.length
        ? "Compare children at indices " + left + " and " + right + "; choose " + a[best] + " at index " + best + "."
        : "Only child " + a[left] + " at index " + left + " exists; use it.", {
        type, highlights: { compare: right < a.length ? [left, right] : [left] }, indices: right < a.length ? [left, right] : [left],
        comparison: { indices: right < a.length ? [left, right] : [left], values: right < a.length ? [a[left], a[right]] : [a[left]], selected: best } });
      t.compare();
      const bad = preferred(a[best], a[i], type);
      t.record("compare-parent", "Compare parent " + a[i] + " with selected child " + a[best] + ". " + (bad ? "Swap to restore order." : "This edge is valid."),
        { type, highlights: { compare: [i, best] }, indices: [i, best], comparison: { indices: [i, best], values: [a[i], a[best]], violates: bad } });
      if (!bad) break;
      [a[i], a[best]] = [a[best], a[i]]; t.swap();
      t.record("swap", "Swap indices " + i + " and " + best + "; continue from index " + best + ".", { type, highlights: { swap: [i, best] }, indices: [i, best] });
      i = best;
    }
    t.record("node-repaired", "The subtree rooted at index " + start + " now satisfies " + type + "-heap order.", { type, highlights: { active: [start] }, indices: [start] });
  }
  t.record("complete", "Construction complete. Every parent-child edge satisfies " + type + "-heap order.", { type, highlights: { active: a.length ? [0] : [], root: a.length > 0 } });
  return t.finish({ type });
}
function isHeapWith(values, type, outranks) {
  if (!Array.isArray(values) || !validTypes.has(type) || typeof outranks !== "function") return false;
  for (let i = 1; i < values.length; i += 1) if (outranks(values[i], values[parentIndex(i)], type)) return false;
  return true;
}
function validateItems(values, type, capacity, outranks) {
  if (!validTypes.has(type)) throw new TypeError("Heap type must be min or max.");
  if (!Array.isArray(values) || typeof outranks !== "function") throw new TypeError("Heap values and an ordering function are required.");
  if (!Number.isInteger(capacity) || capacity < 1 || values.length > capacity) throw new RangeError("Invalid heap capacity.");
}
function itemRecorder(initial, type, operation, outranks, initialType = type) {
  const values = initial.slice(), steps = [];
  let comparisons = 0, swaps = 0;
  function record(phase, explanation, details = {}) {
    steps.push({ operation, phase, type: details.type || type, array: values.slice(),
      highlights: { active: (details.highlights?.active || []).slice(), compare: (details.highlights?.compare || []).slice(), swap: (details.highlights?.swap || []).slice(), root: details.highlights?.root !== false },
      indices: (details.indices || []).slice(), comparison: details.comparison || null, explanation, comparisons, swaps });
  }
  record("initial", "Starting state for " + operation + ".", { type: initialType, highlights: { active: initial.length ? [0] : [], root: true } });
  return { values, steps, record, compare(n = 1) { comparisons += n; }, swap() { swaps += 1; },
    finish(extra = {}) {
      const finalType = extra.type || type;
      if (!isHeapWith(values, finalType, outranks)) throw new Error(operation + " ended without satisfying the " + finalType + "-heap property.");
      return { operation, type: finalType, initialType, initialArray: initial.slice(), finalArray: values.slice(), comparisons, swaps, steps, ...extra };
    } };
}
function itemError(values, type, operation, message, outranks) {
  const t = itemRecorder(values, type, operation, outranks);
  t.record("error", message, { highlights: { root: false } });
  return { operation, type, initialType: type, initialArray: values.slice(), finalArray: values.slice(), comparisons: 0, swaps: 0, steps: t.steps, error: message };
}
function insertItemTrace(values, type, item, capacity, outranks, label = (value) => String(value)) {
  validateItems(values, type, capacity, outranks);
  if (values.length >= capacity) return itemError(values, type, "insert", "Priority queue is full (capacity " + capacity + ").", outranks);
  const t = itemRecorder(values, type, "insert", outranks), a = t.values;
  let i = a.length; a.push(item);
  t.record("append", "Append " + label(item) + " at array index " + i + ". The complete-tree shape is preserved.", { highlights: { active: [i] }, indices: [i] });
  while (i > 0) {
    const p = parentIndex(i);
    t.record("parent", "Parent of index " + i + " is floor((" + i + " − 1) / 2) = " + p + ".", { highlights: { active: [i], compare: [p, i] }, indices: [p, i] });
    t.compare();
    const bad = outranks(a[i], a[p], type);
    t.record("compare", label(a[i]) + (bad ? " outranks " : " does not outrank ") + label(a[p]) + (bad ? "; swap to restore heap order." : "; stop sift-up."),
      { highlights: { compare: [p, i] }, indices: [p, i], comparison: { indices: [p, i], values: [a[p], a[i]], violates: bad } });
    if (!bad) { t.record("restored", "The parent-child ordering is valid. Heapify up is complete.", { highlights: { active: [i] }, indices: [p, i] }); break; }
    [a[i], a[p]] = [a[p], a[i]]; t.swap();
    t.record("swap", "Swap indices " + i + " and " + p + ". The new item moves toward the root.", { highlights: { swap: [i, p] }, indices: [i, p] }); i = p;
  }
  if (i === 0) t.record("restored", "The item reached the root; there is no parent edge left to check.", { highlights: { active: [0], root: true }, indices: [0] });
  return t.finish({ value: item });
}
function extractItemTrace(values, type, capacity, outranks, label = (value) => String(value)) {
  validateItems(values, type, capacity, outranks);
  if (!values.length) return itemError(values, type, "extract", "The priority queue is empty; there is no root to extract.", outranks);
  const t = itemRecorder(values, type, "extract", outranks), a = t.values, removed = a[0];
  t.record("root", "Root " + label(removed) + " is the next priority-queue item and will be returned.", { highlights: { active: [0], root: true }, indices: [0] });
  if (a.length === 1) { a.pop(); t.record("single", "Remove the only item. No heapify is needed.", { highlights: { root: false }, indices: [0] }); return t.finish({ removed }); }
  const last = a.length - 1, replacement = a.pop(); a[0] = replacement;
  t.record("move-last", "Move " + label(replacement) + " from index " + last + " to the root and reduce the heap size to " + a.length + ".", { highlights: { active: [0, last], root: true }, indices: [0, last] });
  let i = 0;
  while (true) {
    const { left, right } = childIndices(i);
    if (left >= a.length) { t.record("restored", "Index " + i + " is a leaf. Heapify down is complete.", { highlights: { active: [i] }, indices: [i] }); break; }
    let best = left, childComparisons = 0;
    if (right < a.length) { childComparisons += 1; if (outranks(a[right], a[left], type)) best = right; }
    t.compare(childComparisons);
    t.record("choose-child", "Choose the child with higher queue precedence: " + label(a[best]) + " at index " + best + ".", {
      highlights: { compare: right < a.length ? [left, right] : [left] }, indices: right < a.length ? [left, right] : [left],
      comparison: { indices: right < a.length ? [left, right] : [left], values: right < a.length ? [a[left], a[right]] : [a[left]], selected: best } });
    t.compare();
    const bad = outranks(a[best], a[i], type);
    t.record("compare-parent", label(a[best]) + (bad ? " outranks " : " does not outrank ") + label(a[i]) + (bad ? "; swap." : "; the heap property is restored."),
      { highlights: { compare: [i, best] }, indices: [i, best], comparison: { indices: [i, best], values: [a[i], a[best]], violates: bad } });
    if (!bad) { t.record("restored", "The parent already precedes its best child. Heapify down is complete.", { highlights: { active: [i] }, indices: [i, best] }); break; }
    [a[i], a[best]] = [a[best], a[i]]; t.swap();
    t.record("swap", "Swap indices " + i + " and " + best + ". Continue from the child position.", { highlights: { swap: [i, best] }, indices: [i, best] }); i = best;
  }
  return t.finish({ removed });
}
function buildItemTrace(values, type, capacity, outranks, sourceType = type, operation = "build") {
  validateItems(values, sourceType, capacity, outranks);
  const t = itemRecorder(values, type, operation, outranks, sourceType), a = t.values;
  if (sourceType !== type) t.record("rebuild-start", "Rebuild these items using " + type + " priority order.", { type, highlights: { active: a.map((_, i) => i).slice(0, 7) } });
  else t.record("build-start", "Process each internal node bottom-up; its child subtrees are repaired first.", { type });
  for (let start = Math.floor(a.length / 2) - 1; start >= 0; start -= 1) {
    t.record("process-node", "Process heap node at index " + start + ".", { type, highlights: { active: [start] }, indices: [start] });
    let i = start;
    while (true) {
      const { left, right } = childIndices(i);
      if (left >= a.length) break;
      let best = left, n = 0;
      if (right < a.length) { n += 1; if (outranks(a[right], a[left], type)) best = right; }
      t.compare(n);
      t.record("choose-child", "Choose " + labelValue(a[best]) + " at child index " + best + " by queue precedence.", {
        type, highlights: { compare: right < a.length ? [left, right] : [left] }, indices: right < a.length ? [left, right] : [left],
        comparison: { indices: right < a.length ? [left, right] : [left], values: right < a.length ? [a[left], a[right]] : [a[left]], selected: best } });
      t.compare();
      const bad = outranks(a[best], a[i], type);
      t.record("compare-parent", labelValue(a[best]) + (bad ? " outranks " : " does not outrank ") + labelValue(a[i]) + (bad ? "; swap." : "; this edge is valid."), { type, highlights: { compare: [i, best] }, indices: [i, best], comparison: { indices: [i, best], values: [a[i], a[best]], violates: bad } });
      if (!bad) break;
      [a[i], a[best]] = [a[best], a[i]]; t.swap();
      t.record("swap", "Swap indices " + i + " and " + best + ".", { type, highlights: { swap: [i, best] }, indices: [i, best] }); i = best;
    }
    t.record("node-repaired", "Subtree at index " + start + " now satisfies " + type + " priority-heap order.", { type, highlights: { active: [start] }, indices: [start] });
  }
  t.record("complete", "Construction complete. Every parent precedes its children by queue priority.", { type, highlights: { active: a.length ? [0] : [], root: a.length > 0 } });
  return t.finish({ type });
}
function labelValue(value) { return value && typeof value === "object" && "value" in value ? String(value.value) + " (p=" + value.priority + ")" : String(value); }
const core = { parentIndex, childIndices, isHeap, insertTrace, extractTrace, peekTrace, clearTrace, buildTrace, isHeapWith, insertItemTrace, extractItemTrace, buildItemTrace };
if (typeof globalThis !== "undefined") globalThis.HeapwiseHeapCore = core;
if (typeof module === "object" && module.exports) module.exports = core;
})();
