(() => {
function view(name) {
  if (name === "priority-queue") return { title: "Priority Queue Simulator", render: () => window.HeapwisePriorityQueueSimulator.render(), initialize: (panel) => window.HeapwisePriorityQueueSimulator.initialize(panel) };
  if (name === "heap-sort") return { title: "Heap Sort Laboratory", render: () => window.HeapwiseHeapSortLab.render(), initialize: (panel) => window.HeapwiseHeapSortLab.initialize(panel) };
  return { title: "Binary Heap Visualizer", render: () => window.HeapwiseHeapVisualizer.render(), initialize: (panel) => window.HeapwiseHeapVisualizer.initialize(panel) };
}

function render(active = "heap") {
  const labs = [["heap", "LAB 01", "Binary Heap Visualizer"], ["priority-queue", "LAB 02", "Priority Queue Simulator"], ["heap-sort", "LAB 03", "Heap Sort Laboratory"]];
  const tabs = labs.map(([name, number, title]) => `<button type="button" role="tab" aria-selected="${active === name}" aria-controls="laboratory-panel" id="lab-tab-${name}" data-lab-target="${name}" class="${active === name ? "is-active" : ""}"><span>${number}</span>${title}</button>`).join("");
  return `<div class="laboratory-shell"><nav class="laboratory-tabs" role="tablist" aria-label="Interactive laboratories">${tabs}</nav><div id="laboratory-panel" role="tabpanel" aria-labelledby="lab-tab-${active}" data-lab-panel data-active-lab="${active}">${view(active).render()}</div></div>`;
}
function initialize(root) {
  const shell = root.querySelector(".laboratory-shell");
  if (!shell) return;
  const panel = shell.querySelector("[data-lab-panel]");
  function activate(name) {
    const next = view(name);
    const previous = panel.dataset.activeLab;
    if (previous === "heap-sort") window.HeapwiseHeapSortLab.destroy(panel);
    panel.dataset.activeLab = name;
    shell.querySelectorAll("[data-lab-target]").forEach((tab) => {
      const selected = tab.dataset.labTarget === name;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-selected", String(selected));
    });
    panel.setAttribute("aria-labelledby", "lab-tab-" + name);
    panel.innerHTML = next.render();
    next.initialize(panel);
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
  view(panel.dataset.activeLab).initialize(panel);
}
function destroy(root) {
  const panel = root.querySelector("[data-lab-panel]");
  if (panel?.dataset.activeLab === "heap-sort") window.HeapwiseHeapSortLab.destroy(panel);
}
window.HeapwiseLabs = { render, initialize, destroy };
})();
