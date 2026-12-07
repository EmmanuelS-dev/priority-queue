(() => {
const { modules, routes } = window.HeapwiseCurriculum;
const { getProgress, getProgressSummary, getTheme, setTheme, clearProgress } = window.HeapwiseProgress;
const { initializeNavigation, routeFromLocation, setActiveRoute } = window.HeapwiseNavigation;
const { renderDashboard, updateDateLabel } = window.HeapwiseDashboard;

const page = document.querySelector("#page-content");
const themeButton = document.querySelector("#theme-toggle");
const toastRegion = document.querySelector("#toast-region");

function pageHeading(kicker, title, description) {
  return `<header class="page-heading"><div class="welcome-kicker">${kicker}</div><h1>${title}</h1><p>${description}</p></header>`;
}

function renderModuleCatalog() {
  const groups = [...new Set(modules.map((item) => item.area))];
  const cards = groups.map((group) => {
    const groupModules = modules.filter((item) => item.area === group);
    return `<section class="catalog-group"><div class="section-heading"><div><h2>${group}</h2><p>${groupModules.filter((item) => item.ready).length} of ${groupModules.length} modules ready</p></div></div><div class="module-catalog">${groupModules.map((item) => {
      const isDone = getProgress().completedLessons.includes(item.id);
      const status = item.ready ? (isDone ? "Completed" : "Ready to learn") : "Planned";
      const card = `<span class="catalog-number">${item.id}</span><span><strong>${item.title}</strong><p>${item.detail}</p></span><span class="catalog-tag">${status}</span>`;
      return `<${item.ready ? "a" : "article"} class="catalog-card ${item.ready ? "catalog-card-link" : ""}" ${item.ready ? `href="#lesson-${item.id}"` : ""}>${card}</${item.ready ? "a" : "article"}>`;
    }).join("")}</div></section>`;
  }).join("");
  return `${pageHeading("THE LEARNING PATH", "A course built step by step", "Eleven modules take you from foundational ideas to heaps, priority queues, and Heap Sort. Modules 01–08 are available; Modules 09–11 remain on the roadmap.")}<div class="callout course-map-callout"><span class="callout-icon" aria-hidden="true">↳</span><span><strong>Begin with the foundations.</strong> The eight available chapters include authored lessons, C examples, diagrams, exercises, knowledge checks, and references.</span></div>${cards}`;
}

const hubs = {
  labs: { kicker: "INTERACTIVE LEARNING", title: "Try the idea, not just the definition.", description: "The course will pair explanations with visual experiments, so you can see each operation change the structure in front of you.", icon: "⌘", heading: "The lab bench is being prepared", text: "Heap, priority queue, and Heap Sort visualizers are planned for the interactive learning stage. They’ll share the same algorithms as the course examples." },
  code: { kicker: "C PROGRAMMING", title: "Readable code, explained as you go.", description: "A reference library for the core data structures and algorithms in this course, written in standard C.", icon: "&lt;/&gt;", heading: "Code library coming with the lessons", text: "Each major algorithm will include a complete C implementation, sample behavior, edge-case handling, and a complexity explanation." },
  practice: { kicker: "PRACTICE", title: "Make the concepts stick.", description: "Work through focused problems as you meet each new concept, with explanations available when you need another way in.", icon: "◉", heading: "Practice sets will follow the lessons", text: "Beginner, intermediate, and advanced exercises will arrive alongside their modules, with saved completion tracking." },
  quizzes: { kicker: "KNOWLEDGE CHECKS", title: "Check what makes sense so far.", description: "Short, useful checks will help you spot what you understand and what you might want to revisit.", icon: "☷", heading: "Knowledge checks are planned", text: "Modules will include tracing, complexity, prediction, and concept questions with explanations for each answer." }
};

function renderHub(config) {
  return `${pageHeading(config.kicker, config.title, config.description)}<section class="content-panel empty-state"><span class="empty-state-icon" aria-hidden="true">${config.icon}</span><h2>${config.heading}</h2><p>${config.text}</p><a class="button button-secondary" href="#modules">Explore the course map <span class="button-arrow" aria-hidden="true">→</span></a></section>`;
}

function renderProgress() {
  const progress = getProgress();
  const summary = getProgressSummary(progress, modules.length);
  return `${pageHeading("YOUR LEARNING JOURNEY", "Your progress, at a glance.", "Your module, exercise, and quiz progress is stored in this browser, so it will be here when you come back.")}<section class="progress-summary" aria-label="Learning progress summary"><article class="summary-tile"><span>Course completed</span><strong>${summary.percent}%</strong></article><article class="summary-tile"><span>Modules completed</span><strong>${summary.completedModules}</strong></article><article class="summary-tile"><span>Knowledge checks tried</span><strong>${summary.quizCount}</strong></article></section><section class="content-panel"><div class="section-heading"><div><h2>Course progress</h2><p>${modules.length} modules · progress is saved locally on this device</p></div>${summary.completedLessons || summary.quizCount || summary.exerciseCount ? '<button class="button button-secondary" type="button" data-action="reset-progress">Reset progress</button>' : ""}</div><div class="callout"><span class="callout-icon" aria-hidden="true">↳</span><span>Progress for Modules 01–08 updates as you complete chapters, exercises, and knowledge checks. Modules 09–11 are planned for a later content stage.</span></div></section>`;
}

function renderAbout() {
  return `${pageHeading("ABOUT NEXUS EDUCATION", "A solid foundation makes everything easier.", "Nexus Education is a self-paced undergraduate course built by Alpha Nexus for students who know introductory C and want to understand priority queues, heaps, and Heap Sort with confidence.")}<section class="content-panel"><div class="section-heading"><div><h2>How the course is organized</h2><p>Concepts build on each other, so you can see the reason behind each operation.</p></div></div><div class="module-catalog"><article class="catalog-card"><span class="catalog-number">01</span><span><strong>Start from what you know</strong><p>Begin with data structures, arrays, familiar linear structures, and tree fundamentals.</p></span></article><article class="catalog-card"><span class="catalog-number">02</span><span><strong>Connect behavior to representation</strong><p>Compare the work required by array-based priority queues and heap structures.</p></span></article><article class="catalog-card"><span class="catalog-number">03</span><span><strong>Practice with feedback</strong><p>Lessons include diagrams, C11 examples, exercises, and knowledge checks.</p></span></article><article class="catalog-card"><span class="catalog-number">04</span><span><strong>Keep your own pace</strong><p>Your learning position and completed work are stored in this browser.</p></span></article></div></section>`;
}

function renderLesson(route) {
  const lesson = window.HeapwiseLessons?.[route];
  if (!lesson) return renderModuleCatalog();
  return window.HeapwiseLessonRenderer.render(lesson, modules);
}

function renderRoute(route) {
  setActiveRoute(route);
  if (route === "overview") page.innerHTML = renderDashboard();
  else if (route === "modules") page.innerHTML = renderModuleCatalog();
  else if (route === "progress") page.innerHTML = renderProgress();
  else if (route === "about") page.innerHTML = renderAbout();
  else if (/^lesson-0[1-8]$/.test(route)) page.innerHTML = renderLesson(route);
  else page.innerHTML = renderHub(hubs[route] || hubs.labs);
  updateDateLabel();
  if (route.startsWith("lesson-")) window.HeapwiseLessonRenderer.initializeArrayDemos(page);
  updateProgressChrome();
  document.title = route.startsWith("lesson-") && window.HeapwiseLessons[route]
    ? `${window.HeapwiseLessons[route].title} — Nexus Education`
    : "Nexus Education — Alpha Nexus";
  document.querySelector("#main-content").focus({ preventScroll: true });
}

function updateProgressChrome() {
  const summary = getProgressSummary(getProgress(), modules.length);
  document.querySelector("#top-progress-label").textContent = `${summary.percent}%`;
  document.querySelector("#top-progress-bar").style.width = `${summary.percent}%`;
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  toastRegion.append(toast);
  window.setTimeout(() => toast.remove(), 3000);
}

function applyTheme(theme) {
  setTheme(theme);
  const dark = theme === "dark";
  themeButton.setAttribute("aria-label", `Switch to ${dark ? "light" : "dark"} theme`);
  themeButton.setAttribute("title", `Switch to ${dark ? "light" : "dark"} theme`);
  themeButton.querySelector(".theme-glyph").textContent = dark ? "☼" : "◐";
}

initializeNavigation(() => renderRoute(routeFromLocation()));
document.addEventListener("click", (event) => {
  const action = event.target.closest("[data-action]");
  if (action?.dataset.action === "mark-lesson") {
    const lessonId = action.dataset.lessonId;
    const progress = getProgress();
    if (!progress.completedLessons.includes(lessonId)) {
      progress.completedLessons.push(lessonId);
      progress.lastPosition = `lesson-${lessonId}`;
      window.HeapwiseProgress.saveProgress(progress);
    }
    renderRoute(`lesson-${lessonId}`);
    showToast(`Module ${lessonId} marked complete.`);
    return;
  }
  if (action?.dataset.action === "copy-code") {
    const code = action.closest(".code-example")?.querySelector("code")?.textContent || "";
    if (!navigator.clipboard) showToast("Copy is unavailable in this browser context.");
    else navigator.clipboard.writeText(code).then(() => showToast("Code copied to clipboard.")).catch(() => showToast("Copy is unavailable in this browser context."));
    return;
  }
  if (action?.dataset.action === "array-insert" || action?.dataset.action === "array-delete" || action?.dataset.action === "array-update" || action?.dataset.action === "array-traverse") {
    window.HeapwiseLessonRenderer.runArrayDemo(action.closest(".array-demo"), action.dataset.action);
    return;
  }
  const resetButton = event.target.closest('[data-action="reset-progress"]');
  if (!resetButton) return;
  clearProgress();
  renderRoute("progress");
  showToast("Learning progress has been reset.");
});
document.addEventListener("change", (event) => {
  if (!event.target.matches("[data-exercise]")) return;
  const progress = getProgress();
  const id = event.target.dataset.exercise;
  const next = new Set(progress.completedExercises);
  if (event.target.checked) next.add(id); else next.delete(id);
  progress.completedExercises = [...next];
  window.HeapwiseProgress.saveProgress(progress);
});
document.addEventListener("submit", (event) => {
  const form = event.target.closest("form[data-quiz-id]");
  if (!form) return;
  event.preventDefault();
  const selected = form.querySelector("input[type=radio]:checked");
  const feedback = form.querySelector(".quiz-feedback");
  if (!selected) {
    feedback.hidden = false;
    feedback.className = "quiz-feedback is-prompt";
    feedback.textContent = "Choose an answer first, then check your thinking.";
    return;
  }
  const correct = selected.value === form.dataset.correct;
  feedback.hidden = false;
  feedback.className = `quiz-feedback ${correct ? "is-correct" : "is-incorrect"}`;
  feedback.textContent = `${correct ? "That’s right." : "Not quite yet."} ${form.dataset.explanation}`;
  const progress = getProgress();
  progress.quizResults = progress.quizResults.filter((result) => result.quizId !== form.dataset.quizId);
  progress.quizResults.push({ quizId: form.dataset.quizId, answer: selected.value, correct, answeredAt: new Date().toISOString() });
  window.HeapwiseProgress.saveProgress(progress);
  updateProgressChrome();
});
themeButton.addEventListener("click", () => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
applyTheme(getTheme());
renderRoute(routeFromLocation());
})();
