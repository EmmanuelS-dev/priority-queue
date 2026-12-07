(() => {
const { modules } = window.HeapwiseCurriculum;
const { getProgress, getProgressSummary } = window.HeapwiseProgress;

const iconCalendar = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="3.5" y="5" width="13" height="11" rx="2" stroke="currentColor" stroke-width="1.4"/><path d="M6.5 3.5v3M13.5 3.5v3M4 8.5h12" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
const heapSvg = `<div class="art-grid" aria-hidden="true"></div><svg class="heap-illustration" viewBox="0 0 224 164" role="img" aria-label="A max heap tree illustration with values 42, 26, 31, 12, 18, and 9">
  <path class="edge" d="M112 36 68 77M112 36l44 41M68 91 43 126M68 91l27 35M156 91l-20 35M156 91l27 35"/>
  <circle class="node node-root" cx="112" cy="28" r="18"/><text class="node-text node-text-root" x="112" y="28">42</text>
  <circle class="node" cx="64" cy="81" r="15"/><text class="node-text" x="64" y="81">26</text>
  <circle class="node" cx="160" cy="81" r="15"/><text class="node-text" x="160" y="81">31</text>
  <circle class="node" cx="36" cy="132" r="13"/><text class="node-text" x="36" y="132">12</text>
  <circle class="node" cx="100" cy="132" r="13"/><text class="node-text" x="100" y="132">18</text>
  <circle class="node" cx="138" cy="132" r="13"/><text class="node-text" x="138" y="132">9</text>
  <circle class="node" cx="190" cy="132" r="13"/><text class="node-text" x="190" y="132">—</text>
</svg><span class="hero-index" aria-hidden="true">COMPLETE TREE / HEAP ORDER</span>`;

function stat(icon, label, value, tone = "") {
  return `<article class="stat-card"><span class="stat-icon ${tone}" aria-hidden="true">${icon}</span><span class="stat-copy"><span class="stat-label">${label}</span><strong class="stat-value">${value}</strong></span></article>`;
}

function renderRows() {
  const progress = getProgress();
  const completed = new Set(progress.completedLessons.map((id) => String(id).slice(0, 2)));
  return modules.slice(0, 4).map((module, index) => {
    const isDone = completed.has(module.id);
    const isFeatured = index === 0 && !isDone;
    return `<a class="module-row ${isFeatured ? "is-featured" : ""}" href="${module.ready ? `#lesson-${module.id}` : "#modules"}" aria-label="${module.ready ? "Open" : "View"} Module ${module.id}: ${module.title}">
      <span class="module-number">${module.id}</span><span class="module-info"><strong>${module.title}</strong><span>${module.short}</span></span>
      <span class="module-meta"><span class="duration">${module.time}</span><span class="module-status ${isDone ? "status-next" : ""}" title="${isDone ? "Completed" : "Planned"}" aria-label="${isDone ? "Completed" : "Planned"}"></span></span>
    </a>`;
  }).join("");
}

function renderDashboard() {
  const progress = getProgress();
  const summary = getProgressSummary(progress, modules.length);
  const focusModule = modules.find((module) => !progress.completedLessons.some((id) => String(id).startsWith(module.id))) || modules[0];
  return `<section class="welcome-row"><div class="welcome-copy"><div class="welcome-kicker">YOUR LEARNING SPACE</div><h1>Good to have you here<span>.</span></h1><p>A thoughtful, hands-on path from data structure fundamentals to building and sorting heaps in C.</p></div><div class="date-chip">${iconCalendar}<span id="today-label"></span></div></section>
  <section class="hero-card" aria-labelledby="hero-title"><div class="hero-copy"><span class="hero-eyebrow">A guided course in data structures</span><h2 id="hero-title">Build the foundations.<br>Then build the heap.</h2><p>Start with the structures you already know, discover why priorities matter, and work your way toward Heap Sort—one clear step at a time.</p><div class="hero-actions"><a class="button button-primary" href="#modules">Explore the course map <span class="button-arrow" aria-hidden="true">→</span></a><a class="button button-quiet" href="#about">How this course works</a></div></div><div class="hero-art" aria-hidden="true">${heapSvg}</div></section>
  <section class="stats-grid" aria-label="Course at a glance">${stat("▦", "COURSE MODULES", modules.length, "icon-lime")}${stat("✓", "LESSONS COMPLETED", summary.completedLessons, "")}${stat("◷", "ESTIMATED COURSE TIME", "8 hrs", "icon-amber")}${stat("⌘", "INTERACTIVE LABS", "4", "icon-blue")}</section>
  <div class="dashboard-lower"><section aria-labelledby="modules-heading"><div class="section-heading"><div><h2 id="modules-heading">Your learning path</h2><p>A quick look at what you’ll explore</p></div><a class="text-link" href="#modules">All 11 modules <span aria-hidden="true">→</span></a></div><div class="module-list">${renderRows()}</div></section>
  <aside class="side-stack" aria-label="Suggested next steps"><section class="next-card"><span class="card-eyebrow">UP NEXT · MODULE ${focusModule.id}</span><h3>${focusModule.title}</h3><p>${focusModule.detail}</p><a class="button button-secondary" href="${focusModule.ready ? `#lesson-${focusModule.id}` : "#modules"}">${focusModule.ready ? "Continue this module" : "View learning path"} <span class="button-arrow" aria-hidden="true">→</span></a></section><section class="lab-card"><span class="lab-icon" aria-hidden="true">&lt;/&gt;</span><h3>Learn by experimenting</h3><p>See how queues, heaps, and sorting algorithms behave as you change the data.</p><a class="text-link" href="#labs">Explore the labs <span aria-hidden="true">→</span></a></section></aside></div>`;
}

function updateDateLabel() {
  const label = document.querySelector("#today-label");
  if (label) label.textContent = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(new Date());
}
window.HeapwiseDashboard = { renderDashboard, updateDateLabel };
})();
