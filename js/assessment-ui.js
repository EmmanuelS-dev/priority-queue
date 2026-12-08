(() => {
const Core = window.HeapwiseAssessmentCore;
const Bank = window.HeapwiseQuestionBank;
const { modules } = window.HeapwiseCurriculum;
const storeApi = Core.createStore();
const escapeHtml = (value) => String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
let currentMode = "practice";
let selectedReviewId = null;
let confirmClearHistory = false;
let clock = null;

function saveStore(store) {
  const result = storeApi.write(store);
  if (!result.ok) announce(result.error);
  return result.store;
}

function announce(message) {
  const status = document.querySelector(".assessment-status");
  if (status) status.textContent = message;
}

function getOptions(id, selected = []) {
  return Bank.questions.filter((question) => selected.includes(question.moduleId) || !selected.length);
}

function moduleFilters(checked = Core.MODULE_IDS) {
  return `<fieldset class="assessment-module-filter"><legend>Modules</legend><div class="assessment-module-grid">${modules.map((module) => `<label><input type="checkbox" name="modules" value="${module.id}" ${checked.includes(module.id) ? "checked" : ""}><span>${module.id}</span> ${escapeHtml(module.title)}</label>`).join("")}</div></fieldset>`;
}

function topicOptions(moduleIds = Core.MODULE_IDS) {
  return [...new Set(Bank.questions.filter((question) => moduleIds.includes(question.moduleId)).map((question) => question.topic))].sort((a, b) => a.localeCompare(b));
}

function multiSelect(label, name, options, id, size = 4) {
  return `<label class="assessment-field"><span>${label}</span><select id="${id}" name="${name}" multiple size="${size}">${options.map((option) => `<option value="${escapeHtml(option.value)}">${escapeHtml(option.label)}</option>`).join("")}</select><small>Use Ctrl (Windows) or Command (Mac) to select more than one; leave empty for all.</small></label>`;
}

function tabs(mode) {
  const items = [["practice", "Practice"], ["exam", "Mock examination"], ["review", "Results & analysis"]];
  return `<nav class="assessment-tabs" aria-label="Assessment modes" role="tablist">${items.map(([key, label]) => `<button type="button" role="tab" aria-selected="${key === mode}" class="assessment-tab ${key === mode ? "is-active" : ""}" data-assessment-action="mode" data-mode="${key}">${label}</button>`).join("")}</nav>`;
}

function activeExamBanner(activeExam, mode) {
  if (!activeExam || mode === "exam") return "";
  const remaining = Math.max(0, Math.ceil((activeExam.expiresAt - Date.now()) / 1000));
  return `<aside class="assessment-resume"><span><strong>Mock examination in progress</strong><small>${Math.ceil(remaining / 60)} minutes remaining. Your responses are saved in this browser.</small></span><button class="button button-secondary" type="button" data-assessment-action="mode" data-mode="exam">Resume examination</button></aside>`;
}

function renderPracticeSetup(store) {
  const questionCount = Math.min(10, Bank.questions.length);
  const activePractice = store.activePractice;
  const continueCard = activePractice ? `<aside class="assessment-resume"><span><strong>Practice session in progress</strong><small>${activePractice.questionIds.length} questions · saved responses are available to continue.</small></span><button class="button button-secondary" type="button" data-assessment-action="continue-practice">Continue practice</button></aside>` : "";
  return `${continueCard}<section class="assessment-intro"><div><span class="eyebrow">FOCUSED PRACTICE</span><h2>Choose what to work on.</h2><p>Build a short set across the course or narrow it to a module, topic, difficulty, or question style. Correct answers stay hidden until you submit.</p></div><span class="assessment-count"><strong>${Bank.questions.length}</strong><small>authored questions · 11 modules</small></span></section>
  <form class="assessment-config" id="practice-config"><div class="assessment-config-main">${moduleFilters()}<div class="assessment-config-fields">${multiSelect("Topics", "topics", topicOptions().map((topic) => ({ value: topic, label: topic })), "assess-topics")}<div class="assessment-fields-row"><label class="assessment-field"><span>Difficulty</span><select id="assess-difficulty" name="difficulty"><option value="all">All levels</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label><label class="assessment-field"><span>Question type</span><select id="assess-type" name="type"><option value="all">All types</option>${Bank.types.map((type) => `<option value="${type}">${escapeHtml(type.replaceAll("-", " "))}</option>`).join("")}</select></label><label class="assessment-field"><span>Number of questions</span><input type="number" name="count" min="1" max="${Bank.questions.length}" value="${questionCount}" required></label></div>
  <div class="assessment-fields-row"><label class="assessment-field"><span>Feedback timing</span><select name="feedback"><option value="immediate">After each answer</option><option value="end">At the end of the set</option></select></label><label class="assessment-check-field"><input type="checkbox" name="adaptive"><span><strong>Focused review</strong><small>Prioritize missed questions, topics with enough low-scoring attempts, and questions you have not seen recently.</small></span></label></div>
  <button class="button button-primary" type="submit">Build practice set <span aria-hidden="true">→</span></button><p class="assessment-status" role="status" aria-live="polite"></p></div></div></form>`;
}

function renderExamSetup(store) {
  const active = store.activeExam;
  const resume = active ? `<aside class="assessment-resume"><span><strong>Unsubmitted examination found</strong><small>It remains active until its original deadline, including while you visit another page.</small></span><button class="button button-secondary" type="button" data-assessment-action="resume-exam">Resume examination</button></aside>` : "";
  return `${resume}<section class="assessment-intro"><div><span class="eyebrow">TIMED · CLOSED FEEDBACK</span><h2>Set up a mock examination.</h2><p>The timer continues across question navigation and refresh. Correct answers and explanations remain hidden until submission.</p></div></section>
  <form class="assessment-config" id="exam-config"><div class="assessment-config-main">${moduleFilters()}<div class="assessment-config-fields"><div class="assessment-fields-row"><label class="assessment-field"><span>Duration</span><select name="duration"><option value="15">15 minutes</option><option value="30" selected>30 minutes</option><option value="45">45 minutes</option><option value="60">60 minutes</option></select></label><label class="assessment-field"><span>Question count</span><input type="number" name="count" min="5" max="30" value="10" required></label><label class="assessment-field"><span>Difficulty distribution</span><select name="distribution"><option value="balanced">Balanced · 35% easy / 45% medium / 20% hard</option><option value="foundation">Foundation · 55% easy / 35% medium / 10% hard</option><option value="challenge">Challenge · 15% easy / 50% medium / 35% hard</option></select></label></div><button class="button button-primary" type="submit" ${active ? "disabled" : ""}>Start mock examination <span aria-hidden="true">→</span></button><p class="assessment-status" role="status" aria-live="polite">${active ? "Resume or end the saved attempt before starting another examination." : "Choose one or more modules. The requested question count is capped by questions available in those modules."}</p></div></div></form>`;
}

function renderSessionQuestion(session, question, mode, index, config) {
  if (!question) return `<p class="callout">This session references an unavailable question. Its recorded result remains in your history.</p>`;
  const exam = mode === "exam";
  const selected = session.answers[question.id] || [];
  const submitted = (session.submittedIds || []).includes(question.id);
  const flagged = session.flags.includes(question.id);
  const type = question.type === "multiple" ? "checkbox" : "radio";
  const answerOptions = question.options.map((option, optionIndex) => `<label class="assessment-option ${selected.includes(optionIndex) ? "is-selected" : ""}"><input type="${type}" name="answer-${question.id}" value="${optionIndex}" data-assessment-answer="${question.id}" ${selected.includes(optionIndex) ? "checked" : ""} ${submitted && !exam ? "disabled" : ""}><span class="assessment-option-marker">${type === "radio" ? String.fromCharCode(65 + optionIndex) : "✓"}</span><span>${escapeHtml(option)}</span></label>`).join("");
  let feedback = "";
  if (!exam && submitted && config.feedback === "immediate") {
    const correct = Core.evaluateAnswer(question, selected);
    feedback = `<div class="assessment-feedback ${correct ? "is-correct" : "is-incorrect"}" role="status"><strong>${correct ? "Correct." : "Not quite yet."}</strong><p>${escapeHtml(question.explanation)}</p><p>Answer: ${question.answer.map((answerIndex) => escapeHtml(question.options[answerIndex])).join("; ")}</p><a href="#lesson-${question.moduleId}">Review Module ${question.moduleId}, ${escapeHtml(question.topic)} →</a></div>`;
  } else if (!exam && submitted && config.feedback === "end") {
    feedback = `<p class="assessment-feedback is-prompt" role="status">Answer saved. Explanations are held until you finish the set.</p>`;
  }
  return `<article class="assessment-question"><div class="assessment-question-meta"><span>MODULE ${question.moduleId} · ${escapeHtml(question.topic)}</span><span>${escapeHtml(question.difficulty)} · ${escapeHtml(question.type.replaceAll("-", " "))}</span></div><fieldset><legend><span class="assessment-question-number">${String(index + 1).padStart(2, "0")}</span>${escapeHtml(question.prompt)}</legend><div class="assessment-options">${answerOptions}</div></fieldset>${feedback}</article>`;
}

function renderQuestionNav(session, questions, index, exam) {
  return `<nav class="assessment-question-nav" aria-label="Question navigation"><strong>Questions</strong><div>${questions.map((question, questionIndex) => {
    const answered = Boolean(session.answers[question.id]?.length);
    const flagged = session.flags.includes(question.id);
    const labels = [`Question ${questionIndex + 1}`, answered ? "answered" : "unanswered", flagged ? "marked for review" : "", questionIndex === index ? "current" : ""].filter(Boolean).join(", ");
    return `<button type="button" aria-label="${labels}" aria-current="${questionIndex === index ? "step" : "false"}" class="assessment-qnav ${answered ? "is-answered" : "is-unanswered"} ${flagged ? "is-flagged" : ""} ${questionIndex === index ? "is-current" : ""}" data-assessment-action="go-question" data-index="${questionIndex}">${questionIndex + 1}${flagged ? " ·" : ""}</button>`;
  }).join("")}</div><p><span class="qnav-dot is-answered"></span> answered <span class="qnav-dot is-flagged"></span> review</p></nav>`;
}

function renderPracticeSession(store) {
  const session = store.activePractice;
  const questions = session?.questionIds.map((id) => Bank.byId.get(id)).filter(Boolean) || [];
  if (!session || !questions.length) return renderPracticeSetup(store);
  const index = Math.min(session.currentIndex || 0, questions.length - 1);
  const question = questions[index];
  const answered = questions.filter((item) => session.answers[item.id]?.length).length;
  return `<section class="assessment-session-head"><div><span class="eyebrow">PRACTICE SET · ${answered} OF ${questions.length} ANSWERED</span><h2>Question ${index + 1} of ${questions.length}</h2><p>Choose an answer. Use Mark for review to return to a question before finishing.</p></div><button class="button button-quiet" type="button" data-assessment-action="exit-practice">Exit set</button></section><div class="assessment-session-layout"><div class="assessment-session-main">${renderSessionQuestion(session, question, "practice", index, session.config || { feedback: "immediate" })}<div class="assessment-session-actions"><button class="button button-quiet" type="button" data-assessment-action="previous-question" ${index === 0 ? "disabled" : ""}>← Previous</button><button class="button button-quiet" type="button" data-assessment-action="clear-answer" data-question="${question.id}" ${session.answers[question.id]?.length ? "" : "disabled"}>Clear selection</button><button class="button button-secondary" type="button" data-assessment-action="flag-question" data-question="${question.id}">${session.flags.includes(question.id) ? "Remove review mark" : "Mark for review"}</button>${session.config?.feedback === "immediate" ? `<button class="button button-secondary" type="button" data-assessment-action="submit-answer" data-question="${question.id}" ${session.submittedIds.includes(question.id) ? "disabled" : ""}>Submit answer</button>` : ""}<button class="button button-primary" type="button" data-assessment-action="next-question" ${index === questions.length - 1 ? "disabled" : ""}>Next question →</button><button class="button button-primary" type="button" data-assessment-action="finish-practice">Finish set</button></div></div>${renderQuestionNav(session, questions, index, false)}</div><p class="assessment-status" role="status" aria-live="polite"></p>`;
}

function renderExamSession(store) {
  const session = store.activeExam;
  const questions = session?.questionIds.map((id) => Bank.byId.get(id)).filter(Boolean) || [];
  if (!session || !questions.length) return renderExamSetup(store);
  const index = Math.min(session.currentIndex || 0, questions.length - 1);
  const question = questions[index];
  const remaining = Math.max(0, Math.ceil((session.expiresAt - Date.now()) / 1000));
  const answered = questions.filter((item) => session.answers[item.id]?.length).length;
  const confirmation = session.confirmSubmit ? `<div class="assessment-confirm" role="alertdialog" aria-labelledby="exam-confirm-title" aria-describedby="exam-confirm-copy"><div><h3 id="exam-confirm-title">Submit this examination?</h3><p id="exam-confirm-copy">${questions.length - answered} unanswered question${questions.length - answered === 1 ? "" : "s"} will be scored as incorrect. You cannot change answers after submission.</p><button class="button button-primary" type="button" data-assessment-action="confirm-submit-exam">Submit examination</button><button class="button button-quiet" type="button" data-assessment-action="cancel-submit-exam">Continue examination</button></div></div>` : "";
  return `<section class="exam-banner"><div><span class="eyebrow">MOCK EXAMINATION · ${answered}/${questions.length} ANSWERED</span><h2>Stay with the question.</h2><p>Answers and explanations are hidden until submission.</p></div><div class="exam-clock" aria-live="off"><span>TIME REMAINING</span><strong data-exam-clock>${formatClock(remaining)}</strong></div></section><div class="assessment-session-layout exam-layout"><div class="assessment-session-main">${renderSessionQuestion(session, question, "exam", index, {})}<div class="assessment-session-actions"><button class="button button-quiet" type="button" data-assessment-action="previous-question" ${index === 0 ? "disabled" : ""}>← Previous</button><button class="button button-secondary" type="button" data-assessment-action="clear-answer" data-question="${question.id}" ${session.answers[question.id]?.length ? "" : "disabled"}>Clear selection</button><button class="button button-secondary" type="button" data-assessment-action="flag-question" data-question="${question.id}">${session.flags.includes(question.id) ? "Remove review mark" : "Mark for review"}</button><button class="button button-primary" type="button" data-assessment-action="next-question" ${index === questions.length - 1 ? "disabled" : ""}>Next question →</button><button class="button button-primary" type="button" data-assessment-action="request-submit-exam">Submit examination</button></div></div>${renderQuestionNav(session, questions, index, true)}</div>${confirmation}<p class="assessment-status" role="status" aria-live="polite"></p>`;
}

function formatClock(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function renderStats(analytics) {
  const values = [["Accuracy", `${analytics.accuracy}%`], ["Questions answered", analytics.totalQuestions], ["Practice sessions", analytics.sessions - analytics.exams], ["Exams completed", analytics.exams], ["Average score", `${analytics.averageScore}%`], ["Best score", `${analytics.bestScore}%`]];
  return `<div class="assessment-stat-grid">${values.map(([label, value]) => `<article><span>${label}</span><strong>${value}</strong></article>`).join("")}</div>`;
}

function renderResults(session) {
  if (!session) return "";
  const date = new Date(session.finishedAt).toLocaleString();
  const type = session.type === "exam" ? "Mock examination" : "Practice set";
  const moduleGroups = new Map();
  for (const response of session.responses) {
    const item = moduleGroups.get(response.moduleId) || { moduleId: response.moduleId, total: 0, attempted: 0, correct: 0 };
    item.total += 1;
    if (response.selected?.length) item.attempted += 1;
    if (response.correct) item.correct += 1;
    moduleGroups.set(response.moduleId, item);
  }
  const moduleRows = [...moduleGroups.values()].sort((a, b) => a.moduleId.localeCompare(b.moduleId));
  return `<section class="assessment-result"><div class="assessment-result-head"><span class="eyebrow">${type.toUpperCase()} · ${escapeHtml(date)}</span><h2>${session.score}% <small>score</small></h2><p>${session.correct} correct · ${session.incorrect} incorrect · ${session.unanswered} unanswered · ${Math.round(session.durationSeconds / 60)} min</p></div><div class="assessment-result-details"><h3>By module</h3>${moduleRows.map((item) => `<div class="assessment-performance-row"><span>Module ${item.moduleId} · ${escapeHtml(modules.find((module) => module.id === item.moduleId)?.title || "")} <small>${item.attempted}/${item.total} answered</small></span><strong>${item.correct}/${item.total} · ${Math.round(item.correct / item.total * 100)}%</strong></div>`).join("")}</div></section>`;
}

function renderResponseReview(response) {
  if (!response) return "";
  const selected = response.selected || [];
  return `<article class="assessment-review-item ${response.correct ? "is-correct" : "is-incorrect"}"><div class="assessment-question-meta"><span>MODULE ${response.moduleId} · ${escapeHtml(response.topic)}</span><span>${escapeHtml(response.difficulty)} · ${escapeHtml(response.type.replaceAll("-", " "))}</span></div><h3>${escapeHtml(response.prompt)}</h3><p class="review-result-label">${response.correct ? "Correct" : selected.length ? "Incorrect" : "Unanswered"}${response.flagged ? " · Marked for review" : ""}</p><dl><dt>Your answer</dt><dd>${selected.length ? selected.map((index) => escapeHtml(response.options[index] ?? "Unknown option")).join("; ") : "No answer"}</dd><dt>Correct answer</dt><dd>${response.answer.map((index) => escapeHtml(response.options[index] ?? "Unknown option")).join("; ")}</dd><dt>Why</dt><dd>${escapeHtml(response.explanation)}</dd></dl><a class="text-link" href="#lesson-${response.moduleId}">Review Module ${response.moduleId} · ${escapeHtml(response.topic)} →</a></article>`;
}

function renderReview(store) {
  const analytics = Core.calculateAnalytics(store.history);
  const selected = store.history.find((session) => session.id === selectedReviewId) || null;
  const allTopics = Object.values(analytics.byTopic).sort((a, b) => a.moduleId.localeCompare(b.moduleId) || a.topic.localeCompare(b.topic));
  const sessionList = store.history.slice().reverse();
  const recentMax = Math.max(100, ...analytics.recent.map((item) => item.score));
  const recs = analytics.weakTopics.length ? analytics.weakTopics.slice(0, 3).map((item) => `<li><a href="#lesson-${item.moduleId}">Revisit Module ${item.moduleId} · ${escapeHtml(item.topic)}</a><span>${item.accuracy}% across ${item.attempts} attempts</span><button type="button" class="text-link-button" data-assessment-action="practice-topic" data-module="${item.moduleId}" data-topic="${escapeHtml(item.topic)}">Practise topic</button></li>`).join("") : analytics.totalQuestions < Core.MIN_TOPIC_ATTEMPTS ? `<li class="analytics-insufficient">Topic recommendations appear after at least ${Core.MIN_TOPIC_ATTEMPTS} answered questions in a topic. Current total: ${analytics.totalQuestions}.</li>` : `<li class="analytics-insufficient">No topic has crossed the review threshold (at least ${Core.MIN_TOPIC_ATTEMPTS} attempts with under 60% accuracy). Continue practising to keep this current.</li>`;
  const clearDialog = confirmClearHistory ? `<div class="assessment-confirm" role="alertdialog" aria-labelledby="clear-history-title" aria-describedby="clear-history-copy"><div><h3 id="clear-history-title">Clear completed assessment history?</h3><p id="clear-history-copy">This removes saved results and seen-question history from this browser. Course completion, lesson quizzes, exercises, and any active session remain unchanged.</p><button class="button button-primary" type="button" data-assessment-action="confirm-clear-history">Clear completed history</button><button class="button button-quiet" type="button" data-assessment-action="cancel-clear-history">Keep history</button></div></div>` : "";
  return `${selected ? renderResults(selected) : ""}<section class="assessment-analysis"><div class="section-heading"><div><span class="eyebrow">FROM COMPLETED SESSIONS</span><h2>Performance, with context.</h2><p>Accuracy uses answered questions; scores count unanswered items as incorrect. Topic recommendations require at least ${Core.MIN_TOPIC_ATTEMPTS} answered questions.</p></div><button class="button button-quiet" type="button" data-assessment-action="request-clear-history" ${store.history.length ? "" : "disabled"}>Clear completed history</button></div>${renderStats(analytics)}
  <div class="assessment-analysis-grid"><section class="assessment-analysis-panel"><h3>Recent session scores</h3>${analytics.recent.length ? `<div class="assessment-trend" role="img" aria-label="Recent assessment scores, from oldest to newest">${analytics.recent.map((item, index) => `<div title="${escapeHtml(item.type)} ${item.score}%"><span style="height:${Math.max(5, item.score / recentMax * 100)}%"></span><small>${index + 1}</small></div>`).join("")}</div><p class="assessment-caption">Each bar is a completed session score, oldest at left. Unanswered items count as incorrect.</p>` : `<p>No completed sessions yet. Finish a practice set or mock exam to see your trend.</p>`}</section>
  <section class="assessment-analysis-panel"><h3>Recommendations</h3><ul class="assessment-recommendations">${recs}</ul>${analytics.weakTopics.length ? `<button class="button button-secondary" type="button" data-assessment-action="start-adaptive">Start focused review</button>` : ""}</section></div>
  <section class="assessment-analysis-panel"><h3>Module performance</h3><div class="assessment-table-wrap"><table class="assessment-table"><thead><tr><th>Module</th><th>Answered</th><th>Correct</th><th>Accuracy</th></tr></thead><tbody>${modules.map((module) => { const item = analytics.byModule[module.id]; return `<tr><th>Module ${module.id} · ${escapeHtml(module.title)}</th><td>${item?.attempts || 0}</td><td>${item ? `${item.correct}/${item.attempts}` : "—"}</td><td>${item ? `${item.accuracy}%` : "Not yet measured"}</td></tr>`; }).join("")}</tbody></table></div></section>
  <section class="assessment-analysis-panel"><h3>Topic strengths and review areas</h3><div class="assessment-topic-grid">${allTopics.length ? allTopics.map((item) => `<article><span>Module ${item.moduleId} · ${escapeHtml(item.topic)}</span><strong>${item.accuracy}%</strong><small>${item.attempts} answered · ${item.correct} correct</small></article>`).join("") : `<p>Topic performance will appear after your first completed session.</p>`}</div></section>
  <section class="assessment-analysis-panel"><h3>Session history</h3>${sessionList.length ? `<div class="assessment-history-list">${sessionList.map((session) => `<button type="button" class="assessment-history-row ${selected?.id === session.id ? "is-active" : ""}" data-assessment-action="view-session" data-session="${escapeHtml(session.id)}"><span><strong>${session.type === "exam" ? "Mock examination" : "Practice set"}</strong><small>${escapeHtml(new Date(session.finishedAt).toLocaleString())} · ${session.questionCount} questions</small></span><strong>${session.score}%</strong></button>`).join("")}</div>` : `<p>No saved assessment sessions yet.</p>`}</section>
  ${selected ? `<section class="assessment-analysis-panel"><div class="section-heading"><div><h3>Question-by-question review</h3><p>Selected answer, correct answer, explanation, topic, and route back to the lesson.</p></div></div><div class="assessment-review-list">${selected.responses.map(renderResponseReview).join("")}</div></section>` : ""}</section>${clearDialog}`;
}

function renderPortal(route = "practice", mode = "practice") {
  currentMode = mode;
  const store = storeApi.read();
  const heading = route === "quizzes" ? ` <div class="assessment-callout"><span>Ready for a longer assessment?</span><a class="button button-secondary" href="#practice">Open practice and mock examinations →</a></div>` : "";
  let content = mode === "exam" ? (store.activeExam ? renderExamSession(store) : renderExamSetup(store)) : mode === "review" ? renderReview(store) : (store.activePractice ? renderPracticeSession(store) : renderPracticeSetup(store));
  return `<div class="assessment-app" data-assessment-route="${route}">${`<header class="page-heading"><div class="welcome-kicker">ASSESSMENT &amp; PRACTICE</div><h1>Learn it. Test it. Understand the result.</h1><p>Practice independently, sit a timed mock examination, and use your completed work to decide what to revisit. Results stay in this browser.</p></header>`}${tabs(mode)}${heading}${activeExamBanner(store.activeExam, mode)}${content}</div>`;
}

function persistActive(kind, active) {
  const store = storeApi.read();
  const key = kind === "exam" ? "activeExam" : "activePractice";
  return saveStore({ ...store, [key]: active });
}

function readForm(form) {
  const data = new FormData(form);
  const moduleIds = data.getAll("modules").map(Core.moduleId).filter(Boolean);
  return { moduleIds, data };
}

function startPractice(form) {
  const { moduleIds, data } = readForm(form);
  const allowedModules = moduleIds.length ? moduleIds : Core.MODULE_IDS;
  const difficulty = data.get("difficulty");
  const type = data.get("type");
  const topics = data.getAll("topics");
  const count = Math.max(1, Math.min(Bank.questions.length, Number(data.get("count")) || 1));
  const filters = { moduleIds: allowedModules, topics, difficulties: difficulty === "all" ? [] : [difficulty], types: type === "all" ? [] : [type], count };
  const store = storeApi.read();
  const pool = Bank.questions.filter((question) => (!filters.moduleIds.length || filters.moduleIds.includes(question.moduleId)) && (!topics.length || topics.includes(question.topic)) && (!filters.difficulties.length || filters.difficulties.includes(question.difficulty)) && (!filters.types.length || filters.types.includes(question.type)));
  const target = Math.min(count, pool.length);
  const questions = data.get("adaptive") === "on"
    ? Core.selectAdaptiveQuestions(pool, store.history, store.seenQuestionIds, target)
    : Core.selectQuestions(pool, { count: target });
  if (!questions.length) { announce("No questions match those filters. Try more modules, topics, or question types."); return; }
  const now = new Date().toISOString();
  const active = { id: sessionId(), questionIds: questions.map((question) => question.id), answers: {}, flags: [], submittedIds: [], currentIndex: 0, startedAt: now, config: { feedback: data.get("feedback") || "immediate", adaptive: data.get("adaptive") === "on", moduleIds: allowedModules, topics, difficulties: filters.difficulties, types: filters.types } };
  const nextStore = storeApi.read();
  nextStore.activePractice = active;
  nextStore.seenQuestionIds = [...nextStore.seenQuestionIds, ...active.questionIds].slice(-120);
  saveStore(nextStore);
  renderCurrent("practice");
}

function startExam(form) {
  const store = storeApi.read();
  if (store.activeExam) { announce("An examination is already active. Resume it or end that attempt first."); return; }
  const { moduleIds, data } = readForm(form);
  const selectedModules = moduleIds.length ? moduleIds : Core.MODULE_IDS;
  const count = Math.max(5, Math.min(30, Number(data.get("count")) || 10));
  const questions = Core.selectExamQuestions(Bank.questions, { moduleIds: selectedModules, count, distribution: data.get("distribution") || "balanced" });
  if (!questions.length) { announce("No questions are available for the selected modules."); return; }
  const minutes = Math.max(1, Math.min(120, Number(data.get("duration")) || 30));
  const now = Date.now();
  const active = { id: sessionId(), questionIds: questions.map((question) => question.id), answers: {}, flags: [], currentIndex: 0, startedAt: new Date(now).toISOString(), expiresAt: now + minutes * 60_000, durationSeconds: minutes * 60, moduleIds: selectedModules, distribution: data.get("distribution") || "balanced", confirmSubmit: false };
  store.activeExam = active;
  store.seenQuestionIds = [...store.seenQuestionIds, ...active.questionIds].slice(-120);
  saveStore(store);
  renderCurrent("exam");
  tickClock();
}

function sessionId() { return `assessment-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`; }
function currentQuestions(session) { return session.questionIds.map((id) => Bank.byId.get(id)).filter(Boolean); }

function updateSession(kind, mutate) {
  const store = storeApi.read();
  const key = kind === "exam" ? "activeExam" : "activePractice";
  if (!store[key]) return;
  store[key] = mutate({ ...store[key], answers: { ...store[key].answers }, flags: [...store[key].flags], ...(store[key].submittedIds ? { submittedIds: [...store[key].submittedIds] } : {}) });
  saveStore(store);
  renderCurrent(kind === "exam" ? "exam" : "practice");
}

function setAnswer(kind, questionId, selection) {
  const store = storeApi.read();
  const key = kind === "exam" ? "activeExam" : "activePractice";
  const session = store[key];
  if (!session || !session.questionIds.includes(questionId)) return;
  if (kind === "practice" && session.submittedIds.includes(questionId) && session.config.feedback === "immediate") return;
  session.answers[questionId] = [...new Set(selection)].sort((a, b) => a - b);
  saveStore(store);
}

function toggleFlag(kind, id) {
  updateSession(kind, (session) => {
    session.flags = Core.toggleFlag(session.flags, id);
    return session;
  });
}

function submitPracticeAnswer(questionId) {
  updateSession("practice", (session) => {
    if (!session.answers[questionId]?.length) { announce("Choose an answer before submitting it."); return session; }
    if (!session.submittedIds.includes(questionId)) session.submittedIds.push(questionId);
    return session;
  });
}

function goQuestion(kind, index) {
  updateSession(kind, (session) => {
    session.currentIndex = Core.clampQuestionIndex(index, session.questionIds.length);
    return session;
  });
}

function moveQuestion(kind, delta) {
  const session = storeApi.read()[kind === "exam" ? "activeExam" : "activePractice"];
  if (session) goQuestion(kind, session.currentIndex + delta);
}

function finishPractice() {
  const store = storeApi.read();
  const session = store.activePractice;
  if (!session) return;
  const record = Core.makeSessionRecord({ id: session.id, type: "practice", questions: currentQuestions(session), answers: session.answers, flags: session.flags, moduleIds: session.config.moduleIds, startedAt: session.startedAt, durationSeconds: Math.floor((Date.now() - Date.parse(session.startedAt)) / 1000) });
  const recorded = Core.recordOnce(store, record);
  recorded.store.activePractice = null;
  saveStore(recorded.store);
  selectedReviewId = record.id;
  renderCurrent("review");
}

function finishExam(auto = false) {
  const store = storeApi.read();
  const session = store.activeExam;
  if (!session) return;
  const record = Core.makeSessionRecord({ id: session.id, type: "exam", questions: currentQuestions(session), answers: session.answers, flags: session.flags, moduleIds: session.moduleIds, startedAt: session.startedAt, durationSeconds: Math.floor((Math.min(Date.now(), session.expiresAt) - Date.parse(session.startedAt)) / 1000) });
  const recorded = Core.recordOnce(store, record);
  recorded.store.activeExam = null;
  saveStore(recorded.store);
  selectedReviewId = record.id;
  if (auto) announce("Time expired. Your examination was submitted automatically.");
  renderCurrent("review");
}

function renderCurrent(mode = currentMode) {
  const page = document.querySelector("#page-content");
  if (!page) return;
  page.innerHTML = renderPortal("practice", mode);
  currentMode = mode;
  syncClock();
}

function syncClock() {
  if (clock) window.clearInterval(clock);
  const store = storeApi.read();
  if (!store.activeExam) { clock = null; return; }
  clock = window.setInterval(tickClock, 1000);
  tickClock();
}

function tickClock() {
  const store = storeApi.read();
  const active = store.activeExam;
  if (!active) { if (clock) window.clearInterval(clock); clock = null; return; }
  const remaining = Core.remainingSeconds(active.expiresAt, Date.now());
  const clockNode = document.querySelector("[data-exam-clock]");
  if (clockNode) clockNode.textContent = formatClock(remaining);
  if (Core.isExamExpired(active.expiresAt, Date.now())) finishExam(true);
}

function startAdaptive() {
  const store = storeApi.read();
  const questions = Core.selectAdaptiveQuestions(Bank.questions, store.history, store.seenQuestionIds, Math.min(10, Bank.questions.length));
  const now = new Date().toISOString();
  const active = { id: sessionId(), questionIds: questions.map((question) => question.id), answers: {}, flags: [], submittedIds: [], currentIndex: 0, startedAt: now, config: { feedback: "immediate", adaptive: true, moduleIds: Core.MODULE_IDS, topics: [], difficulties: [], types: [] } };
  store.activePractice = active;
  store.seenQuestionIds = [...store.seenQuestionIds, ...active.questionIds].slice(-120);
  saveStore(store);
  renderCurrent("practice");
}

function createFocusedTopic(module, topic) {
  const pool = Bank.questions.filter((question) => question.moduleId === module && question.topic === topic);
  if (!pool.length) return;
  const store = storeApi.read();
  const questions = Core.selectAdaptiveQuestions(pool, store.history, store.seenQuestionIds, pool.length);
  const now = new Date().toISOString();
  store.activePractice = { id: sessionId(), questionIds: questions.map((question) => question.id), answers: {}, flags: [], submittedIds: [], currentIndex: 0, startedAt: now, config: { feedback: "immediate", adaptive: true, moduleIds: [module], topics: [topic], difficulties: [], types: [] } };
  store.seenQuestionIds = [...store.seenQuestionIds, ...questions.map((question) => question.id)].slice(-120);
  saveStore(store);
  renderCurrent("practice");
}

function handleAction(action) {
  const button = action;
  const kind = storeApi.read().activeExam && currentMode === "exam" ? "exam" : "practice";
  switch (button.dataset.assessmentAction) {
    case "mode": currentMode = button.dataset.mode; selectedReviewId = null; renderCurrent(currentMode); break;
    case "continue-practice": currentMode = "practice"; renderCurrent("practice"); break;
    case "resume-exam": currentMode = "exam"; renderCurrent("exam"); break;
    case "previous-question": moveQuestion(kind, -1); break;
    case "next-question": moveQuestion(kind, 1); break;
    case "go-question": goQuestion(kind, button.dataset.index); break;
    case "flag-question": toggleFlag(kind, button.dataset.question); break;
    case "clear-answer": updateSession(kind, (session) => { delete session.answers[button.dataset.question]; if (session.submittedIds) session.submittedIds = session.submittedIds.filter((id) => id !== button.dataset.question); return session; }); break;
    case "submit-answer": submitPracticeAnswer(button.dataset.question); break;
    case "finish-practice": finishPractice(); break;
    case "exit-practice": { const store = storeApi.read(); store.activePractice = null; saveStore(store); renderCurrent("practice"); break; }
    case "request-submit-exam": updateSession("exam", (session) => { session.confirmSubmit = true; return session; }); break;
    case "cancel-submit-exam": updateSession("exam", (session) => { session.confirmSubmit = false; return session; }); break;
    case "confirm-submit-exam": finishExam(false); break;
    case "view-session": selectedReviewId = button.dataset.session; renderCurrent("review"); break;
    case "request-clear-history": confirmClearHistory = true; renderCurrent("review"); break;
    case "cancel-clear-history": confirmClearHistory = false; renderCurrent("review"); break;
    case "confirm-clear-history": { const store = storeApi.read(); store.history = []; store.seenQuestionIds = []; saveStore(store); selectedReviewId = null; confirmClearHistory = false; renderCurrent("review"); break; }
    case "start-adaptive": startAdaptive(); break;
    case "practice-topic": createFocusedTopic(button.dataset.module, button.dataset.topic); break;
    default: break;
  }
}

function init() {
  document.addEventListener("click", (event) => {
    const action = event.target.closest("[data-assessment-action]");
    if (action) handleAction(action);
  });
  document.addEventListener("submit", (event) => {
    if (event.target.id === "practice-config") { event.preventDefault(); startPractice(event.target); }
    if (event.target.id === "exam-config") { event.preventDefault(); startExam(event.target); }
  });
  document.addEventListener("change", (event) => {
    const target = event.target;
    if (target.matches("[data-assessment-answer]")) {
      const shell = target.closest(".assessment-app");
      const kind = shell?.querySelector(".exam-banner") ? "exam" : "practice";
      const questionId = target.dataset.assessmentAnswer;
      const inputs = [...shell.querySelectorAll(`[data-assessment-answer="${CSS.escape(questionId)}"]:checked`)];
      setAnswer(kind, questionId, inputs.map((input) => Number(input.value)));
      target.closest(".assessment-options")?.querySelectorAll(".assessment-option").forEach((label) => label.classList.toggle("is-selected", Boolean(label.querySelector("input")?.checked)));
      return;
    }
    if (target.matches(".assessment-config input[name='modules']")) {
      const form = target.closest("form");
      const selected = [...form.querySelectorAll("input[name='modules']:checked")].map((input) => input.value);
      const topics = topicOptions(selected.length ? selected : Core.MODULE_IDS);
      const topicsSelect = form.querySelector("#assess-topics");
      topicsSelect?.replaceChildren(...topics.map((topic) => { const option = document.createElement("option"); option.value = topic; option.textContent = topic; return option; }));
    }
  });
  document.addEventListener("beforeunload", (event) => {
    if (storeApi.read().activeExam) { event.preventDefault(); event.returnValue = ""; }
  });
  syncClock();
}

function renderLegacyEntry(route) {
  const store = storeApi.read();
  const active = store.activeExam;
  const banner = active ? `<aside class="assessment-resume"><span><strong>Timed mock examination in progress</strong><small>It continues while you use the lesson checks. Your answers remain saved.</small></span><a class="button button-secondary" href="#practice">Resume examination</a></aside>` : "";
  return `${banner}<section class="assessment-callout"><span>Want a focused set, timed mock exam, or performance analysis?</span><a class="button button-secondary" href="#practice">Open assessment practice →</a></section>`;
}

function analytics() { return Core.calculateAnalytics(storeApi.read().history); }
function getHistory() { return storeApi.read().history; }
function validateBank() { return Core.validateBank(Bank.questions); }
window.HeapwiseAssessment = { render: renderPortal, initialize: init, renderLegacyEntry, analytics, getHistory, validateBank };
init();
})();
