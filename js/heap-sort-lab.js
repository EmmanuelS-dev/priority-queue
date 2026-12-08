(() => {
const core = window.HeapwiseHeapSortCore;
const STARTER = [4, 10, 3, 5, 1, 8, 2, 7];
const examples = {
  standard: STARTER,
  duplicates: [8, -3, 8, 0, -3, 5, 0],
  sorted: [-5, -2, 0, 4, 9, 12],
  reversed: [12, 9, 4, 0, -2, -5],
  single: [42],
  empty: []
};

function render() {
  return `<section class="hs-lab" aria-labelledby="hs-title">
    <header class="hs-header"><div><span class="welcome-kicker">INTERACTIVE LABORATORY · LAB 03</span><h1 id="hs-title">Heap Sort Laboratory</h1><p>Build a heap from an arbitrary array, then watch each extreme move into the sorted suffix. Every view follows one recorded algorithm trace.</p></div>
      <div class="hs-summary"><div><span>DIRECTION</span><strong data-hs-direction>Ascending</strong></div><div><span>HEAP</span><strong data-hs-heap-type>Max Heap</strong></div><div><span>ACTIVE HEAP</span><strong data-hs-active-summary>Not built</strong></div></div>
    </header>
    <div class="hs-toolbar" aria-label="Heap Sort input controls">
      <label class="hs-array-input" for="hs-input"><span>INPUT ARRAY <small>comma or space separated · safe integers · up to ${core.MAX_ARRAY_SIZE}</small></span><textarea id="hs-input" rows="2" spellcheck="false" aria-describedby="hs-feedback">${STARTER.join(", ")}</textarea></label>
      <div class="hs-settings">
        <label for="hs-sort-direction"><span>SORT ORDER</span><select id="hs-sort-direction"><option value="ascending" selected>Ascending · Max Heap</option><option value="descending">Descending · Min Heap</option></select></label>
        <label for="hs-example"><span>LOAD EXAMPLE</span><select id="hs-example"><option value="">Choose an example…</option><option value="standard">Eight values</option><option value="duplicates">Duplicates, zero & negatives</option><option value="sorted">Already sorted</option><option value="reversed">Reverse sorted</option><option value="single">One value</option><option value="empty">Empty array</option></select></label>
      </div>
      <div class="hs-toolbar-actions"><label class="hs-random-size" for="hs-random-size"><span>RANDOM SIZE</span><input id="hs-random-size" type="number" min="0" max="${core.MAX_ARRAY_SIZE}" value="8" inputmode="numeric"></label>
        <button class="button button-secondary" type="button" data-hs-action="random">Generate random</button><button class="button button-primary" type="button" data-hs-action="start">Build heap & sort</button><button class="button button-quiet" type="button" data-hs-action="reset" disabled>Reset trace</button><button class="button button-quiet" type="button" data-hs-action="clear">Clear input</button>
      </div>
    </div>
    <p class="hs-feedback" id="hs-feedback" role="status" aria-live="polite">Ready. Review or edit the example, choose a direction, then build the heap.</p>
    <div class="hs-main-grid">
      <div class="hs-visual-column">
        <section class="hs-panel hs-array-panel" aria-labelledby="hs-array-heading"><header class="hs-panel-heading"><div><span class="eyebrow">CANONICAL ARRAY · ZERO-INDEXED</span><h2 id="hs-array-heading">Array and active boundary</h2></div><span class="hs-phase-chip" data-hs-phase>Ready</span></header><p class="hs-region-labels"><span data-hs-active-label>Input values · heap not built</span><span data-hs-sorted-label>Sorted region · none</span></p><div class="hs-array-scroll" tabindex="0" role="region" aria-label="Scrollable Heap Sort array" data-hs-array></div>
          <div class="hs-legend" aria-label="Array state legend"><span><i class="legend-input"></i>Unbuilt input</span><span><i class="legend-active"></i>Active heap</span><span><i class="legend-root"></i>Heap root</span><span><i class="legend-compare"></i>Compared</span><span><i class="legend-swap"></i>Swapped</span><span><i class="legend-sorted"></i>Sorted suffix</span><span><i class="legend-boundary"></i>Last active index</span></div>
        </section>
        <section class="hs-panel hs-tree-panel" aria-labelledby="hs-tree-heading"><header class="hs-panel-heading"><div><span class="eyebrow">DERIVED FROM THE ACTIVE ARRAY PREFIX</span><h2 id="hs-tree-heading">Heap tree</h2></div><span class="hs-tree-meta" data-hs-tree-meta>Build the heap to see its tree</span></header><div class="hs-tree-scroll" tabindex="0" role="region" aria-label="Scrollable active heap tree" data-hs-tree></div><p class="hs-tree-caption">Only indices below the active heap size are drawn. The sorted suffix is outside the heap.</p></section>
        <section class="hs-panel hs-playback-panel" aria-labelledby="hs-playback-heading"><header class="hs-panel-heading"><div><span class="eyebrow">RECORDED ALGORITHM STATES</span><h2 id="hs-playback-heading">Execution controls</h2></div><span class="hs-step-count" data-hs-step-count>Not started</span></header><div class="hs-playback"><button class="button button-secondary" type="button" data-hs-action="previous" disabled>← Previous</button><button class="button button-primary" type="button" data-hs-action="play" disabled>▶ Play</button><button class="button button-secondary" type="button" data-hs-action="pause" disabled>Ⅱ Pause</button><button class="button button-secondary" type="button" data-hs-action="next" disabled>Next →</button></div><label class="hs-speed" for="hs-speed"><span>Playback speed</span><input id="hs-speed" type="range" min="150" max="1500" step="150" value="750"><output for="hs-speed" data-hs-speed-output>750 ms / step</output></label></section>
      </div>
      <aside class="hs-side-column" aria-label="Step explanation and complexity">
        <section class="hs-panel hs-explanation-panel" aria-labelledby="hs-explanation-heading"><span class="eyebrow">WHY THIS STEP?</span><h2 id="hs-explanation-heading">Algorithm explanation</h2><p class="hs-current-phase"><span>Current phase</span><strong data-hs-current-phase>Ready</strong></p><p class="hs-explanation" data-hs-explanation aria-live="polite">The active prefix will become a max heap for ascending output, or a min heap for descending output.</p><dl class="hs-step-facts"><div><dt>Indices involved</dt><dd data-hs-indices>—</dd></div><div><dt>Comparison</dt><dd data-hs-comparison>—</dd></div><div><dt>Active heap size</dt><dd data-hs-active-size>—</dd></div><div><dt>Sorted suffix</dt><dd data-hs-sorted-size>—</dd></div></dl></section>
        <section class="hs-panel hs-stat-panel" aria-labelledby="hs-stat-heading"><header class="hs-panel-heading"><div><span class="eyebrow">MEASURED FOR THIS TRACE</span><h2 id="hs-stat-heading">Operation statistics</h2></div></header><dl class="hs-stats"><div><dt>Comparisons</dt><dd data-hs-stat="comparisons">0</dd></div><div><dt>Swaps</dt><dd data-hs-stat="swaps">0</dd></div><div><dt>Sift-down calls</dt><dd data-hs-stat="heapifyCalls">0</dd></div><div><dt>Heapify iterations</dt><dd data-hs-stat="heapifyIterations">0</dd></div><div><dt>Extraction passes</dt><dd data-hs-stat="extractionPasses">0</dd></div></dl><p class="hs-theory-note">These counters come from comparisons and swaps actually performed. The general bounds below describe growth with input size; they are not these run's measured counts.</p><div class="hs-complexity"><span class="eyebrow">THEORETICAL COST</span><dl><div><dt>Bottom-up heap construction</dt><dd>O(n)</dd></div><div><dt>Extraction and repair</dt><dd>O(n log n)</dd></div><div><dt>Overall Heap Sort</dt><dd>O(n log n)</dd></div><div><dt>Auxiliary space · iterative</dt><dd>O(1)</dd></div></dl><p>Heap Sort is in-place and not stable. The array is reused; long-distance swaps can change the relative order of equal keys.</p></div></section>
        <details class="hs-panel hs-concepts"><summary>Concept notes and curriculum links</summary><ul><li><strong>Max Heap / Min Heap:</strong> parent values are respectively no smaller / no greater than their children. The root is the current extreme.</li><li><strong>Bottom-up construction:</strong> leaves already satisfy heap order. Start at <code>floor(n / 2) − 1</code>, the last non-leaf index, and sift each internal node down.</li><li><strong>Sift-down:</strong> compare a parent with its existing children, choose the stronger child for the heap type, and swap only if that child outranks the parent.</li><li><strong>Root extraction:</strong> moving the root to the last active index places the current extreme in its final position.</li><li><strong>Active heap vs sorted region:</strong> the heap occupies indices <code>0 … heapSize − 1</code>; the fixed suffix begins at <code>heapSize</code>.</li><li><strong>In-place and unstable:</strong> iterative Heap Sort uses the same array with O(1) extra workspace. A root-to-end swap may reverse equal values.</li></ul><nav aria-label="Related course modules"><a href="#lesson-06">Module 06 · Heaps</a><a href="#lesson-07">Module 07 · Heap operations</a><a href="#lesson-08">Module 08 · Construction</a><a href="#lesson-09">Module 09 · Heap Sort</a><a href="#lesson-10">Module 10 · Complexity</a></nav></details>
      </aside>
    </div>
  </section>`;
}

function escapeHtml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function parseInput(text) {
  const trimmed = text.trim();
  if (!trimmed) return [];
  if (!/^[+-]?\d+(?:(?:\s*,\s*|\s+)[+-]?\d+)*$/.test(trimmed)) {
    throw new TypeError("Use whole numbers separated by commas or spaces. No value was ignored.");
  }
  const values = trimmed.match(/[+-]?\d+/g).map(Number);
  if (!values.every(Number.isSafeInteger)) throw new TypeError("Every value must be a safe integer.");
  if (values.length > core.MAX_ARRAY_SIZE) throw new RangeError("Use at most " + core.MAX_ARRAY_SIZE + " values so the heap tree remains readable.");
  return values;
}

function initialize(host) {
  const lab = host.querySelector(".hs-lab");
  if (!lab) return;
  const $ = (selector) => lab.querySelector(selector);
  const input = $("#hs-input");
  const directionInput = $("#hs-sort-direction");
  const feedback = $("[data-hs-feedback]") || $("#hs-feedback");
  const state = { values: STARTER.slice(), direction: directionInput.value, trace: null, cursor: 0, timer: null, invalid: null, randomError: null, message: "Ready. Review or edit the example, choose a direction, then build the heap." };

  function stopPlayback() {
    if (state.timer !== null) window.clearInterval(state.timer);
    state.timer = null;
  }

  function currentState() {
    if (state.trace) return state.trace.steps[state.cursor];
    return { phase: "ready", direction: state.direction, heapType: state.direction === "ascending" ? "max" : "min", array: state.invalid ? [] : state.values.slice(), activeHeapSize: 0, sortedStart: 0, currentIndex: null, comparedIndices: [], swappedIndices: [], rootIndex: null, lastActiveIndex: null, lastNonLeafIndex: Math.floor(state.values.length / 2) - 1, extractionPasses: 0, comparisons: 0, swaps: 0, heapifyCalls: 0, heapifyIterations: 0, comparison: null, explanation: state.invalid || "Build the heap to create a deterministic sequence. Before construction, input values are not marked as a heap." };
  }

  function renderArray(frame) {
    const items = frame.array.map((value, index) => {
      const sorted = frame.phase === "complete" || (frame.phase !== "ready" && frame.phase !== "initial" && index >= frame.activeHeapSize);
      const classes = ["hs-cell", sorted ? "is-sorted" : frame.phase === "ready" || frame.phase === "initial" ? "is-input" : "is-active"];
      if (frame.rootIndex === index && !sorted) classes.push("is-root");
      if (frame.comparedIndices.includes(index)) classes.push("is-compare");
      if (frame.swappedIndices.includes(index)) classes.push("is-swap");
      if (frame.lastActiveIndex === index && frame.phase !== "complete" && frame.phase !== "ready" && frame.phase !== "initial") classes.push("is-boundary");
      const valueWidth = Math.max(53, String(value).length * 8 + 16);
      return `<div class="${classes.join(" ")}" style="--hs-value-width:${valueWidth}px" aria-label="Index ${index}, value ${value}${sorted ? ", sorted" : ""}" data-array-index="${index}"><small>${index}</small><strong>${value}</strong></div>`;
    }).join("");
    if (!items) return '<p class="hs-empty-array">' + (frame.phase === "ready" ? "Enter values or load an example. The empty array is also a valid input." : "Empty array · no cells to sort") + "</p>";
    return `<div class="hs-array-cells" aria-label="${frame.array.length}-element array">${items}</div>`;
  }

  function renderTree(frame) {
    const size = frame.phase === "ready" || frame.phase === "initial" ? 0 : frame.activeHeapSize;
    if (!size) return `<p class="hs-empty-tree">${frame.phase === "complete" ? "All values are in the sorted region." : frame.array.length ? "The heap tree appears once bottom-up construction begins." : "No active heap nodes."}</p>`;
    const width = 760, levelHeight = 83, nodeRadius = 20;
    const levels = Math.floor(Math.log2(size)) + 1;
    const height = levels * levelHeight + 18;
    const points = Array.from({ length: size }, (_, index) => {
      const level = Math.floor(Math.log2(index + 1));
      const first = (2 ** level) - 1;
      const slot = index - first;
      const x = ((slot + 0.5) / (2 ** level)) * width;
      const y = 28 + level * levelHeight;
      return { index, x, y };
    });
    const edges = points.filter(({ index }) => index > 0).map(({ index, x, y }) => {
      const parent = points[Math.floor((index - 1) / 2)];
      return `<line class="hs-tree-edge" x1="${parent.x}" y1="${parent.y + nodeRadius}" x2="${x}" y2="${y - nodeRadius}"/>`;
    }).join("");
    const nodes = points.map(({ index, x, y }) => {
      const classes = ["hs-tree-node"];
      if (index === 0) classes.push("is-root");
      if (frame.comparedIndices.includes(index)) classes.push("is-compare");
      if (frame.swappedIndices.includes(index)) classes.push("is-swap");
      const exactValue = String(frame.array[index]);
      const visibleValue = exactValue.length > 7 ? exactValue.slice(0, 6) + "…" : exactValue;
      return `<g class="${classes.join(" ")}" aria-label="Index ${index}, value ${exactValue}" data-tree-index="${index}"><title>Index ${index}: ${exactValue}</title><circle cx="${x}" cy="${y}" r="${nodeRadius}"/><text class="hs-tree-value" x="${x}" y="${y + 1}">${visibleValue}</text><text class="hs-tree-index" x="${x}" y="${y + 34}">i=${index}</text></g>`;
    }).join("");
    return `<svg class="hs-tree-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${size}-node ${frame.heapType} heap derived from the active array prefix">${edges}${nodes}</svg>`;
  }

  function update() {
    const frame = currentState();
    const total = state.trace ? state.trace.steps.length : 0;
    $("[data-hs-direction]").textContent = state.direction[0].toUpperCase() + state.direction.slice(1);
    $("[data-hs-heap-type]").textContent = frame.heapType === "max" ? "Max Heap" : "Min Heap";
    $("[data-hs-active-summary]").textContent = frame.phase === "ready" ? "Not built" : frame.activeHeapSize + " / " + frame.array.length;
    $("[data-hs-phase]").textContent = frame.phase.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
    $("[data-hs-array]").innerHTML = renderArray(frame);
    $("[data-hs-tree]").innerHTML = renderTree(frame);
    $("[data-hs-tree-meta]").textContent = frame.phase === "ready" || frame.phase === "initial" ? "No active heap yet" : frame.activeHeapSize + " active node(s)";
    $("[data-hs-active-label]").textContent = frame.phase === "ready" || frame.phase === "initial" ? "Input values · heap not built" : frame.activeHeapSize === 0 ? "Active heap · none" : "Active heap · indices 0–" + (frame.activeHeapSize - 1);
    $("[data-hs-sorted-label]").textContent = frame.phase === "ready" || frame.phase === "initial" || frame.activeHeapSize === frame.array.length ? "Sorted region · none" : "Sorted suffix · indices " + frame.activeHeapSize + "–" + (frame.array.length - 1);
    $("[data-hs-step-count]").textContent = total ? "Step " + (state.cursor + 1) + " / " + total : "Not started";
    $("[data-hs-current-phase]").textContent = frame.phase.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
    $("[data-hs-explanation]").textContent = frame.explanation;
    $("[data-hs-indices]").textContent = frame.comparedIndices.length || frame.swappedIndices.length
      ? "compared [" + frame.comparedIndices.join(", ") + "]" + (frame.swappedIndices.length ? "; swapped [" + frame.swappedIndices.join(", ") + "]" : "")
      : frame.currentIndex === null ? "—" : "current index " + frame.currentIndex;
    $("[data-hs-comparison]").textContent = frame.comparison ? frame.comparison.values.join(" vs ") + " at indices " + frame.comparison.indices.join(" and ") : "—";
    $("[data-hs-active-size]").textContent = frame.phase === "ready" ? "not built" : frame.activeHeapSize + " of " + frame.array.length;
    $("[data-hs-sorted-size]").textContent = frame.phase === "ready" || frame.phase === "initial" ? "0" : frame.array.length - frame.activeHeapSize;
    for (const metric of ["comparisons", "swaps", "heapifyCalls", "heapifyIterations", "extractionPasses"]) $( `[data-hs-stat="${metric}"]`).textContent = frame[metric];
    feedback.textContent = state.message;
    feedback.classList.toggle("is-error", Boolean(state.invalid || state.randomError));
    const atStart = !state.trace || state.cursor === 0;
    const atEnd = !state.trace || state.cursor === total - 1;
    $("[data-hs-action='previous']").disabled = atStart;
    $("[data-hs-action='next']").disabled = atEnd;
    $("[data-hs-action='play']").disabled = atEnd || state.timer !== null;
    $("[data-hs-action='pause']").disabled = state.timer === null;
    $("[data-hs-action='reset']").disabled = !state.trace || state.cursor === 0;
  }

  function invalidate(message = "Input or direction changed. Build the heap again to create a new trace.") {
    stopPlayback();
    state.trace = null;
    state.cursor = 0;
    state.randomError = null;
    try {
      state.values = parseInput(input.value);
      state.invalid = null;
    } catch (error) {
      state.values = [];
      state.invalid = error.message;
      message = error.message;
    }
    state.message = message;
    update();
  }

  function start() {
    stopPlayback();
    state.randomError = null;
    try {
      const values = parseInput(input.value);
      state.values = values;
      state.invalid = null;
      state.trace = core.sortTrace(values, state.direction);
      state.cursor = 0;
      state.message = "Trace ready: " + state.trace.steps.length + " recorded states. Use Next or Play to follow bottom-up construction and each extraction.";
    } catch (error) {
      state.trace = null;
      state.cursor = 0;
      state.values = [];
      state.invalid = error.message;
      state.message = error.message;
    }
    update();
  }

  function moveTo(index) {
    if (!state.trace) return;
    state.cursor = Math.max(0, Math.min(index, state.trace.steps.length - 1));
    if (state.cursor === state.trace.steps.length - 1) stopPlayback();
    update();
  }

  function play() {
    if (!state.trace || state.cursor >= state.trace.steps.length - 1 || state.timer !== null) return;
    const interval = Number($("#hs-speed").value);
    state.timer = window.setInterval(() => moveTo(state.cursor + 1), interval);
    update();
  }

  function reset() {
    stopPlayback();
    if (state.trace) {
      state.cursor = 0;
      state.message = "Trace reset to the original input. Your values and sorting direction are unchanged.";
    } else state.message = state.invalid || "Ready. Your input is unchanged; build the heap to begin.";
    update();
  }

  function randomize() {
    const rawSize = $("#hs-random-size").value.trim();
    const size = Number(rawSize);
    if (!rawSize || !Number.isInteger(size) || size < 0 || size > core.MAX_ARRAY_SIZE) {
      state.randomError = "Random size must be an integer from 0 to " + core.MAX_ARRAY_SIZE + ". Your current input is unchanged.";
      state.message = state.randomError;
      update();
      return;
    }
    state.randomError = null;
    const values = Array.from({ length: size }, () => Math.floor(Math.random() * 101) - 50);
    input.value = values.join(", ");
    $("#hs-example").value = "";
    invalidate("Generated " + size + " random integer(s) from −50 to 50. Build the heap to inspect the trace.");
  }

  function loadExample(name) {
    if (!Object.hasOwn(examples, name)) return;
    input.value = examples[name].join(", ");
    $("#hs-example").value = name;
    invalidate("Loaded the " + name.replaceAll("-", " ") + " example. Build the heap to generate its trace.");
  }

  lab.addEventListener("click", (event) => {
    const button = event.target.closest("[data-hs-action]");
    if (!button) return;
    const action = button.dataset.hsAction;
    if (action === "start") start();
    else if (action === "random") randomize();
    else if (action === "reset") reset();
    else if (action === "clear") {
      input.value = "";
      $("#hs-example").value = "";
      invalidate("Input cleared. An empty array is valid; build to record its completion state.");
    } else if (action === "previous") moveTo(state.cursor - 1);
    else if (action === "next") moveTo(state.cursor + 1);
    else if (action === "play") play();
    else if (action === "pause") {
      stopPlayback();
      state.message = "Playback paused at step " + (state.cursor + 1) + ". Use Previous or Next to continue manually.";
      update();
    }
  });

  lab.addEventListener("input", (event) => {
    if (event.target === input) {
      $("#hs-example").value = "";
      invalidate();
      return;
    }
    if (event.target.matches("#hs-speed")) {
      $("[data-hs-speed-output]").textContent = event.target.value + " ms / step";
      if (state.timer !== null) { stopPlayback(); play(); }
    }
  });

  lab.addEventListener("change", (event) => {
    if (event.target === directionInput) {
      state.direction = directionInput.value;
      invalidate("Sorting direction changed to " + state.direction + ". Build again; the old execution trace has been discarded.");
    } else if (event.target.matches("#hs-example")) loadExample(event.target.value);
  });

  lab.addEventListener("keydown", (event) => {
    if (event.target === input && event.ctrlKey && event.key === "Enter") { event.preventDefault(); start(); }
  });
  lab.addEventListener("heap-sort-destroy", stopPlayback, { once: true });

  update();
}

function destroy(host) {
  const lab = host.querySelector(".hs-lab");
  if (lab) {
    // Timers are tracked by the instance and stop when the lab tab is replaced.
    const event = new CustomEvent("heap-sort-destroy");
    lab.dispatchEvent(event);
  }
}

window.HeapwiseHeapSortLab = { render, initialize, destroy, parseInput };
})();
