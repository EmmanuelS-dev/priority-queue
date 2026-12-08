(() => {
const { modules } = window.HeapwiseCurriculum;
const { getProgress, getProgressSummary } = window.HeapwiseProgress;

function renderRows() {
  const progress = getProgress();
  const completed = new Set(progress.completedLessons.map((id) => String(id).slice(0, 2)));
  return modules.map((module) => {
    const isDone = completed.has(module.id);
    const isReady = module.ready;
    return `<a class="module-row ${isReady ? "is-ready" : "is-planned"}" href="${isReady ? `#lesson-${module.id}` : "#modules"}" aria-label="${isReady ? "Open" : "View"} Module ${module.id}: ${module.title}">
      <span class="module-number">${module.id}</span><span class="module-info"><strong>${module.title}</strong><span>${module.short}</span></span>
      <span class="module-meta"><span class="duration">${module.time}</span><span class="module-status ${isDone ? "status-next" : ""}" title="${isDone ? "Completed" : isReady ? "Available" : "Planned"}" aria-label="${isDone ? "Completed" : isReady ? "Available" : "Planned"}">${isDone ? "✓" : isReady ? "↗" : "·"}</span></span>
    </a>`;
  }).join("");
}

function renderDashboard() {
  const progress = getProgress();
  const summary = getProgressSummary(progress, modules.length);
  const assessment = window.HeapwiseAssessment?.analytics();
  const focusModule = modules.find((module) => !progress.completedLessons.some((id) => String(id).startsWith(module.id))) || modules[0];
  const percent = summary.percent;
  const readyCount = modules.filter((module) => module.ready).length;
  return `<section class="editorial-welcome"><div><span class="welcome-kicker">NEXUS EDUCATION · DATA STRUCTURES</span><h1>Ideas into<br><em>structures.</em></h1><p>A guided course in priority queues, heaps, and Heap Sort. Begin with the foundations, then reason about how each structure works in C.</p><div class="editorial-actions"><a class="button button-primary" href="${focusModule.ready ? `#lesson-${focusModule.id}` : "#modules"}">${summary.completedLessons ? `Continue · Module ${focusModule.id}` : "Begin with Module 01"} <span aria-hidden="true">→</span></a><a class="text-link" href="#modules">Course map <span aria-hidden="true">↗</span></a></div></div><div class="course-mark"><span>01—11</span><strong>DATA<br>STRUCTURES</strong><small>AN · NEXUS EDUCATION</small></div></section>
  <section class="learning-position" aria-label="Course progress"><div><span>YOUR POSITION</span><strong>${summary.completedLessons} <i>/</i> 11 chapters</strong></div><div class="position-track" role="progressbar" aria-label="Course progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><span style="width:${percent}%"></span></div><div class="position-note"><strong>${percent}%</strong><span>${readyCount} chapters available</span></div></section>
  <div class="dashboard-lower"><section aria-labelledby="modules-heading"><div class="section-heading"><div><span class="eyebrow">THE SYLLABUS</span><h2 id="modules-heading">A path through the subject</h2><p>All eleven chapters are available, from foundations through Heap Sort and its applications.</p></div><a class="text-link" href="#modules">Full course map <span aria-hidden="true">→</span></a></div><div class="module-list">${renderRows()}</div></section>
  <aside class="side-stack" aria-label="Suggested next steps"><section class="next-card"><span class="card-eyebrow">NEXT IN THE READING PATH</span><div class="next-number">${focusModule.id}</div><h3>${focusModule.title}</h3><p>${focusModule.detail}</p><a class="text-link" href="${focusModule.ready ? `#lesson-${focusModule.id}` : "#modules"}">${focusModule.ready ? "Open chapter" : "View course map"} <span aria-hidden="true">→</span></a></section><section class="lab-card"><span class="eyebrow">LABS 01–03 · AVAILABLE</span><h3>Heap and queue operations, made visible</h3><p>Step through heap operations, compare priority queue representations, or trace Heap Sort from build to completion.</p><a class="text-link" href="#labs">Open interactive laboratories <span aria-hidden="true">↗</span></a></section><section class="next-card assessment-dashboard-card"><span class="card-eyebrow">PRACTICE &amp; ASSESSMENT</span><h3>${assessment?.sessions ? `${assessment.accuracy}% accuracy so far` : "Check your understanding."}</h3><p>${assessment?.sessions ? `${assessment.totalQuestions} answered across ${assessment.sessions} completed session${assessment.sessions === 1 ? "" : "s"}. ${assessment.weakTopics.length ? `Review ${assessment.weakTopics[0].topic} in Module ${assessment.weakTopics[0].moduleId}.` : "Continue to build a useful performance picture."}` : "No assessment sessions yet. Build focused practice, take a timed mock examination, and review topic-level performance."}</p><a class="text-link" href="#practice">${assessment?.sessions ? "Review performance" : "Open assessment workbench"} <span aria-hidden="true">→</span></a></section></aside></div>`;
}

function updateDateLabel() {
  const label = document.querySelector("#today-label");
  if (label) label.textContent = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(new Date());
}
window.HeapwiseDashboard = { renderDashboard, updateDateLabel };
})();
