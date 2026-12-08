(() => {
const bank = window.HeapwiseQuestionBank;
const STORAGE_KEY = "nexus.assessment.v1";
const VERSION = 1;
const MODULE_IDS = Array.from({ length: 11 }, (_, index) => String(index + 1).padStart(2, "0"));
const LEVELS = ["easy", "medium", "hard"];
const MIN_TOPIC_ATTEMPTS = 3;

function blankStore() {
  return { version: VERSION, history: [], activeExam: null, activePractice: null, seenQuestionIds: [] };
}

function validHistory(history) {
  return Array.isArray(history) ? history.filter((session) => session && typeof session.id === "string" && ["practice", "exam"].includes(session.type) && Array.isArray(session.responses) && session.responses.every((response) => response && typeof response === "object" && Array.isArray(response.options) && Array.isArray(response.answer) && (response.selected === null || Array.isArray(response.selected)))) : [];
}

function sanitizeActive(active) {
  if (!active || typeof active !== "object" || !Array.isArray(active.questionIds)) return null;
  const questionIds = [...new Set(active.questionIds.filter((id) => typeof id === "string" && bank.byId.has(id)))];
  if (!questionIds.length || !active.answers || typeof active.answers !== "object" || Array.isArray(active.answers)) return null;
  const answers = {};
  for (const id of questionIds) {
    const selected = active.answers[id];
    if (Array.isArray(selected)) answers[id] = [...new Set(selected.filter((index) => Number.isInteger(index) && index >= 0 && index < bank.byId.get(id).options.length))];
  }
  const config = active.config && typeof active.config === "object" ? active.config : {};
  return {
    ...active,
    id: typeof active.id === "string" ? active.id : `restored-${Date.now()}`,
    questionIds,
    answers,
    flags: Array.isArray(active.flags) ? active.flags.filter((id) => questionIds.includes(id)) : [],
    submittedIds: Array.isArray(active.submittedIds) ? active.submittedIds.filter((id) => questionIds.includes(id)) : [],
    currentIndex: Math.max(0, Math.min(questionIds.length - 1, Math.floor(Number(active.currentIndex) || 0))),
    startedAt: typeof active.startedAt === "string" ? active.startedAt : new Date().toISOString(),
    config: { ...config, feedback: config.feedback === "end" ? "end" : "immediate", moduleIds: Array.isArray(config.moduleIds) ? config.moduleIds.filter((id) => MODULE_IDS.includes(id)) : MODULE_IDS },
    expiresAt: Number.isFinite(Number(active.expiresAt)) ? Number(active.expiresAt) : Date.now()
  };
}

function normalizeStore(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return blankStore();
  const active = sanitizeActive(value.activeExam);
  const practice = sanitizeActive(value.activePractice);
  return {
    version: VERSION,
    history: validHistory(value.history),
    activeExam: active,
    activePractice: practice,
    seenQuestionIds: Array.isArray(value.seenQuestionIds) ? value.seenQuestionIds.filter((id) => typeof id === "string").slice(-120) : []
  };
}

function createStore(storage = globalThis.localStorage) {
  function read() {
    try { return normalizeStore(JSON.parse(storage?.getItem(STORAGE_KEY) || "null")); }
    catch { return blankStore(); }
  }
  function write(next) {
    const normalized = normalizeStore(next);
    try { storage?.setItem(STORAGE_KEY, JSON.stringify(normalized)); return { ok: true, store: normalized }; }
    catch { return { ok: false, store: normalized, error: "This browser could not save assessment data. Check available site storage." }; }
  }
  return { read, write, clear() { try { storage?.removeItem(STORAGE_KEY); return true; } catch { return false; } } };
}

function moduleId(value) {
  const id = String(value).padStart(2, "0");
  return MODULE_IDS.includes(id) ? id : null;
}

function selectQuestions(source = bank.questions, filters = {}, random = Math.random) {
  let pool = source.filter((question) => {
    if (filters.moduleIds?.length && !filters.moduleIds.includes(question.moduleId)) return false;
    if (filters.topics?.length && !filters.topics.includes(question.topic)) return false;
    if (filters.difficulties?.length && !filters.difficulties.includes(question.difficulty)) return false;
    if (filters.types?.length && !filters.types.includes(question.type)) return false;
    return true;
  });
  const count = Math.max(0, Math.min(Number(filters.count) || 0, pool.length));
  for (let index = pool.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [pool[index], pool[other]] = [pool[other], pool[index]];
  }
  return pool.slice(0, count);
}

function evaluateAnswer(question, selection) {
  if (!question || !Array.isArray(selection)) return false;
  const selected = [...new Set(selection)].sort((a, b) => a - b);
  const correct = [...question.answer].sort((a, b) => a - b);
  return selected.length === correct.length && selected.every((value, index) => value === correct[index]);
}

function difficultyQuotas(count, distribution = "balanced") {
  const ratios = distribution === "foundation" ? [0.55, 0.35, 0.10] : distribution === "challenge" ? [0.15, 0.5, 0.35] : [0.35, 0.45, 0.2];
  const base = ratios.map((ratio) => Math.floor(ratio * count));
  const remainderOrder = ratios.map((ratio, index) => ({ index, remainder: ratio * count - base[index] })).sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  for (let index = 0; base.reduce((sum, value) => sum + value, 0) < count; index += 1) base[remainderOrder[index % remainderOrder.length].index] += 1;
  return Object.fromEntries(LEVELS.map((level, index) => [level, base[index]]));
}

function selectExamQuestions(source = bank.questions, { moduleIds = MODULE_IDS, count = 10, distribution = "balanced", random = Math.random } = {}) {
  const modules = moduleIds.map(moduleId).filter(Boolean);
  let pool = source.filter((question) => modules.includes(question.moduleId));
  const target = Math.min(Math.max(1, Number(count) || 1), pool.length);
  const quotas = difficultyQuotas(target, distribution);
  const chosen = [];
  for (const level of LEVELS) {
    const candidates = pool.filter((question) => question.difficulty === level);
    shuffle(candidates, random);
    chosen.push(...candidates.slice(0, quotas[level]));
  }
  if (chosen.length < target) {
    const used = new Set(chosen.map((question) => question.id));
    const remaining = pool.filter((question) => !used.has(question.id));
    shuffle(remaining, random);
    chosen.push(...remaining.slice(0, target - chosen.length));
  }
  shuffle(chosen, random);
  return chosen;
}

function shuffle(items, random = Math.random) {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [items[index], items[other]] = [items[other], items[index]];
  }
  return items;
}

function questionSnapshot(question, selected = null, flagged = false) {
  return {
    questionId: question.id, moduleId: question.moduleId, topic: question.topic,
    difficulty: question.difficulty, type: question.type, prompt: question.prompt,
    options: [...question.options], answer: [...question.answer], explanation: question.explanation,
    lessonSection: question.lessonSection || "", selected: Array.isArray(selected) ? [...selected] : null,
    correct: Array.isArray(selected) ? evaluateAnswer(question, selected) : false, flagged: Boolean(flagged)
  };
}

function makeSessionRecord({ id, type, questions, answers = {}, flags = [], moduleIds = [], startedAt, finishedAt = new Date().toISOString(), durationSeconds = 0 }) {
  const responses = questions.map((question) => questionSnapshot(question, answers[question.id] ?? null, flags.includes(question.id)));
  const correct = responses.filter((response) => response.correct).length;
  const attempted = responses.filter((response) => response.selected?.length).length;
  return {
    id: id || `assessment-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type, startedAt: startedAt || finishedAt, finishedAt, moduleIds: [...new Set(moduleIds.length ? moduleIds : questions.map((question) => question.moduleId))],
    questionCount: responses.length, attempted, correct, incorrect: attempted - correct,
    unanswered: responses.length - attempted, score: responses.length ? Math.round((correct / responses.length) * 100) : 0,
    accuracy: attempted ? Math.round((correct / attempted) * 100) : 0,
    durationSeconds: Math.max(0, Math.floor(Number(durationSeconds) || 0)), responses
  };
}

function recordOnce(store, record) {
  const exists = store.history.some((item) => item.id === record.id);
  if (exists) return { store, inserted: false };
  return { store: { ...store, history: [...store.history, record].slice(-250) }, inserted: true };
}

function clampQuestionIndex(index, count) {
  if (!count) return 0;
  return Math.max(0, Math.min(count - 1, Math.floor(Number(index) || 0)));
}

function toggleFlag(flags, questionId) {
  const current = Array.isArray(flags) ? [...new Set(flags)] : [];
  return current.includes(questionId) ? current.filter((id) => id !== questionId) : [...current, questionId];
}

function remainingSeconds(expiresAt, now = Date.now()) {
  return Math.max(0, Math.ceil((Number(expiresAt) - Number(now)) / 1000));
}

function isExamExpired(expiresAt, now = Date.now()) {
  return !Number.isFinite(Number(expiresAt)) || Number(now) >= Number(expiresAt);
}

function calculateAnalytics(history = []) {
  const sessions = validHistory(history).slice().sort((a, b) => String(a.finishedAt).localeCompare(String(b.finishedAt)));
  const responses = sessions.flatMap((session) => session.responses);
  const attempted = responses.filter((response) => Array.isArray(response.selected) && response.selected.length > 0);
  const correct = attempted.filter((response) => response.correct).length;
  const scores = sessions.map((session) => Number(session.score) || 0);
  const byModule = aggregate(attempted, (response) => response.moduleId);
  const byTopic = aggregate(attempted, (response) => `${response.moduleId}|${response.topic}`);
  const recent = sessions.slice(-10).map((session) => ({ id: session.id, type: session.type, date: session.finishedAt, score: Number(session.score) || 0 }));
  const weakTopics = Object.values(byTopic).filter((item) => item.attempts >= MIN_TOPIC_ATTEMPTS && item.accuracy < 60).sort((a, b) => a.accuracy - b.accuracy || b.attempts - a.attempts);
  return {
    totalQuestions: attempted.length, correct, incorrect: attempted.length - correct,
    accuracy: attempted.length ? Math.round((correct / attempted.length) * 100) : 0,
    sessions: sessions.length, exams: sessions.filter((session) => session.type === "exam").length,
    averageScore: scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0,
    bestScore: scores.length ? Math.max(...scores) : 0,
    byModule, byTopic, weakTopics, recent, minimumTopicAttempts: MIN_TOPIC_ATTEMPTS
  };
}

function aggregate(responses, keyFor) {
  const groups = {};
  for (const response of responses) {
    const key = keyFor(response);
    const item = groups[key] || (groups[key] = { key, moduleId: response.moduleId, topic: response.topic, attempts: 0, correct: 0, accuracy: 0 });
    item.attempts += 1;
    if (response.correct) item.correct += 1;
  }
  for (const item of Object.values(groups)) item.accuracy = Math.round(item.correct / item.attempts * 100);
  return groups;
}

function selectAdaptiveQuestions(source, history, seenIds, count) {
  const analytics = calculateAnalytics(history);
  const weak = new Set(analytics.weakTopics.map((item) => `${item.moduleId}|${item.topic}`));
  const recentlyMissed = new Set(history.slice(-8).flatMap((session) => session.responses.filter((response) => !response.correct).map((response) => response.questionId)));
  const seenAt = new Map(seenIds.map((id, index) => [id, index]));
  let targetDifficulty = "easy";
  if (analytics.totalQuestions >= 5 && analytics.accuracy >= 80) targetDifficulty = "hard";
  else if (analytics.totalQuestions >= 3 && analytics.accuracy >= 60) targetDifficulty = "medium";
  const difficultyRank = { easy: 0, medium: 1, hard: 2 };
  const ranked = source.map((question) => {
    const age = seenAt.has(question.id) ? seenIds.length - seenAt.get(question.id) : 999;
    const recency = age > 25 ? 3 : age > 10 ? 2 : age > 0 ? 1 : 0;
    const recentPenalty = age <= 8 ? 160 : age <= 20 ? 40 : 0;
    return { question, score: (weak.has(`${question.moduleId}|${question.topic}`) ? 100 : 0) + (recentlyMissed.has(question.id) ? 45 : 0) + recency * 8 - recentPenalty - Math.abs(difficultyRank[question.difficulty] - difficultyRank[targetDifficulty]) * 4 };
  }).sort((a, b) => b.score - a.score || a.question.id.localeCompare(b.question.id));
  return ranked.slice(0, Math.min(count, ranked.length)).map((item) => item.question);
}

function validateBank(source = bank.questions) {
  const ids = new Set();
  const errors = [];
  for (const question of source) {
    if (ids.has(question.id)) errors.push(`Duplicate question id: ${question.id}`);
    ids.add(question.id);
    if (!MODULE_IDS.includes(question.moduleId)) errors.push(`Invalid module id on ${question.id}`);
    if (!question.topic || !LEVELS.includes(question.difficulty) || !bank.types.includes(question.type)) errors.push(`Missing or invalid metadata on ${question.id}`);
    if (!Array.isArray(question.options) || question.options.length < 2 || !Array.isArray(question.answer) || !question.answer.length || question.answer.some((index) => !Number.isInteger(index) || index < 0 || index >= question.options.length)) errors.push(`Invalid answer/options on ${question.id}`);
    if (!question.explanation || !question.prompt) errors.push(`Missing question text on ${question.id}`);
  }
  return errors;
}

window.HeapwiseAssessmentCore = {
  STORAGE_KEY, VERSION, MODULE_IDS, LEVELS, MIN_TOPIC_ATTEMPTS, blankStore, normalizeStore, createStore,
  moduleId, selectQuestions, selectExamQuestions, difficultyQuotas, evaluateAnswer, questionSnapshot, sanitizeActive,
  makeSessionRecord, recordOnce, clampQuestionIndex, toggleFlag, remainingSeconds, isExamExpired,
  calculateAnalytics, selectAdaptiveQuestions, validateBank
};
})();
