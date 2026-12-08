(() => {
function render(active = "heap") {
  const heapSelected = active === "heap";
  return `<div class="laboratory-shell"><nav class="laboratory-tabs" role="tablist" aria-label="Interactive laboratories">
    <button type="button" role="tab" aria-selected="${heapSelected}" aria-controls="laboratory-panel" id="lab-tab-heap" data-lab-target="heap" class="${heapSelected ? "is-active" : ""}"><span>LAB 01</span>Binary Heap Visualizer</button>
    <button type="button" role="tab" aria-selected="${!heapSelected}" aria-controls="laboratory-panel" id="lab-tab-priority-queue" data-lab-target="priority-queue" class="${!heapSelected ? "is-active" : ""}"><span>LAB 02</span>Priority Queue Simulator</button>
  </nav><div id="laboratory-panel" role="tabpanel" aria-labelledby="${heapSelected ? "lab-tab-heap" : "lab-tab-priority-queue"}" data-lab-panel>${heapSelected ? window.HeapwiseHeapVisualizer.render() : window.HeapwisePriorityQueueSimulator.render()}</div></div>`;
}
function initialize(root) {
  const shell = root.querySelector(".laboratory-shell");
  if (!shell) return;
  const panel = shell.querySelector("[data-lab-panel]");
  function activate(name) {
    const isHeap = name === "heap";
    shell.querySelectorAll("[data-lab-target]").forEach((tab) => {
      const selected = tab.dataset.labTarget === name;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-selected", String(selected));
    });
    panel.setAttribute("aria-labelledby", isHeap ? "lab-tab-heap" : "lab-tab-priority-queue");
    panel.innerHTML = isHeap ? window.HeapwiseHeapVisualizer.render() : window.HeapwisePriorityQueueSimulator.render();
    if (isHeap) window.HeapwiseHeapVisualizer.initialize(panel);
    else window.HeapwisePriorityQueueSimulator.initialize(panel);
  }
  shell.addEventListener("click", (event) => {
    const tab = event.target.closest("[data-lab-target]");
    if (tab && shell.contains(tab)) activate(tab.dataset.labTarget);
  });
  shell.addEventListener("keydown", (event) => {
    const current = event.target.closest("[data-lab-target]");
    if (!current) return;
    const tabs = [...shell.querySelectorAll("[data-lab-target]")];
    const index = tabs.indexOf(current);
    const next = event.key === "ArrowRight" ? (index + 1) % tabs.length : event.key === "ArrowLeft" ? (index - 1 + tabs.length) % tabs.length : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : -1;
    if (next >= 0) { event.preventDefault(); tabs[next].focus(); activate(tabs[next].dataset.labTarget); }
  });
  window.HeapwiseHeapVisualizer.initialize(panel);
}
window.HeapwiseLabs = { render, initialize };
})();
