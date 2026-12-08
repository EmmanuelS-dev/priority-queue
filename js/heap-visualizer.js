(() => {
const core = window.HeapwiseHeapCore;
const DEFAULT_CAPACITY = 31;
const MAX_CAPACITY = 127;
const sample = [42, 25, 35, 11, 18, 29, 8];
let instanceSequence = 0;

function render() {
  return `
<section class="heap-lab" aria-labelledby="heap-lab-title">
  <header class="heap-lab-header">
    <div><div class="welcome-kicker">INTERACTIVE LABORATORY · LAB 01</div><h1 id="heap-lab-title">Binary Heap Visualizer</h1><p>Insert and extract values one recorded step at a time. The array is the source of truth; the tree is drawn from its indices.</p></div>
    <div class="heap-lab-summary"><div><span>HEAP TYPE</span><strong data-heap-type-label>Max Heap</strong></div><div><span>HEAP SIZE</span><strong><b data-heap-size>7</b><i> / </i><b data-heap-capacity>31</b></strong></div><div><span>ROOT</span><strong data-heap-root>42</strong></div></div>
  </header>
  <fieldset class="heap-type-switch"><legend>Choose the ordering property</legend>
    <label><input type="radio" name="heap-type" value="max" checked><span><strong>Max Heap</strong><small>Largest value at root</small></span></label>
    <label><input type="radio" name="heap-type" value="min"><span><strong>Min Heap</strong><small>Smallest value at root</small></span></label><p class="heap-rule" data-heap-rule>Parent ≥ child. The root is the maximum.</p>
  </fieldset>
  <div class="heap-lab-layout">
    <div class="heap-visual-column">
      <section class="heap-visual-panel" aria-labelledby="heap-tree-title"><header class="heap-panel-heading"><div><span class="eyebrow">STRUCTURE · COMPLETE BINARY TREE</span><h2 id="heap-tree-title">Tree view</h2></div><span class="heap-step-chip" data-tree-state>Ready</span></header><div class="heap-tree-viewport" data-heap-tree tabindex="0" role="region" aria-label="Scrollable binary heap tree"></div><div class="heap-legend" aria-label="Tree highlight key"><span><i class="legend-root"></i>Root</span><span><i class="legend-compare"></i>Compared</span><span><i class="legend-swap"></i>Swapped</span></div></section>
      <section class="heap-visual-panel heap-array-panel" aria-labelledby="heap-array-title"><header class="heap-panel-heading"><div><span class="eyebrow">CANONICAL STORAGE · ZERO-INDEXED</span><h2 id="heap-array-title">Array view</h2></div><span class="heap-step-chip" data-array-state></span></header><div class="heap-array-scroll" data-heap-array tabindex="0" role="region" aria-label="Scrollable heap array"></div></section>
      <section class="heap-execution-panel" aria-labelledby="heap-execution-title"><header class="heap-panel-heading"><div><span class="eyebrow">DETERMINISTIC TRACE</span><h2 id="heap-execution-title">Execution controls</h2></div><span class="heap-step-chip" data-step-count>No operation</span></header>
        <div class="heap-playback"><button class="button button-secondary" type="button" data-action="previous" disabled>← Previous</button><button class="button button-primary" type="button" data-action="play" disabled>▶ Play</button><button class="button button-secondary" type="button" data-action="pause" disabled>Ⅱ Pause</button><button class="button button-secondary" type="button" data-action="next" disabled>Next →</button><button class="button button-quiet" type="button" data-action="reset" disabled>Reset operation</button></div>
        <label class="heap-speed-control" for="heap-speed"><span>Playback speed</span><input id="heap-speed" type="range" min="250" max="1500" step="250" value="750"><output data-speed-output for="heap-speed">750 ms / step</output></label><p class="heap-feedback" data-lab-feedback role="status" aria-live="polite">Ready. The displayed sample is a valid max heap.</p>
      </section>
    </div>
    <aside class="heap-control-column" aria-label="Heap operations and step explanation">
      <section class="heap-operation-panel" aria-labelledby="heap-operations-title"><span class="eyebrow">OPERATE ON THE HEAP</span><h2 id="heap-operations-title">Choose an operation</h2><label class="heap-input-label" for="heap-value">Integer to insert</label><div class="heap-insert-row"><input id="heap-value" type="number" step="1" inputmode="numeric" placeholder="e.g. −12"><button class="button button-primary" type="button" data-action="insert">Insert</button></div>
        <div class="heap-operation-buttons"><button class="button button-secondary" type="button" data-action="extract">Extract root</button><button class="button button-secondary" type="button" data-action="peek">Peek</button><button class="button button-quiet" type="button" data-action="clear">Clear heap</button><button class="button button-quiet" type="button" data-action="random">Generate random heap</button></div>
        <label class="heap-capacity-control" for="heap-capacity"><span>Maximum capacity</span><input id="heap-capacity" type="number" min="1" max="127" step="1" value="31"><small>Choose 1–127 values. Capacity is allocated space; size counts occupied positions.</small></label>
        <a class="text-link heap-module-link" href="#lesson-06">Review heap properties in Module 06 →</a><a class="text-link heap-module-link" href="#lesson-07">Review insertion and extraction in Module 07 →</a>
      </section>
      <section class="heap-explanation-panel" aria-labelledby="heap-explanation-title"><span class="eyebrow">WHY THIS STEP?</span><h2 id="heap-explanation-title">Algorithm explanation</h2><p class="heap-current-operation"><span>Current operation</span><strong data-current-operation>Ready</strong></p><p class="heap-step-explanation" data-step-explanation aria-live="polite">A heap is a complete binary tree whose parents obey one ordering rule.</p>
        <dl class="heap-step-facts"><div><dt>Current indices</dt><dd data-current-indices>—</dd></div><div><dt>Comparison</dt><dd data-current-comparison>—</dd></div><div><dt>Comparisons so far</dt><dd data-comparison-count>0</dd></div><div><dt>Swaps so far</dt><dd data-swap-count>0</dd></div></dl>
        <div class="heap-property-note"><strong>Property being maintained</strong><p data-property-note></p></div>
        <div class="heap-complexity"><span class="eyebrow">COST OF THIS ALGORITHM</span><dl><div><dt>Operation</dt><dd data-complexity-operation>—</dd></div><div><dt>Time</dt><dd data-complexity-time>—</dd></div><div><dt>Auxiliary space</dt><dd data-complexity-space>—</dd></div></dl><p>Algorithm workspace excludes recorded snapshots, which are kept so you can step backward.</p></div>
      </section>
    </aside>
  </div>
  <section class="heap-history-panel" aria-labelledby="heap-history-title"><header class="heap-panel-heading"><div><span class="eyebrow">SESSION LOG</span><h2 id="heap-history-title">Operation history</h2></div><span class="heap-step-chip" data-history-count>0 operations</span></header><div class="heap-history-scroll"><table class="heap-history-table"><thead><tr><th>Operation</th><th>Element</th><th>Comparisons</th><th>Swaps</th><th>Final heap</th></tr></thead><tbody data-history-rows><tr><td colspan="5">No completed operations yet.</td></tr></tbody></table></div></section>
</section>`;
}

function esc(value) { return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"); }
function slot(i) { const level = Math.floor(Math.log2(i + 1)); return { level, offset: i - (2 ** level - 1) }; }

function drawTree(step) {
  const values = step.array;
  if (!values.length) return '<p class="heap-empty-message">Heap is empty. Insert a value to create the root.</p>';
  const last = Math.floor(Math.log2(values.length)), width = Math.max(680, 82 * 2 ** last), height = 64 + 82 * (last + 1), radius = 23;
  const pts = values.map((_, i) => { const p = slot(i); return { x: (p.offset + 0.5) * width / (2 ** p.level), y: 34 + p.level * 82 }; });
  const swaps = new Set(step.highlights.swap), comparisons = new Set(step.highlights.compare), actives = new Set(step.highlights.active);
  const lines = values.map((_, i) => {
    if (!i) return "";
    const p = core.parentIndex(i), a = pts[p], b = pts[i];
    const highlight = (swaps.has(i) && swaps.has(p)) || (comparisons.has(i) && comparisons.has(p));
    return `<line class="heap-tree-edge ${highlight ? "is-highlighted" : ""}" x1="${a.x}" y1="${a.y + radius}" x2="${b.x}" y2="${b.y - radius}"/>`;
  }).join("");
  const nodes = values.map((v, i) => {
    const p = pts[i], classes = ["heap-tree-node", i === 0 && step.highlights.root ? "is-root" : "", actives.has(i) ? "is-active" : "", comparisons.has(i) ? "is-compare" : "", swaps.has(i) ? "is-swap" : ""].filter(Boolean).join(" ");
    return `<g class="${classes}"><title>Value ${v} at index ${i}</title><circle cx="${p.x}" cy="${p.y}" r="${radius}"/><text class="heap-node-value" x="${p.x}" y="${p.y}">${v}</text><text class="heap-node-index" x="${p.x}" y="${p.y + 37}">i=${i}</text></g>`;
  }).join("");
  return `<svg class="heap-tree-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${values.length}-value ${step.type} heap tree; node indices correspond to the array.">${lines}${nodes}</svg>`;
}

function drawArray(step, capacity) {
  if (!step.array.length) return '<p class="heap-empty-message">No occupied array positions.</p>';
  const active = new Set(step.highlights.active), compared = new Set(step.highlights.compare), swaps = new Set(step.highlights.swap);
  const cells = step.array.map((value, i) => {
    const classes = ["heap-array-cell", i === 0 && step.highlights.root ? "is-root" : "", active.has(i) ? "is-active" : "", compared.has(i) ? "is-compare" : "", swaps.has(i) ? "is-swap" : ""].filter(Boolean).join(" ");
    return `<span class="${classes}" aria-label="Index ${i}, value ${value}"><small>${i}</small><b>${value}</b></span>`;
  }).join("");
  return `<div class="heap-array-cells">${cells}</div><p class="heap-array-capacity">${step.array.length} occupied of ${capacity} positions · empty capacity is outside the heap.</p>`;
}

const names = { ready: "Ready", insert: "Insert", extract: "Extract root", peek: "Peek", clear: "Clear heap", build: "Build heap", rebuild: "Rebuild heap", random: "Generate random heap" };
const costs = { insert: ["O(log n) worst case", "O(1), iterative sift-up"], extract: ["O(log n) worst case", "O(1), iterative sift-down"], peek: ["O(1)", "O(1)"], clear: ["O(n) displayed values", "O(1) algorithm workspace"], build: ["O(n), bottom-up", "O(1) algorithm workspace"], rebuild: ["O(n), bottom-up", "O(1) algorithm workspace"], random: ["O(n), bottom-up build", "O(1) algorithm workspace"] };
function drawHistory(history) {
  if (!history.length) return '<tr><td colspan="5">No completed operations yet.</td></tr>';
  return history.map((x) => `<tr><td>${esc(x.operation)}</td><td>${esc(x.element)}</td><td>${x.comparisons}</td><td>${x.swaps}</td><td><code>[${x.array.join(", ")}]</code></td></tr>`).join("");
}

function initialize(root) {
  const lab = root.querySelector(".heap-lab");
  if (!lab) return;
  const state = { type: "max", values: sample.slice(), capacity: DEFAULT_CAPACITY, timeline: null, cursor: 0, origin: null, history: [], timer: null, sequence: 0 };
  const $ = (s) => lab.querySelector(s), feedback = $('[data-lab-feedback]');
  function message(text, error = false) { feedback.textContent = text; feedback.classList.toggle("is-error", error); }
  function stepNow() {
    return state.timeline ? state.timeline.steps[state.cursor] : { operation: "ready", phase: "ready", type: state.type, array: state.values.slice(), highlights: { active: state.values.length ? [0] : [], compare: [], swap: [], root: true }, indices: [], comparison: null, explanation: "The tree is drawn from the array. Choose an operation to inspect its comparisons and swaps.", comparisons: 0, swaps: 0 };
  }
  function pause() { if (state.timer !== null) clearInterval(state.timer); state.timer = null; }

  function draw() {
    const s = stepNow(), activeTrace = Boolean(state.timeline && state.cursor < state.timeline.steps.length - 1);
    $('[data-heap-tree]').innerHTML = drawTree(s);
    $('[data-heap-array]').innerHTML = drawArray(s, state.capacity);
    $('[data-heap-type-label]').textContent = s.type === "max" ? "Max Heap" : "Min Heap";
    $('[data-heap-size]').textContent = s.array.length;
    $('[data-heap-capacity]').textContent = state.capacity;
    $('[data-heap-root]').textContent = s.array.length ? s.array[0] : "—";
    $('[data-heap-rule]').textContent = s.type === "max" ? "Max Heap · parent ≥ child. Root is maximum." : "Min Heap · parent ≤ child. Root is minimum.";
    const selectedType = state.timeline?.operation === "rebuild" ? state.timeline.type : s.type;
    lab.querySelectorAll('input[name="heap-type"]').forEach((input) => { input.checked = input.value === selectedType; input.disabled = activeTrace; });
    const actionText = names[s.operation] || "Ready";
    $('[data-current-operation]').textContent = actionText;
    $('[data-step-explanation]').textContent = s.explanation;
    $('[data-current-indices]').textContent = s.indices.length ? s.indices.join(", ") : "—";
    $('[data-current-comparison]').textContent = s.comparison ? s.comparison.indices.map((i, k) => "A[" + i + "]=" + s.comparison.values[k]).join(" ↔ ") : "—";
    $('[data-comparison-count]').textContent = s.comparisons;
    $('[data-swap-count]').textContent = s.swaps;
    $('[data-property-note]').textContent = s.phase === "ready" ? "Structural: complete shape, filled in level order. Ordering: every parent " + (s.type === "max" ? "≥" : "≤") + " its children." : "This step maintains " + (s.type === "max" ? "max-heap" : "min-heap") + " order while preserving the complete-tree shape.";
    const cost = costs[s.operation] || ["—", "—"];
    $('[data-complexity-operation]').textContent = actionText;
    $('[data-complexity-time]').textContent = cost[0];
    $('[data-complexity-space]').textContent = cost[1];
    $('[data-step-count]').textContent = state.timeline ? "Step " + (state.cursor + 1) + " of " + state.timeline.steps.length : "No operation";
    $('[data-tree-state]').textContent = s.phase === "ready" ? "Ready" : actionText;
    $('[data-array-state]').textContent = s.array.length + " occupied · " + (state.capacity - s.array.length) + " free";
    $('[data-history-count]').textContent = state.history.length + (state.history.length === 1 ? " operation" : " operations");
    $('[data-history-rows]').innerHTML = drawHistory(state.history);
    $("#heap-capacity").value = state.capacity;
    const final = state.timeline && state.cursor === state.timeline.steps.length - 1;
    $('[data-action="previous"]').disabled = !state.timeline || state.cursor === 0;
    $('[data-action="next"]').disabled = !state.timeline || final;
    $('[data-action="play"]').disabled = !state.timeline || final || state.timer !== null;
    $('[data-action="pause"]').disabled = state.timer === null;
    $('[data-action="reset"]').disabled = !state.timeline;
    lab.querySelectorAll('[data-action="insert"],[data-action="extract"],[data-action="peek"],[data-action="clear"],[data-action="random"]').forEach((button) => { button.disabled = activeTrace; });
    $("#heap-value").disabled = activeTrace;
    $("#heap-capacity").disabled = activeTrace;
  }

  function commit() {
    if (!state.timeline || state.cursor !== state.timeline.steps.length - 1 || state.timeline.error) return;
    state.values = state.timeline.finalArray.slice();
    state.type = state.timeline.type;
    if (!state.timeline.logged) {
      const t = state.timeline, op = names[t.operation] || t.operation;
      state.history.unshift({ id: t.id, operation: op, element: String(t.value ?? t.removed ?? "—"), comparisons: t.comparisons, swaps: t.swaps, array: state.values.slice() });
      state.history = state.history.slice(0, 12);
      t.logged = true;
    }
  }

  function begin(trace) {
    if (trace.error) { message(trace.error, true); return; }
    pause();
    state.origin = { values: state.values.slice(), type: state.type };
    state.sequence += 1;
    state.timeline = { ...trace, id: state.sequence, logged: false };
    state.cursor = 0;
    message("Trace recorded. Use Next or Play to advance through these same saved states.");
    draw();
  }

  function next() {
    if (!state.timeline || state.cursor >= state.timeline.steps.length - 1) return false;
    state.cursor += 1;
    if (state.cursor === state.timeline.steps.length - 1) {
      commit();
      message("Operation complete. The final array satisfies the selected heap property.");
    } else {
      state.values = state.origin.values.slice();
      state.type = state.origin.type;
    }
    draw();
    return true;
  }

  function previous() {
    pause();
    if (!state.timeline || state.cursor === 0) return;
    state.cursor -= 1;
    state.values = state.origin.values.slice();
    state.type = state.origin.type;
    draw();
  }

  function reset() {
    pause();
    if (!state.timeline) return;
    if (state.timeline.logged) state.history = state.history.filter((x) => x.id !== state.timeline.id);
    state.values = state.origin.values.slice();
    state.type = state.origin.type;
    state.timeline = null;
    state.cursor = 0;
    message("Operation reset. The heap is back to its pre-operation state.");
    draw();
  }

  function insert() {
    const input = $("#heap-value"), raw = input.value.trim();
    if (!/^-?\d+$/.test(raw)) { message("Enter an integer before inserting.", true); input.focus(); return; }
    const value = Number(raw);
    if (!Number.isSafeInteger(value)) { message("Use a safe integer from −(2^53−1) through 2^53−1.", true); input.focus(); return; }
    try { begin(core.insertTrace(state.values, state.type, value, state.capacity)); if (!state.timeline?.error) input.value = ""; }
    catch (error) { message(error.message, true); }
  }

  function build(type, values, operation, sourceType) {
    try { begin(core.buildTrace(values, type, state.capacity, sourceType, operation)); }
    catch (error) { message(error.message, true); }
  }

  function randomHeap() {
    const count = Math.min(state.capacity, 6 + Math.floor(Math.random() * 6));
    const values = Array.from({ length: count }, () => Math.floor(Math.random() * 101) - 50);
    build(state.type, values, "random", state.type);
    message("Generated values. Step through bottom-up construction to see the heap take shape.");
  }

  function action(name) {
    if (name === "insert") insert();
    else if (name === "extract") { try { begin(core.extractTrace(state.values, state.type, state.capacity)); } catch (error) { message(error.message, true); } }
    else if (name === "peek") { try { begin(core.peekTrace(state.values, state.type, state.capacity)); } catch (error) { message(error.message, true); } }
    else if (name === "clear") { try { begin(core.clearTrace(state.values, state.type, state.capacity)); } catch (error) { message(error.message, true); } }
    else if (name === "random") randomHeap();
    else if (name === "next") next();
    else if (name === "previous") previous();
    else if (name === "reset") reset();
    else if (name === "pause") { pause(); draw(); message("Playback paused. Continue with Next or Play."); }
    else if (name === "play") {
      if (!state.timeline || state.cursor >= state.timeline.steps.length - 1) return;
      pause();
      state.timer = window.setInterval(() => {
        if (!next() || state.cursor >= state.timeline.steps.length - 1) { pause(); draw(); }
      }, Number($("#heap-speed").value));
      draw();
    }
  }

  lab.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (button && lab.contains(button)) action(button.dataset.action);
  });
  lab.addEventListener("change", (event) => {
    if (event.target.matches('input[name="heap-type"]')) {
      const nextType = event.target.value;
      if (nextType !== state.type) build(nextType, state.values.slice(), "rebuild", state.type);
    }
    if (event.target.matches("#heap-capacity")) {
      const capacity = Number(event.target.value);
      if (!Number.isInteger(capacity) || capacity < 1 || capacity > MAX_CAPACITY || capacity < state.values.length) {
        message("Capacity must be 1–" + MAX_CAPACITY + " and cannot be below current size " + state.values.length + ".", true);
        event.target.value = state.capacity;
        return;
      }
      state.capacity = capacity;
      message("Capacity set to " + capacity + "; current heap size is unchanged.");
      draw();
    }
  });
  lab.addEventListener("input", (event) => {
    if (event.target.matches("#heap-speed")) {
      $('[data-speed-output]').textContent = event.target.value + " ms / step";
      if (state.timer !== null) { pause(); action("play"); }
    }
  });
  lab.addEventListener("keydown", (event) => {
    if (event.target.matches("#heap-value") && event.key === "Enter") { event.preventDefault(); insert(); }
  });
  draw();
}

window.HeapwiseHeapVisualizer = { render, initialize };
})();
