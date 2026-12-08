const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const context = { window: { HeapwiseLessons: {} } };
vm.createContext(context);
vm.runInContext(fs.readFileSync("js/curriculum.js", "utf8"), context);
for (let index = 1; index <= 11; index += 1) {
  const moduleId = String(index).padStart(2, "0");
  vm.runInContext(fs.readFileSync(path.join("lessons", "module-" + moduleId + ".js"), "utf8"), context);
}

test("lesson section anchors do not shadow application routes", () => {
  const reserved = new Set([
    ...Object.keys(context.window.HeapwiseCurriculum.routes),
    ...Array.from({ length: 11 }, (_, index) => "lesson-" + String(index + 1).padStart(2, "0"))
  ]);
  for (const [route, lesson] of Object.entries(context.window.HeapwiseLessons)) {
    const ids = new Set();
    for (const section of lesson.sections) {
      assert.ok(!reserved.has(section.id), route + " section id \"" + section.id + "\" shadows an application route");
      assert.ok(!ids.has(section.id), route + " contains duplicate section id \"" + section.id + "\"");
      ids.add(section.id);
    }
  }
});

test("practice chapters retain a marked practice section after route-safe IDs", () => {
  for (const route of ["lesson-03", "lesson-04"]) {
    const section = context.window.HeapwiseLessons[route].sections.find((item) => item.kind === "practice");
    assert.ok(section, route + " has a practice section");
    assert.notEqual(section.id, "practice");
  }
});
