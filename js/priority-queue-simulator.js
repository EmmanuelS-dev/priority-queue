(() => {
const core = globalThis.HeapwisePriorityQueueCore;
const heapCore = globalThis.HeapwiseHeapCore;
const DEFAULT_CAPACITY = 12;
const MAX_CAPACITY = 64;
const examples = [
  { value: "Task A", priority: 5 }, { value: "Task B", priority: 9 },
  { value: "Task C", priority: 5 }, { value: "Task D", priority: 2 },
  { value: "Task E", priority: 9 }
];
function esc(value) { return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"); }
function render() {
  return `<section class="pq-lab" aria-labelledby="pq-lab-title">
  <header class="pq-lab-header"><div><div class="welcome-kicker">INTERACTIVE LABORATORY · LAB 02</div><h1 id="pq-lab-title">Priority Queue Simulator</h1><p>Run the same priority-based queue operations through an unsorted array, a sorted array, and a binary heap. Compare what each structure stores and the work each operation performs.</p></div>
    <div class="pq-lab-summary"><div><span>ELEMENTS</span><strong data-pq-size>0</strong></div><div><span>CAPACITY</span><strong><b data-pq-capacity>12</b></strong></div><label><span>QUEUE ORDER</span><select data-pq-mode aria-label="Priority queue ordering"><option value="max">Max · larger first</option><option value="min">Min · smaller first</option></select></label></div>
  </header>
  <p class="pq-stability-note"><strong>Stable ties:</strong> when priorities are equal, the earlier insertion is extracted first in all three implementations. Value and priority are separate fields.</p>
  <div class="pq-entry-row"><section class="pq-entry-panel" aria-labelledby="pq-entry-title"><div class="pq-panel-title"><span class="eyebrow">ADD AN ELEMENT</span><h2 id="pq-entry-title">Value and priority</h2></div><div class="pq-inputs"><label>Value<input data-pq-value type="text" maxlength="32" placeholder="e.g. Task A"></label><label>Priority<input data-pq-priority type="number" step="any" placeholder="e.g. 5"></label><button class="button button-primary" type="button" data-pq-action="insert">Insert</button></div><div class="pq-entry-footer"><button class="text-link" type="button" data-pq-action="example">Load stable-tie example</button><label class="pq-capacity"><span>Maximum capacity</span><input data-pq-capacity-input type="number" min="1" max="64" value="12"></label></div></section>
    <section class="pq-command-panel" aria-label="Priority queue operations"><span class="eyebrow">APPLY TO ALL THREE</span><div class="pq-command-buttons"><button class="button button-secondary" type="button" data-pq-action="peek">Peek next</button><button class="button button-secondary" type="button" data-pq-action="extract">Extract next</button><button class="button button-quiet" type="button" data-pq-action="empty">Is empty?</button><button class="button button-quiet" type="button" data-pq-action="full">Is full?</button><button class="button button-quiet" type="button" data-pq-action="clear">Clear all</button></div><p data-pq-feedback role="status" aria-live="polite">Ready. Insert values and priorities to compare the three implementations.</p></section></div>
  <div class="pq-comparison-heading"><div><span class="eyebrow">SAME ABSTRACT DATA TYPE · THREE REPRESENTATIONS</span><h2>Inspect each internal structure</h2></div><p>For a sorted array, the next item is at the <strong>right end</strong>. This keeps extraction constant-time while keeping equal-priority arrivals stable.</p></div>
  <div class="pq-implementations">
    <section class="pq-implementation" aria-labelledby="pq-unsorted-title"><header><span class="pq-implementation-number">01</span><div><span class="eyebrow">ARRAY · ARRIVAL ORDER</span><h3 id="pq-unsorted-title">Unsorted Array</h3></div></header><p class="pq-implementation-explainer">Append on insert. Search for the next item when peeking or extracting.</p><div class="pq-array-view" data-pq-unsorted aria-label="Unsorted priority queue array"></div><div class="pq-candidate" data-pq-candidate="unsorted"></div><dl class="pq-cost-list"><div><dt>Insert</dt><dd data-pq-cost="unsorted-insert">O(1) amortized</dd></div><div><dt>Peek</dt><dd data-pq-cost="unsorted-peek">O(n)</dd></div><div><dt>Extract</dt><dd data-pq-cost="unsorted-extract">O(n)</dd></div></dl><div class="pq-work" data-pq-work="unsorted">No operation yet.</div></section>
    <section class="pq-implementation" aria-labelledby="pq-sorted-title"><header><span class="pq-implementation-number">02</span><div><span class="eyebrow">ARRAY · SORTED BY QUEUE ORDER</span><h3 id="pq-sorted-title">Sorted Array</h3></div></header><p class="pq-implementation-explainer">Insert at the right position and shift values. Extract from the right end.</p><div class="pq-array-view" data-pq-sorted aria-label="Sorted priority queue array"></div><div class="pq-candidate" data-pq-candidate="sorted"></div><dl class="pq-cost-list"><div><dt>Insert</dt><dd data-pq-cost="sorted-insert">O(n)</dd></div><div><dt>Peek</dt><dd data-pq-cost="sorted-peek">O(1)</dd></div><div><dt>Extract</dt><dd data-pq-cost="sorted-extract">O(1), from array end</dd></div></dl><div class="pq-work" data-pq-work="sorted">No operation yet.</div></section>
    <section class="pq-implementation pq-heap-implementation" aria-labelledby="pq-heap-title"><header><span class="pq-implementation-number">03</span><div><span class="eyebrow">COMPLETE BINARY TREE · ARRAY</span><h3 id="pq-heap-title">Binary Heap</h3></div></header><p class="pq-implementation-explainer">The root is the next item. Sift up or down to restore heap order.</p><div class="pq-tree-viewport" data-pq-tree tabindex="0" role="region" aria-label="Priority queue binary heap tree"></div><div class="pq-array-view pq-heap-array" data-pq-heap aria-label="Binary heap priority queue array"></div><div class="pq-candidate" data-pq-candidate="heap"></div><dl class="pq-cost-list"><div><dt>Insert</dt><dd data-pq-cost="heap-insert">O(log n)</dd></div><div><dt>Peek</dt><dd data-pq-cost="heap-peek">O(1)</dd></div><div><dt>Extract</dt><dd data-pq-cost="heap-extract">O(log n)</dd></div></dl><div class="pq-work" data-pq-work="heap">No operation yet.</div><details class="pq-heap-trace"><summary>Inspect heapify trace</summary><ol data-pq-heap-steps><li>Heap comparisons and swaps will appear here after an operation.</li></ol></details></section>
  </div>
  <p class="pq-complexity-assumption">Complexity assumes a bounded array with available capacity and an array-backed binary heap. Unsorted insertion is O(1) amortized; its extraction uses a scan and preserves remaining arrival order. Sorted-array extraction removes from the chosen end without shifting. Heap operations use the heap-order property and a complete-tree shape.</p>
  <section class="pq-history" aria-labelledby="pq-history-title"><header><div><span class="eyebrow">SESSION TRACE</span><h2 id="pq-history-title">Operation history</h2></div><span data-pq-history-count>0 operations</span></header><div class="pq-history-scroll"><table><thead><tr><th>Operation</th><th>Element</th><th>Unsorted work</th><th>Sorted work</th><th>Heap work</th></tr></thead><tbody data-pq-history><tr><td colspan="5">No operations yet.</td></tr></tbody></table></div></section>
  <footer class="pq-lab-footer"><p>Continue in <a class="text-link" href="#lesson-05">Module 05 · Priority Queues</a> for array-based implementations and in <a class="text-link" href="#lesson-06">Module 06 · Heap Data Structures</a> for heap order and array indexing.</p></footer>
  </section>`;
}
function itemCard(item, index, highlight) {
  return `<span class="pq-item ${highlight ? "is-candidate" : ""}" aria-label="${esc(item.id)}, ${esc(item.value)}, priority ${item.priority}, insertion ${item.sequence}"><small><b>${esc(item.id)}</b><i>i=${index}</i></small><strong>${esc(item.value)}</strong><em>priority ${item.priority}</em><sup>arrival ${item.sequence}</sup></span>`;
}
function treeSvg(items, type, activeId) {
  if (!items.length) return '<p class="pq-empty">Heap is empty. Insert an item to create its root.</p>';
  const lastLevel = Math.floor(Math.log2(items.length)), width = Math.max(560, 94 * 2 ** lastLevel), rowHeight = 112, height = 56 + rowHeight * (lastLevel + 1);
  const points = items.map((_, i) => { const level = Math.floor(Math.log2(i + 1)), offset = i - (2 ** level - 1); return { x: (offset + 0.5) * width / 2 ** level, y: 32 + level * rowHeight }; });
  const edges = items.map((_, i) => i ? `<line class="pq-tree-edge" x1="${points[heapCore.parentIndex(i)].x}" y1="${points[heapCore.parentIndex(i)].y + 23}" x2="${points[i].x}" y2="${points[i].y - 23}"/>` : "").join("");
  const nodes = items.map((item, i) => `<g class="pq-tree-node ${i === 0 ? "is-root" : ""} ${item.id === activeId ? "is-candidate" : ""}"><title>${esc(item.value)}, priority ${item.priority}, at heap index ${i}, inserted ${item.sequence}</title><circle cx="${points[i].x}" cy="${points[i].y}" r="23"/><text class="pq-tree-priority" x="${points[i].x}" y="${points[i].y}">${item.priority}</text><text class="pq-tree-index" x="${points[i].x}" y="${points[i].y + 38}">i=${i}</text><text class="pq-tree-value" x="${points[i].x}" y="${points[i].y + 56}">${esc(item.id)} · ${esc(item.value.slice(0, 14))}</text></g>`).join("");
  return `<svg class="pq-tree-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${items.length}-item ${type} priority heap. Each node shows priority, index, and item label.">${edges}${nodes}</svg>`;
}
function renderItems(items, type, extractionId, candidateId, capacity, isHeapView = false) {
  if (!items.length) return '<p class="pq-empty">Queue is empty.</p>';
  const cells = items.map((item, index) => itemCard(item, index, item.id === candidateId || item.id === extractionId)).join("");
  const endpoint = isHeapView ? '<small class="pq-array-end-note">Root · index 0</small>' : `<small class="pq-array-end-note">Next out · index ${items.length - 1} →</small>`;
  return `<div class="pq-array-items">${cells}</div><div class="pq-array-meta">${isHeapView ? "Heap-order array · root at index 0" : "Farthest item at left"} · ${items.length} of ${capacity} slots ${endpoint}</div>`;
}
function initialize(root) {
  const lab = root.querySelector(".pq-lab"); if (!lab) return;
  let state = core.createState("max", DEFAULT_CAPACITY), history = [], selectedId = "", lastOperation = "";
  const $ = (selector) => lab.querySelector(selector), feedback = $("[data-pq-feedback]");
  const costs = { "unsorted-insert": "O(1) amortized", "unsorted-peek": "O(n)", "unsorted-extract": "O(n)", "sorted-insert": "O(n)", "sorted-peek": "O(1)", "sorted-extract": "O(1), from array end", "heap-insert": "O(log n)", "heap-peek": "O(1)", "heap-extract": "O(log n)" };
  function say(text, error = false) { feedback.textContent = text; feedback.classList.toggle("is-error", error); }
  function historyRow(operation, value, metrics) {
    const describe = (name) => { const m = metrics[name]; return `cmp ${m.comparisons} · shifts ${m.shifts} · swaps ${m.swaps}`; };
    history.unshift({ operation, value, unsorted: describe("unsorted"), sorted: describe("sorted"), heap: describe("heap") }); history = history.slice(0, 10);
    $("[data-pq-history-count]").textContent = history.length + (history.length === 1 ? " operation" : " operations");
    $("[data-pq-history]").innerHTML = history.map((entry) => `<tr><td>${esc(entry.operation)}</td><td>${esc(entry.value)}</td><td>${entry.unsorted}</td><td>${entry.sorted}</td><td>${entry.heap}</td></tr>`).join("");
  }
  function draw(metrics = null) {
    $("[data-pq-size]").textContent = state.unsorted.length; $("[data-pq-capacity]").textContent = state.capacity;
    $("[data-pq-capacity-input]").value = state.capacity;
    $("[data-pq-mode]").value = state.type;
    $("[data-pq-unsorted]").innerHTML = renderItems(state.unsorted, state.type, "", selectedId, state.capacity);
    $("[data-pq-sorted]").innerHTML = renderItems(state.sorted, state.type, "", selectedId, state.capacity);
    $("[data-pq-heap]").innerHTML = renderItems(state.heap, state.type, "", selectedId, state.capacity, true);
    $("[data-pq-tree]").innerHTML = treeSvg(state.heap, state.type, selectedId);
    const bestUnsorted = state.unsorted.length ? core.locateBest(state.unsorted, state.type).index : -1;
    const candidates = { unsorted: state.unsorted.find((x) => x.id === selectedId) || (bestUnsorted >= 0 ? state.unsorted[bestUnsorted] : null), sorted: state.sorted.at(-1), heap: state.heap[0] };
    for (const key of ["unsorted", "sorted", "heap"]) $(`[data-pq-candidate="${key}"]`).innerHTML = candidates[key] ? `<span>Current extraction candidate</span><strong>${esc(candidates[key].value)}</strong><small>priority ${candidates[key].priority} · ${esc(candidates[key].id)}</small>` : '<span>No extraction candidate</span>';
    for (const key of Object.keys(costs)) $(`[data-pq-cost="${key}"]`).textContent = costs[key];
    for (const name of ["unsorted", "sorted", "heap"]) {
      const cost = metrics?.[name];
      $(`[data-pq-work="${name}"]`).innerHTML = cost ? `<strong>${esc(lastOperation)}</strong><p>${esc(cost.action)}</p><small>${cost.comparisons} comparisons · ${cost.shifts} shifts · ${cost.swaps} swaps</small>` : "No operation yet.";
    }
    const trace = metrics?.heap?.trace?.steps || [];
    $("[data-pq-heap-steps]").innerHTML = trace.length ? trace.map((step) => `<li><span>${esc(step.phase)}</span> ${esc(step.explanation)}</li>`).join("") : '<li>Heap comparisons and swaps will appear here after an operation.</li>';
    $("[data-pq-action='insert']").disabled = state.unsorted.length >= state.capacity;
    $("[data-pq-action='example']").disabled = state.unsorted.length >= state.capacity;
    const lang = document.documentElement.lang || "en"; if (lang !== "en") lab.setAttribute("lang", "en");
  }
  function record(operation, value, result) {
    lastOperation = operation;
    if (result.error) { say(result.error, true); draw(); return false; }
    state = result.state;
    if (operation === "Peek") selectedId = result.item.id;
    else if (operation !== "Peek") selectedId = "";
    historyRow(operation, value, result.metrics); draw(result.metrics);
    return true;
  }
  function insert(value, priority) {
    const rawValue = value.trim(), rawPriority = Number(priority);
    if (!rawValue) { say("Enter an element value first.", true); $("[data-pq-value]").focus(); return; }
    if (priority === "" || !Number.isFinite(rawPriority)) { say("Enter a finite numeric priority.", true); $("[data-pq-priority]").focus(); return; }
    if (state.unsorted.length >= state.capacity) { say("The queues are full. Increase capacity after clearing the current items.", true); return; }
    const sequence = state.nextSequence, item = { id: "P" + String(sequence).padStart(2, "0"), value: rawValue, priority: rawPriority, sequence };
    const result = core.insert(state, item);
    if (record("Insert", item.value + " (p=" + item.priority + ")", result)) { $("[data-pq-value]").value = ""; $("[data-pq-priority]").value = ""; }
  }
  function setCapacity(target, redraw = true) {
    const capacity = Number(target.value);
    if (!Number.isInteger(capacity) || capacity < 1 || capacity > MAX_CAPACITY || capacity < state.unsorted.length) { say("Capacity must be 1–" + MAX_CAPACITY + " and cannot be below the current number of elements.", true); if (redraw) draw(); return; }
    state.capacity = capacity; $("[data-pq-capacity]").textContent = capacity; say("Capacity is now " + capacity + " slots."); draw();
  }
  function loadExample() {
    if (state.unsorted.length + examples.length > state.capacity) { say("Increase capacity or clear the queues before loading the five-item example.", true); return; }
    let next = state, comparisons = 0, sortedComparisons = 0, shifts = 0, swaps = 0;
    for (const example of examples) {
      const sequence = next.nextSequence, inserted = core.insert(next, { ...example, id: "P" + String(sequence).padStart(2, "0"), sequence });
      next = inserted.state; comparisons += inserted.metrics.heap.comparisons; sortedComparisons += inserted.metrics.sorted.comparisons; shifts += inserted.metrics.sorted.shifts; swaps += inserted.metrics.heap.swaps;
    }
    state = next; selectedId = ""; lastOperation = "Load example";
    const aggregate = { unsorted: { comparisons: 0, shifts: 0, swaps: 0, action: "Append the five example items in arrival order." }, sorted: { comparisons: 0, shifts: 0, swaps: 0, action: "Find five insertion points and shift values to maintain priority order." }, heap: { comparisons: 0, shifts: 0, swaps: 0, action: "Insert five items, applying heapify up after each one." } };
    aggregate.sorted.comparisons = sortedComparisons;
    aggregate.sorted.shifts = shifts;
    aggregate.heap.comparisons = comparisons;
    aggregate.heap.swaps = swaps;
    historyRow("Load example", "5 tasks (ties included)", aggregate); draw(aggregate); say("Loaded Task A–E. Three tasks share priority 5 or 9; compare their stable arrival order.");
  }
  function action(name) {
    if (name === "insert") insert($("[data-pq-value]").value, $("[data-pq-priority]").value);
    else if (name === "example") loadExample();
    else if (name === "peek") { const result = core.peek(state); if (record("Peek", result.item ? result.item.value : "—", result)) say(result.item.value + " is next by priority; all three structures are unchanged."); }
    else if (name === "extract") { const result = core.extract(state); if (record("Extract", result.item ? result.item.value : "—", result)) say("Extracted " + result.item.value + " (priority " + result.item.priority + "). All three implementations selected the same stable next item."); }
    else if (name === "clear") { const result = core.clear(state); record("Clear", result.removed + " items", result); say("Cleared all three representations; the configured capacity remains " + state.capacity + "."); }
    else if (name === "empty") say((state.unsorted.length === 0 ? "IsEmpty: yes. All three queues contain zero elements." : "IsEmpty: no. All three queues contain " + state.unsorted.length + " elements.") + " This check takes O(1) time.");
    else if (name === "full") say((state.unsorted.length === state.capacity ? "IsFull: yes. No more values can be inserted." : "IsFull: no. " + (state.capacity - state.unsorted.length) + " slot(s) remain.") + " This check takes O(1) time.");
  }
  lab.addEventListener("click", (event) => { const button = event.target.closest("[data-pq-action]"); if (button) action(button.dataset.pqAction); });
  lab.addEventListener("change", (event) => {
    if (event.target.matches("[data-pq-mode]")) {
      const result = core.switchType(state, event.target.value); state = result.state; selectedId = ""; lastOperation = "Switch to " + state.type.toUpperCase();
      const metrics = result.metrics; metrics.sorted.comparisons = "n log n"; historyRow("Switch mode", "All elements retained", metrics); draw(metrics);
      say("Rebuilt the sorted array and binary heap for " + state.type + " priority order. Existing elements and their arrival sequence are preserved.");
    }
    if (event.target.matches("[data-pq-capacity-input]")) {
      setCapacity(event.target);
    }
  });
  lab.addEventListener("input", (event) => { if (event.target.matches("[data-pq-capacity-input]")) setCapacity(event.target, false); });
  lab.addEventListener("keydown", (event) => { if (event.target.matches("[data-pq-priority]") && event.key === "Enter") { event.preventDefault(); insert($("[data-pq-value]").value, event.target.value); } });
  draw();
}
window.HeapwisePriorityQueueSimulator = { render, initialize };
})();
