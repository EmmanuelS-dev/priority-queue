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
    return `<section class="catalog-group"><div class="section-heading"><div><h2>${group}</h2><p>${groupModules.length} ${groupModules.length === 1 ? "module" : "modules"} in this part of the course</p></div></div><div class="module-catalog">${groupModules.map((item) => `<article class="catalog-card"><span class="catalog-number">${item.id}</span><span><strong>${item.title}</strong><p>${item.detail}</p></span><span class="catalog-tag">Planned</span></article>`).join("")}</div></section>`;
  }).join("");
  return `${pageHeading("THE LEARNING PATH", "A course built step by step", "Eleven modules take you from foundational ideas to heaps, priority queues, and Heap Sort. Each lesson will pair clear explanations with examples and opportunities to try the idea yourself.")}<div class="callout" style="margin-bottom:20px"><span class="callout-icon" aria-hidden="true">✳</span><span><strong>Course map ready.</strong> Lesson content is the next build stage. These module outlines show how the complete course will fit together.</span></div>${cards}`;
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
  return `${pageHeading("YOUR LEARNING JOURNEY", "Your progress, at a glance.", "Your lesson, exercise, and quiz progress is stored in this browser, so it will be here when you come back.")}<section class="progress-summary" aria-label="Learning progress summary"><article class="summary-tile"><span>Course completed</span><strong>${summary.percent}%</strong></article><article class="summary-tile"><span>Lessons completed</span><strong>${summary.completedLessons}</strong></article><article class="summary-tile"><span>Knowledge checks tried</span><strong>${summary.quizCount}</strong></article></section><section class="content-panel"><div class="section-heading"><div><h2>Course progress</h2><p>${modules.length} modules · progress is saved locally on this device</p></div>${summary.completedLessons || summary.quizCount || summary.exerciseCount ? '<button class="button button-secondary" type="button" data-action="reset-progress">Reset progress</button>' : ""}</div><div class="callout"><span class="callout-icon" aria-hidden="true">✳</span><span>Learning progress will begin to fill in when lesson content is available. For now, you can explore the course map and see how the course is structured.</span></div></section>`;
}

function renderAbout() {
  return `${pageHeading("ABOUT HEAPWISE", "A solid foundation makes everything easier.", "Heapwise is a self-paced course for undergraduate students who know introductory C and want to understand priority queues, heaps, and Heap Sort with confidence.")}<section class="content-panel"><div class="section-heading"><div><h2>How the course is organized</h2><p>Concepts build on each other, so you can see the reason behind each operation.</p></div></div><div class="module-catalog"><article class="catalog-card"><span class="catalog-number">01</span><span><strong>Start from what you know</strong><p>Begin with data structures, arrays, familiar linear structures, and tree fundamentals.</p></span></article><article class="catalog-card"><span class="catalog-number">02</span><span><strong>See how the structure behaves</strong><p>Follow operations with diagrams, step-by-step explanations, and runnable C examples.</p></span></article><article class="catalog-card"><span class="catalog-number">03</span><span><strong>Practice with feedback</strong><p>Try visual labs, dry runs, exercises, and knowledge checks as you progress.</p></span></article><article class="catalog-card"><span class="catalog-number">04</span><span><strong>Keep your own pace</strong><p>Your learning position and completed work will be saved in this browser.</p></span></article></div></section>`;
}

function renderRoute(route) {
  setActiveRoute(route);
  if (route === "overview") page.innerHTML = renderDashboard();
  else if (route === "modules") page.innerHTML = renderModuleCatalog();
  else if (route === "progress") page.innerHTML = renderProgress();
  else if (route === "about") page.innerHTML = renderAbout();
  else page.innerHTML = renderHub(hubs[route] || hubs.labs);
  updateDateLabel();
  updateProgressChrome();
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
  const resetButton = event.target.closest('[data-action="reset-progress"]');
  if (!resetButton) return;
  clearProgress();
  renderRoute("progress");
  showToast("Learning progress has been reset.");
});
themeButton.addEventListener("click", () => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
applyTheme(getTheme());
renderRoute(routeFromLocation());
})();
