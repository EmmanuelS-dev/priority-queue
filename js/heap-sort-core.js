(() => {
const MAX_ARRAY_SIZE = 15;
const validDirections = new Set(["ascending", "descending"]);

function validate(values, direction, maximum = MAX_ARRAY_SIZE) {
  if (!Array.isArray(values) || !values.every(Number.isSafeInteger)) {
    throw new TypeError("Heap Sort input must be an array of safe integers.");
  }
  if (values.length > maximum) throw new RangeError("Use at most " + maximum + " values so the tree remains readable.");
  if (!validDirections.has(direction)) throw new TypeError("Direction must be ascending or descending.");
  return true;
}

function isHeap(values, size = values.length, type = "max") {
  if (!Array.isArray(values) || !Number.isInteger(size) || size < 0 || size > values.length || !["max", "min"].includes(type)) return false;
  for (let i = 1; i < size; i += 1) {
    const parent = Math.floor((i - 1) / 2);
    if (type === "max" ? values[parent] < values[i] : values[parent] > values[i]) return false;
  }
  return true;
}

function sortTrace(input, direction = "ascending", maximum = MAX_ARRAY_SIZE) {
  validate(input, direction, maximum);
  const values = input.slice();
  const heapType = direction === "ascending" ? "max" : "min";
  const lastNonLeafIndex = Math.floor(values.length / 2) - 1;
  const steps = [];
  let comparisons = 0;
  let swaps = 0;
  let heapifyCalls = 0;
  let heapifyIterations = 0;
  let extractionPasses = 0;
  let activeHeapSize = 0;

  function record(phase, explanation, details = {}) {
    const array = Object.freeze(values.slice());
    const comparedIndices = Object.freeze((details.comparedIndices || []).slice());
    const swappedIndices = Object.freeze((details.swappedIndices || []).slice());
    steps.push(Object.freeze({
      index: steps.length,
      phase,
      direction,
      heapType,
      array,
      activeHeapSize,
      sortedStart: activeHeapSize,
      currentIndex: details.currentIndex ?? null,
      comparedIndices,
      swappedIndices,
      rootIndex: activeHeapSize > 0 ? 0 : null,
      lastActiveIndex: activeHeapSize > 0 ? activeHeapSize - 1 : null,
      lastNonLeafIndex,
      extractionPasses,
      comparisons,
      swaps,
      heapifyCalls,
      heapifyIterations,
      comparison: details.comparison ? Object.freeze({ ...details.comparison }) : null,
      explanation
    }));
  }

  function outranks(a, b) {
    return heapType === "max" ? a > b : a < b;
  }

  function siftDown(start, heapSize, operation) {
    let root = start;
    let stoppedByOrder = false;
    heapifyCalls += 1;
    record("heapify-start", "Begin sift-down at index " + start + " within the active prefix [0, " + (heapSize - 1) + "]. Only that prefix participates.", { currentIndex: root });
    while (2 * root + 1 < heapSize) {
      heapifyIterations += 1;
      let preferredIndex = root;
      const left = 2 * root + 1;
      const right = left + 1;

      comparisons += 1;
      const leftWins = outranks(values[left], values[preferredIndex]);
      record("compare", "Compare " + values[left] + " at left child index " + left + " with " + values[preferredIndex] + " at current index " + preferredIndex + ". " + (leftWins ? "The left child is the stronger heap candidate." : "The current candidate remains at index " + preferredIndex + "."), {
        currentIndex: root,
        comparedIndices: [preferredIndex, left],
        comparison: { indices: [preferredIndex, left], values: [values[preferredIndex], values[left]], result: leftWins ? "left-child" : "current" }
      });
      if (leftWins) preferredIndex = left;

      if (right < heapSize) {
        comparisons += 1;
        const rightWins = outranks(values[right], values[preferredIndex]);
        record("compare", "Compare " + values[right] + " at right child index " + right + " with " + values[preferredIndex] + " at current candidate index " + preferredIndex + ". " + (rightWins ? "The right child becomes the stronger candidate." : "Keep the stronger candidate already selected."), {
          currentIndex: root,
          comparedIndices: [preferredIndex, right],
          comparison: { indices: [preferredIndex, right], values: [values[preferredIndex], values[right]], result: rightWins ? "right-child" : "current" }
        });
        if (rightWins) preferredIndex = right;
      }

      if (preferredIndex === root) {
        record("heapify-stop", values[root] + " at index " + root + " already outranks each existing child. The " + heapType + "-heap edge condition holds, so sift-down stops.", {
          currentIndex: root,
          comparedIndices: [root, left, ...(right < heapSize ? [right] : [])]
        });
        stoppedByOrder = true;
        break;
      }

      [values[root], values[preferredIndex]] = [values[preferredIndex], values[root]];
      swaps += 1;
      record("sift-swap", "Swap " + values[preferredIndex] + " at index " + preferredIndex + " with " + values[root] + " at index " + root + ". The " + (operation === "build" ? "subtree" : "active heap") + " moves toward " + heapType + "-heap order.", {
        currentIndex: preferredIndex,
        swappedIndices: [root, preferredIndex]
      });
      root = preferredIndex;
    }
    if (!stoppedByOrder) record("heapify-stop", "Index " + root + " has no child inside the active heap. Sift-down is complete.", { currentIndex: root });
    record(operation === "build" ? "subtree-restored" : "heap-restored", operation === "build"
      ? "The subtree rooted at index " + start + " now satisfies " + heapType + "-heap order."
      : "The active prefix [0, " + (heapSize - 1) + "] again satisfies " + heapType + "-heap order; the sorted suffix remains untouched.", { currentIndex: start });
  }

  record("initial", values.length
    ? "Original input. It is not yet a heap, so the tree is not shown as an active heap. " + (direction === "ascending" ? "The goal is ascending order; a max heap will place each largest remaining value at the right edge." : "The goal is descending order; a min heap will place each smallest remaining value at the right edge.")
    : "The input is empty. There are no values to arrange; Heap Sort can complete without heap construction or extraction.");

  activeHeapSize = values.length;
  record("build-start", "Build a " + heapType + " heap bottom-up. The last non-leaf index is floor(n / 2) − 1 = " + lastNonLeafIndex + ". Leaves already satisfy heap order, so process internal nodes right-to-left.");
  for (let root = lastNonLeafIndex; root >= 0; root -= 1) {
    record("build-node", "Repair the subtree rooted at index " + root + ". Its child indices are " + (2 * root + 1) + " and " + (2 * root + 2) + " when those positions exist.", { currentIndex: root });
    siftDown(root, values.length, "build");
  }
  record("heap-built", values.length
    ? "Bottom-up construction is complete. The root now holds the " + (heapType === "max" ? "largest" : "smallest") + " value in the active array."
    : "Bottom-up construction has no nodes to process; the empty array is ready.", { currentIndex: values.length ? 0 : null });

  for (let end = values.length - 1; end > 0; end -= 1) {
    const passNumber = extractionPasses + 1;
    record("extract-root", "Extraction pass " + passNumber + ": the root " + values[0] + " is the " + (heapType === "max" ? "largest" : "smallest") + " value in the active heap. For " + direction + " output, place that extreme at the last active index " + end + ".", { currentIndex: 0 });
    [values[0], values[end]] = [values[end], values[0]];
    swaps += 1;
    activeHeapSize = end;
    record("root-to-sorted", "Swap the root with index " + end + ". The extracted value " + values[end] + " is now in its final " + direction + " position; reduce the active heap size to " + activeHeapSize + ". The sorted suffix is never heapified again.", {
      currentIndex: 0,
      swappedIndices: [0, end]
    });
    if (activeHeapSize > 1) siftDown(0, activeHeapSize, "sort");
    else record("single-active", "One value remains in the active prefix. A one-node heap already satisfies heap order, and the fixed suffix contains the other " + direction + " values.", { currentIndex: 0 });
    extractionPasses += 1;
    record("pass-complete", "Extraction pass " + extractionPasses + " is complete. Active heap: " + activeHeapSize + " value(s); sorted suffix: " + (values.length - activeHeapSize) + " value(s).", { currentIndex: activeHeapSize ? 0 : null });
  }

  activeHeapSize = 0;
  record("complete", values.length
    ? "Heap Sort is complete. Every value is in " + direction + " order. Bottom-up construction took linear work; the " + extractionPasses + " root extractions and sift-down repairs give O(n log n) total time. This iterative algorithm is in-place, uses O(1) auxiliary space, and is not stable."
    : "Heap Sort is complete: the empty array is already sorted. The algorithm is iterative, in-place, and not stable; its general worst-case time is O(n log n) with O(1) auxiliary space.", { currentIndex: null });

  return Object.freeze({
    direction,
    heapType,
    input: Object.freeze(input.slice()),
    output: Object.freeze(values.slice()),
    lastNonLeafIndex,
    steps: Object.freeze(steps),
    stats: Object.freeze({ comparisons, swaps, heapifyCalls, heapifyIterations, extractionPasses })
  });
}

const api = { MAX_ARRAY_SIZE, validate, isHeap, sortTrace };
if (typeof globalThis !== "undefined") globalThis.HeapwiseHeapSortCore = api;
if (typeof module === "object" && module.exports) module.exports = api;
})();
