const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const context = { window: {}, Date, Math, Set, Map, Object, Array, Number, String, JSON, globalThis: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync("js/question-bank.js", "utf8"), context);
context.window.HeapwiseCurriculum = { modules: Array.from({ length: 11 }, (_, index) => ({ id: String(index + 1).padStart(2, "0") })) };
vm.runInContext(fs.readFileSync("js/assessment-core.js", "utf8"), context);
const Core = context.window.HeapwiseAssessmentCore;
const bank = context.window.HeapwiseQuestionBank.questions;
const asPlain = (value) => JSON.parse(JSON.stringify(value));

test("question bank covers all 11 modules with valid topics, difficulty, type, and answer indices", () => {
  assert.deepEqual(asPlain(Core.validateBank(bank)), []);
  assert.deepEqual([...new Set(bank.map((question) => question.moduleId))].sort(), Core.MODULE_IDS);
  assert.ok(bank.length >= 40);
  assert.ok(new Set(bank.map((question) => question.type)).size >= 9);
});

test("practice filters by module, topic, difficulty, and type without duplicate questions", () => {
  const selected = Core.selectQuestions(bank, { moduleIds: ["05"], topics: ["Priority tie-breaking"], difficulties: ["medium"], types: ["trace"], count: 9 }, () => 0.5);
  assert.equal(selected.length, 1);
  assert.equal(selected[0].id, "05-stable-tie");
  assert.equal(new Set(selected.map((question) => question.id)).size, selected.length);
});

test("answer evaluation requires the full exact selection for multiple-select questions", () => {
  const question = bank.find((item) => item.type === "multiple");
  assert.equal(Core.evaluateAnswer(question, question.answer), true);
  assert.equal(Core.evaluateAnswer(question, [question.answer[0]]), false);
  assert.equal(Core.evaluateAnswer(question, [...question.answer, 1]), false);
  assert.equal(Core.evaluateAnswer(question, []), false);
});

test("difficulty presets produce counts that sum to requested exam length", () => {
  for (const preset of ["balanced", "foundation", "challenge"]) {
    for (let count = 5; count <= 30; count += 1) {
      const quotas = Core.difficultyQuotas(count, preset);
      assert.equal(Object.values(quotas).reduce((sum, value) => sum + value, 0), count);
    }
  }
});

test("exam selection follows module limits and has no duplicate IDs", () => {
  const selected = Core.selectExamQuestions(bank, { moduleIds: ["09", "10"], count: 20, distribution: "challenge", random: () => 0.4 });
  assert.equal(selected.length, 8);
  assert.ok(selected.every((question) => ["09", "10"].includes(question.moduleId)));
  assert.equal(new Set(selected.map((question) => question.id)).size, selected.length);
});

test("session scoring separates attempted, correct, incorrect, and unanswered counts", () => {
  const questions = bank.slice(0, 3);
  const record = Core.makeSessionRecord({ id: "practice-one", type: "practice", questions, answers: { [questions[0].id]: [...questions[0].answer], [questions[1].id]: [99] }, startedAt: "2026-01-01T00:00:00.000Z", finishedAt: "2026-01-01T00:02:00.000Z", durationSeconds: 120 });
  assert.equal(record.correct, 1);
  assert.equal(record.incorrect, 1);
  assert.equal(record.unanswered, 1);
  assert.equal(record.score, 33);
  assert.equal(record.accuracy, 50);
  assert.equal(record.durationSeconds, 120);
});

test("duplicate completion submission is idempotent", () => {
  const record = Core.makeSessionRecord({ id: "same-id", type: "exam", questions: bank.slice(0, 1), answers: {} });
  const first = Core.recordOnce({ ...Core.blankStore(), history: [] }, record);
  const second = Core.recordOnce(first.store, record);
  assert.equal(first.inserted, true);
  assert.equal(second.inserted, false);
  assert.equal(second.store.history.length, 1);
});

test("question navigation clamps to session bounds and review flags toggle cleanly", () => {
  assert.equal(Core.clampQuestionIndex(-4, 5), 0);
  assert.equal(Core.clampQuestionIndex(3.8, 5), 3);
  assert.equal(Core.clampQuestionIndex(8, 5), 4);
  assert.equal(Core.clampQuestionIndex(8, 0), 0);
  assert.deepEqual(asPlain(Core.toggleFlag([], "q1")), ["q1"]);
  assert.deepEqual(asPlain(Core.toggleFlag(["q1", "q2"], "q1")), ["q2"]);
});

test("exam countdown derives from its absolute deadline and expires at the deadline", () => {
  const deadline = 1_000_000;
  assert.equal(Core.remainingSeconds(deadline, deadline - 61_000), 61);
  assert.equal(Core.remainingSeconds(deadline, deadline - 500), 1);
  assert.equal(Core.remainingSeconds(deadline, deadline), 0);
  assert.equal(Core.isExamExpired(deadline, deadline - 1), false);
  assert.equal(Core.isExamExpired(deadline, deadline), true);
  assert.equal(Core.isExamExpired(Number.NaN, deadline), true);
});

test("analytics derives accuracy, averages, modules, weak topics, and threshold from completed sessions", () => {
  const question = bank.find((item) => item.id === "01-search-output");
  const wrong = question.answer[0] === 0 ? 1 : 0;
  const history = Array.from({ length: 3 }, (_, index) => Core.makeSessionRecord({ id: `session-${index}`, type: index === 2 ? "exam" : "practice", questions: [question], answers: { [question.id]: [wrong] }, finishedAt: `2026-01-0${index + 1}T00:00:00.000Z` }));
  const analytics = Core.calculateAnalytics(history);
  assert.equal(analytics.totalQuestions, 3);
  assert.equal(analytics.accuracy, 0);
  assert.equal(analytics.sessions, 3);
  assert.equal(analytics.exams, 1);
  assert.equal(analytics.weakTopics.length, 1);
  assert.equal(analytics.weakTopics[0].topic, question.topic);
  assert.equal(analytics.minimumTopicAttempts, 3);
  assert.equal(analytics.recent.length, 3);
});

test("topics below the minimum attempt threshold are not labelled weak", () => {
  const question = bank.find((item) => item.id === "01-search-output");
  const record = Core.makeSessionRecord({ id: "one", type: "practice", questions: [question], answers: { [question.id]: [0] } });
  const analytics = Core.calculateAnalytics([record]);
  assert.equal(analytics.weakTopics.length, 0);
});

test("adaptive selection is deterministic, prioritizes weak topics, and avoids recently seen items", () => {
  const question = bank.find((item) => item.id === "01-search-output");
  const wrong = question.answer[0] === 0 ? 1 : 0;
  const history = Array.from({ length: 3 }, (_, index) => Core.makeSessionRecord({ id: `miss-${index}`, type: "practice", questions: [question], answers: { [question.id]: [wrong] } }));
  const first = Core.selectAdaptiveQuestions(bank, history, [question.id], 5);
  const second = Core.selectAdaptiveQuestions(bank, history, [question.id], 5);
  assert.deepEqual(first.map((item) => item.id), second.map((item) => item.id));
  assert.ok(first.some((item) => item.topic === question.topic));
  assert.ok(!first.some((item) => item.id === question.id));
});

test("persistence restores active exam deadline and answers without changing deadline", () => {
  const values = new Map();
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: (key) => values.delete(key) };
  const api = Core.createStore(storage);
  const activeExam = { id: "timer-test", questionIds: ["09-direction"], answers: { "09-direction": [0] }, flags: ["09-direction"], currentIndex: 0, startedAt: "2026-01-01T00:00:00.000Z", expiresAt: 1767227400000, moduleIds: ["09"] };
  api.write({ ...Core.blankStore(), activeExam });
  const restored = api.read();
  assert.equal(restored.activeExam.expiresAt, activeExam.expiresAt);
  assert.deepEqual(asPlain(restored.activeExam.answers["09-direction"]), [0]);
  assert.deepEqual(asPlain(restored.activeExam.flags), ["09-direction"]);
});

test("corrupted and older storage records normalize safely without touching unrelated progress", () => {
  const values = new Map([[Core.STORAGE_KEY, "{not valid"]]);
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: (key) => values.delete(key) };
  const api = Core.createStore(storage);
  assert.deepEqual(asPlain(api.read()), asPlain(Core.blankStore()));
  values.set(Core.STORAGE_KEY, JSON.stringify({ version: 0, history: [], activeExam: { questionIds: ["missing"], answers: {} } }));
  assert.deepEqual(asPlain(api.read().history), []);
  assert.equal(api.read().activeExam, null);
});

test("active exam persistence omits answer keys and deadlines remain absolute", () => {
  const question = bank.find((item) => item.id === "09-direction");
  const active = { id: "exam-live", questionIds: [question.id], answers: { [question.id]: [1] }, startedAt: "2026-01-01T00:00:00.000Z", expiresAt: 1767227400000 };
  const normalized = Core.normalizeStore({ activeExam: active });
  const serialized = JSON.stringify(normalized.activeExam);
  assert.equal(serialized.includes("explanation"), false);
  assert.equal(serialized.includes("correct"), false);
  assert.equal(normalized.activeExam.expiresAt, active.expiresAt);
});
