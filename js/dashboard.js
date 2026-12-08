(() => {
const { modules } = window.HeapwiseCurriculum;
const { getProgress, getProgressSummary } = window.HeapwiseProgress;

function renderRows(groupModules, completed, focusId) {
  return groupModules.map((module) => {
    const isDone = completed.has(module.id);
    const isReady = module.ready;
    const isNext = module.id === focusId;
    return `<a class="module-row ${isReady ? "is-ready" : "is-planned"} ${isNext ? "is-next" : ""}" href="${isReady ? `#lesson-${module.id}` : "#modules"}" aria-label="${isReady ? "Open" : "View"} Module ${module.id}: ${module.title}">
      <span class="module-number">${module.id}</span><span class="module-info"><strong>${module.title}</strong><span>${module.short}</span></span>
      <span class="module-meta"><span class="duration">${module.time}</span><span class="module-status ${isDone ? "status-next" : ""}" title="${isDone ? "Completed" : isReady ? "Available" : "Planned"}" aria-label="${isDone ? "Completed" : isReady ? "Available" : "Planned"}">${isDone ? "✓" : isReady ? "→" : "·"}</span></span>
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
  const completed = new Set(progress.completedLessons.map((id) => String(id).slice(0, 2)));
  const moduleGroups = [...new Set(modules.map((module) => module.area))].map((area) => ({
    area,
    modules: modules.filter((module) => module.area === area)
  }));
  const completeCourse = summary.completedLessons >= modules.length;
  const nextAction = completeCourse ? `Review Module ${focusModule.id}` : summary.completedLessons ? `Continue Module ${focusModule.id}` : "Start Module 01";
  const assessmentHeading = assessment?.sessions ? `${assessment.accuracy}% accuracy` : "Practice what you learn";
  const assessmentDetail = assessment?.sessions
    ? `${assessment.totalQuestions} questions answered across ${assessment.sessions} completed session${assessment.sessions === 1 ? "" : "s"}. ${assessment.weakTopics.length ? `Suggested review: ${assessment.weakTopics[0].topic} (Module ${assessment.weakTopics[0].moduleId}).` : "Keep practising to build a clearer picture of your strengths."}`
    : "Use focused questions, knowledge checks, and timed mock exams to find out what you understand.";

  return `<div class="course-dashboard">
    <section class="dashboard-intro" aria-labelledby="dashboard-title">
      <div class="dashboard-intro-copy"><div class="dashboard-brandline"><img src="assets/alpha-nexus.svg" alt="Alpha Nexus"><span>Nexus Education by Alpha Nexus</span></div><h1 id="dashboard-title">Priority Queues <span>&amp; Heap Sort</span></h1><p>Learn the structures behind priority-based processing and sorting, from the fundamentals through complete C implementations.</p></div>
      <div class="dashboard-course-meta"><span><strong>11</strong> modules</span><span><strong>3</strong> interactive labs</span><span><strong>C11</strong> code examples</span></div>
    </section>

    <section class="dashboard-continue" aria-labelledby="continue-title">
      <div class="continue-main"><h2 class="continue-section-title">${completeCourse ? "Course complete" : "Continue your course"}</h2><div class="continue-module"><span class="continue-number">${focusModule.id}</span><div><h3 id="continue-title">${focusModule.title}</h3><p>${focusModule.detail}</p></div></div><div class="continue-actions"><a class="button button-primary" href="${focusModule.ready ? `#lesson-${focusModule.id}` : "#modules"}">${nextAction}<span aria-hidden="true">→</span></a><a class="text-link" href="#modules">Browse all modules <span aria-hidden="true">→</span></a></div></div>
      <div class="continue-progress"><h2>Course progress</h2><div class="continue-progress-heading"><strong>${percent}%</strong></div><div class="continue-progress-track" role="progressbar" aria-label="Course progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><span style="width:${percent}%"></span></div><p><strong>${summary.completedLessons} of ${modules.length}</strong> modules completed</p><p>${readyCount} modules available · self-paced</p></div>
    </section>

    <div class="dashboard-main-grid">
      <section class="dashboard-roadmap" aria-labelledby="modules-heading"><div class="dashboard-section-heading"><div><h2 id="modules-heading">Your learning path</h2><p>Follow the sequence or jump to any available module.</p></div><a class="text-link" href="#modules">Course catalog <span aria-hidden="true">→</span></a></div><div class="dashboard-groups">${moduleGroups.map((group) => `<section class="dashboard-module-group" aria-label="${group.area}"><h3>${group.area}</h3><div class="module-list">${renderRows(group.modules, completed, focusModule.id)}</div></section>`).join("")}</div></section>
      <aside class="dashboard-tools" aria-label="Ways to study">
        <section class="dashboard-tool-section"><h2>Interactive labs</h2><p>Explore heap and priority queue operations, then watch Heap Sort step through an array.</p><a class="dashboard-tool-link" href="#labs"><span><strong>Open the labs</strong><small>Experiment with heaps, queues, and sorting</small></span><span aria-hidden="true">→</span></a></section>
        <section class="dashboard-tool-section"><h2>Practice and assessment</h2><h3>${assessmentHeading}</h3><p>${assessmentDetail}</p><a class="dashboard-tool-link" href="#practice"><span><strong>Open practice</strong><small>Question sets, mock exams, and review</small></span><span aria-hidden="true">→</span></a><a class="dashboard-secondary-link" href="#quizzes">Open lesson knowledge checks <span aria-hidden="true">→</span></a></section>
      </aside>
    </div>
  </div>`;
}

function updateDateLabel() {
  const label = document.querySelector("#today-label");
  if (label) label.textContent = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(new Date());
}
window.HeapwiseDashboard = { renderDashboard, updateDateLabel };
})();
