const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function loadProgress(storage) {
  const context = {
    window: {},
    localStorage: storage,
    document: { documentElement: { dataset: {} } },
    JSON, Set, Array, Math, String, Number, Object
  };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync("js/progress.js", "utf8"), context);
  return context;
}

test("course progress remains usable for the page session when storage writes fail", () => {
  const context = loadProgress({
    getItem() { throw new Error("storage disabled"); },
    setItem() { throw new Error("quota exceeded"); },
    removeItem() { throw new Error("storage disabled"); }
  });
  const api = context.window.HeapwiseProgress;

  assert.doesNotThrow(() => api.saveProgress({ completedLessons: ["01"], quizResults: [], completedExercises: ["e01"] }));
  assert.deepEqual(JSON.parse(JSON.stringify(api.getProgress())).completedLessons, ["01"]);
  assert.equal(api.getProgressSummary().exerciseCount, 1);
  api.setTheme("dark");
  assert.equal(api.getTheme(), "dark");
  assert.equal(context.document.documentElement.dataset.theme, "dark");
  assert.deepEqual(JSON.parse(JSON.stringify(api.clearProgress())).completedLessons, []);
  assert.deepEqual(JSON.parse(JSON.stringify(api.getProgress())).completedLessons, []);
});

test("valid stored progress and theme retain their existing format", () => {
  const values = new Map([
    ["heapwise.progress.v1", JSON.stringify({ completedLessons: ["01"], quizResults: [{ quizId: "q1" }], completedExercises: ["e01"], lastPosition: "lesson-01" })],
    ["heapwise.theme", "dark"]
  ]);
  const context = loadProgress({ getItem: (key) => values.get(key) || null, setItem: (key, value) => values.set(key, value), removeItem: (key) => values.delete(key) });
  const api = context.window.HeapwiseProgress;

  assert.equal(api.getProgressSummary().percent, 9);
  assert.equal(api.getTheme(), "dark");
  api.saveProgress({ ...api.getProgress(), completedLessons: ["01", "02"] });
  assert.equal(JSON.parse(values.get("heapwise.progress.v1")).lastPosition, "lesson-01");
});

test("theme selection remains stable when storage reads work but writes fail", () => {
  const values = new Map([["heapwise.theme", "light"]]);
  const context = loadProgress({
    getItem: (key) => values.get(key) || null,
    setItem() { throw new Error("storage write denied"); },
    removeItem: (key) => values.delete(key)
  });
  const api = context.window.HeapwiseProgress;

  api.setTheme("dark");
  assert.equal(api.getTheme(), "dark");
  assert.equal(context.document.documentElement.dataset.theme, "dark");
});
