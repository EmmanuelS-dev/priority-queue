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
  return `${pageHeading("THE LEARNING PATH", "A course built step by step", "Eleven modules take you from foundational ideas to heaps, priority queues, and Heap Sort. All eleven chapters are now available.")}<div class="callout course-map-callout"><span class="callout-icon" aria-hidden="true">↳</span><span><strong>Begin with the foundations.</strong> Every chapter includes authored lessons, diagrams, exercises, knowledge checks, references, and C examples where they clarify the algorithm.</span></div>${cards}`;
}

const hubs = {
  labs: { kicker: "INTERACTIVE LEARNING", title: "Try the idea, not just the definition.", description: "The course will pair explanations with visual experiments, so you can see each operation change the structure in front of you.", icon: "⌘", heading: "The lab bench is being prepared", text: "Heap, priority queue, and Heap Sort visualizers are planned for the interactive learning stage. They’ll share the same algorithms as the course examples." },
  code: { kicker: "C PROGRAMMING", title: "Readable code, explained as you go.", description: "A reference library for the core data structures and algorithms in this course, written in standard C.", icon: "&lt;/&gt;", heading: "Code library coming with the lessons", text: "Each major algorithm will include a complete C implementation, sample behavior, edge-case handling, and a complexity explanation." },
  practice: { kicker: "PRACTICE", title: "Make the concepts stick.", description: "Work through focused problems as you meet each new concept, with explanations available when you need another way in.", icon: "◉", heading: "Practice sets will follow the lessons", text: "Beginner, intermediate, and advanced exercises will arrive alongside their modules, with saved completion tracking." },
  quizzes: { kicker: "KNOWLEDGE CHECKS", title: "Check what makes sense so far.", description: "Short, useful checks will help you spot what you understand and what you might want to revisit.", icon: "☷", heading: "Knowledge checks are planned", text: "Modules will include tracing, complexity, prediction, and concept questions with explanations for each answer." }
};

function escapeStudyText(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function renderStudyHub(route) {
  const available = modules.filter((module) => module.ready).map((module) => ({ module, lesson: window.HeapwiseLessons[`lesson-${module.id}`] })).filter(({ lesson }) => lesson);
  if (route === "practice" && window.HeapwiseAssessment) return window.HeapwiseAssessment.render("practice");
  if (route === "code") {
    const examples = available.flatMap(({ module, lesson }) => (lesson.code || []).map((example, index) => ({ module, example, index })));
    return `${pageHeading("C PROGRAMMING", "Course code library", "Complete C examples from the chapters, with input, output, and complexity notes beside each program.")}<div class="callout course-map-callout"><span class="callout-icon" aria-hidden="true">↳</span><span>Examples are standalone when labeled as programs. Open the chapter for the algorithm explanation and surrounding assumptions.</span></div>${examples.map(({ module, example, index }) => `<article class="code-example"><header class="code-example-head"><div><span class="code-language">MODULE ${module.id} · C11</span><h3>${example.title}</h3></div><button class="button button-quiet copy-code" type="button" data-action="copy-code" aria-label="Copy ${escapeStudyText(example.title)}">Copy code</button></header><p class="code-purpose">${example.purpose}</p><pre class="code-block"><code id="library-code-${module.id}-${index}" class="language-c">${window.HeapwiseLessonRenderer.highlightC(example.code)}</code></pre><div class="code-notes"><div><strong>Sample input</strong><code>${escapeStudyText(example.input)}</code></div><div><strong>Sample output</strong><code>${escapeStudyText(example.output)}</code></div></div><p class="complexity-note"><strong>Complexity:</strong> ${example.complexity}</p><a class="text-link" href="#lesson-${module.id}">Read Module ${module.id} <span aria-hidden="true">→</span></a></article>`).join("")}`;
  }
  if (route === "practice") {
    const progress = getProgress();
    const exercises = available.flatMap(({ module, lesson }) => (lesson.exercises || []).map((exercise) => ({ module, exercise })));
    return `${pageHeading("PRACTICE", "Practice problems", "Exercises from across the course. Try each problem before opening its worked explanation; completion is saved in this browser.")}<div class="exercise-list">${exercises.map(({ module, exercise }) => `<article class="exercise-card"><div class="exercise-meta"><span>MODULE ${module.id} · ${exercise.level}</span><label class="exercise-done"><input type="checkbox" data-exercise="${exercise.id}" ${progress.completedExercises.includes(exercise.id) ? "checked" : ""}><span>Mark complete</span></label></div><h3>${exercise.prompt}</h3><details><summary>Show solution and explanation</summary><p>${exercise.solution}</p></details><a class="text-link" href="#lesson-${module.id}">Open chapter <span aria-hidden="true">→</span></a></article>`).join("")}</div>`;
  }
  const progress = getProgress();
  const questions = available.flatMap(({ module, lesson }) => (lesson.quiz || []).map((question) => ({ module, question })));
  return `${pageHeading("KNOWLEDGE CHECKS", "Course knowledge checks", "Short lesson-level checks remain available here. For mixed practice, timed exams, and performance review, open the assessment workbench.")}${window.HeapwiseAssessment?.renderLegacyEntry("quizzes") || ""}<div class="knowledge-checks">${questions.map(({ module, question }) => {
    const prior = progress.quizResults.find((result) => result.quizId === question.id);
    const options = question.options.map((option, index) => `<label class="quiz-option"><input type="radio" name="${question.id}" value="${escapeStudyText(option)}" ${prior?.answer === option ? "checked" : ""}><span class="option-marker">${String.fromCharCode(65 + index)}</span><span>${option}</span></label>`).join("");
    return `<form class="quiz-card" data-quiz-id="${question.id}" data-correct="${escapeStudyText(question.answer)}" data-explanation="${escapeStudyText(question.explanation)}"><div class="quiz-type">MODULE ${module.id} · ${question.type}</div><fieldset><legend>${question.prompt}</legend><div class="quiz-options">${options}</div></fieldset><div class="quiz-actions"><button class="button button-secondary" type="submit">Check my answer</button><p class="quiz-feedback ${prior ? (prior.correct ? "is-correct" : "is-incorrect") : ""}" role="status" aria-live="polite" ${prior ? "" : "hidden"}>${prior ? `<strong>${prior.correct ? "That’s right." : "Not quite yet."}</strong> ${question.explanation}` : ""}</p></div><a class="text-link" href="#lesson-${module.id}">Review Module ${module.id} <span aria-hidden="true">→</span></a></form>`;
  }).join("")}</div>`;
}

function renderHub(config, route) {
  if (route === "labs" && window.HeapwiseLabs) return window.HeapwiseLabs.render("heap");
  if (["code", "practice", "quizzes"].includes(route)) return renderStudyHub(route);
  return `${pageHeading(config.kicker, config.title, config.description)}<section class="content-panel empty-state"><span class="empty-state-icon" aria-hidden="true">${config.icon}</span><h2>${config.heading}</h2><p>${config.text}</p><a class="button button-secondary" href="#modules">Explore the course map <span class="button-arrow" aria-hidden="true">→</span></a></section>`;
}

function renderProgress() {
  const progress = getProgress();
  const summary = getProgressSummary(progress, modules.length);
  const assessment = window.HeapwiseAssessment?.analytics();
  return `${pageHeading("YOUR LEARNING JOURNEY", "Your progress, at a glance.", "Chapter completion and lesson checks remain in course progress. Assessment sessions have their own performance history.")}<section class="progress-summary" aria-label="Learning progress summary"><article class="summary-tile"><span>Course completed</span><strong>${summary.percent}%</strong></article><article class="summary-tile"><span>Modules completed</span><strong>${summary.completedModules}</strong></article><article class="summary-tile"><span>Lesson checks tried</span><strong>${summary.quizCount}</strong></article></section><section class="content-panel"><div class="section-heading"><div><h2>Course progress</h2><p>${modules.length} modules · progress is saved locally on this device</p></div>${summary.completedLessons || summary.quizCount || summary.exerciseCount ? '<button class="button button-secondary" type="button" data-action="reset-progress">Reset course progress</button>' : ""}</div><div class="callout"><span class="callout-icon" aria-hidden="true">↳</span><span>Progress for all eleven modules updates as you complete chapters, exercises, and lesson-level knowledge checks. Assessment history is kept separately and is not removed by this control.</span></div></section><section class="content-panel assessment-progress-teaser"><div><span class="eyebrow">ASSESSMENT PERFORMANCE</span><h2>${assessment?.accuracy ?? 0}% accuracy</h2><p>${assessment?.totalQuestions ?? 0} answered across ${assessment?.sessions ?? 0} completed sessions · assessment history stays in this browser.</p></div><a class="button button-secondary" href="#practice">Open results and practice →</a></section>`;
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
  if (page.querySelector(".laboratory-shell")) window.HeapwiseLabs?.destroy(page);
  setActiveRoute(route);
  if (route === "overview") page.innerHTML = renderDashboard();
  else if (route === "modules") page.innerHTML = renderModuleCatalog();
  else if (route === "progress") page.innerHTML = renderProgress();
  else if (route === "about") page.innerHTML = renderAbout();
  else if (/^lesson-(0[1-9]|1[01])$/.test(route)) page.innerHTML = renderLesson(route);
  else page.innerHTML = renderHub(hubs[route] || hubs.labs, route);
  if (route === "labs") window.HeapwiseLabs?.initialize(page);
  updateDateLabel();
  if (route.startsWith("lesson-")) window.HeapwiseLessonRenderer.initializeArrayDemos(page);
  updateProgressChrome();
  document.title = route === "labs"
    ? "Interactive Laboratories — Nexus Education"
    : route.startsWith("lesson-") && window.HeapwiseLessons[route]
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
