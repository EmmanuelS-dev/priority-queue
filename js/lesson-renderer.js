(() => {
const escapeHtml = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const escapeAttr = (value) => escapeHtml(value).replaceAll('"', "&quot;").replaceAll("'", "&#39;");

function highlightC(code) {
  const escaped = escapeHtml(code);
  const pattern = /(\/\/[^\n]*|"(?:\\.|[^"\\])*"|\b(?:void|int|char|float|double|const|bool|true|false|unsigned|long|return|if|else|for|while|typedef|struct|static|sizeof|NULL|exit|EXIT_FAILURE)\b|\b\d+\b)/g;
  return escaped.replace(pattern, (token) => {
    const kind = token.startsWith("//") ? "comment" : token.startsWith('"') ? "string" : /^\d/.test(token) ? "number" : "keyword";
    return `<span class="tok-${kind}">${token}</span>`;
  });
}

function renderCode(example, index) {
  return `<article class="code-example"><header class="code-example-head"><div><span class="code-language">C11</span><h3>${example.title}</h3></div><button class="button button-quiet copy-code" type="button" data-action="copy-code" aria-label="Copy ${escapeAttr(example.title)}">Copy code</button></header><p class="code-purpose">${example.purpose}</p><pre class="code-block"><code id="code-${index}" class="language-c">${highlightC(example.code)}</code></pre><div class="code-notes"><div><strong>Sample input</strong><code>${escapeHtml(example.input)}</code></div><div><strong>Sample output</strong><code>${escapeHtml(example.output)}</code></div></div><p class="complexity-note"><strong>Complexity:</strong> ${example.complexity}</p></article>`;
}

function renderExercise(exercise, progress) {
  const checked = progress.completedExercises.includes(exercise.id) ? "checked" : "";
  return `<article class="exercise-card"><div class="exercise-meta"><span>${exercise.level}</span><label class="exercise-done"><input type="checkbox" data-exercise="${exercise.id}" ${checked}><span>Mark complete</span></label></div><h3>${exercise.prompt}</h3><details><summary>Show solution and explanation</summary><p>${exercise.solution}</p></details></article>`;
}

function renderQuiz(question, progress) {
  const prior = progress.quizResults.find((result) => result.quizId === question.id);
  const options = question.options.map((option, index) => `<label class="quiz-option"><input type="radio" name="${question.id}" value="${escapeAttr(option)}" ${prior?.answer === option ? "checked" : ""}><span class="option-marker">${String.fromCharCode(65 + index)}</span><span>${option}</span></label>`).join("");
  return `<form class="quiz-card" data-quiz-id="${question.id}" data-correct="${escapeAttr(question.answer)}" data-explanation="${escapeAttr(question.explanation)}"><div class="quiz-type">${question.type}</div><fieldset><legend>${question.prompt}</legend><div class="quiz-options">${options}</div></fieldset><div class="quiz-actions"><button class="button button-secondary" type="submit">Check my answer</button><p class="quiz-feedback ${prior ? (prior.correct ? "is-correct" : "is-incorrect") : ""}" role="status" aria-live="polite" ${prior ? "" : "hidden"}>${prior ? `<strong>${prior.correct ? "That’s right." : "Not quite yet."}</strong> ${escapeHtml(question.explanation)}` : ""}</p></div></form>`;
}

function renderReferences(references) {
  return `<ul class="reference-list">${references.map((reference) => `<li><a href="${escapeAttr(reference.url)}" target="_blank" rel="noopener noreferrer"><strong>${reference.title}</strong><span>${reference.source} <i aria-hidden="true">↗</i></span></a><p>${reference.topic}</p></li>`).join("")}</ul>`;
}

function render(lesson, modules) {
  const progress = window.HeapwiseProgress.getProgress();
  const done = progress.completedLessons.includes(lesson.id);
  const previous = modules.find((module) => Number(module.id) === Number(lesson.id) - 1 && module.ready);
  const next = modules.find((module) => Number(module.id) === Number(lesson.id) + 1 && module.ready);
  const toc = lesson.sections.map((section) => `<a href="#${section.id}">${section.title.replace(/^\d+\.\s*/, "")}</a>`).join("");
  const isPracticeSection = (section) => section.kind === "practice" || section.id === "practice";
  const renderSection = (section) => `<section class="lesson-section" id="${section.id}"><h2>${section.title}</h2><div class="lesson-prose">${section.html}</div>${section.id === "c-example" || section.id === "c-examples" ? lesson.code.map(renderCode).join("") : ""}${isPracticeSection(section) ? `<div class="exercise-list">${lesson.exercises.map((exercise) => renderExercise(exercise, progress)).join("")}</div><div class="knowledge-checks"><h3>Knowledge check</h3><p>Answer first, then check the explanation.</p>${lesson.quiz.map((question) => renderQuiz(question, progress)).join("")}</div>` : ""}</section>`;
  const mistakes = lesson.mistakes.length ? `<section class="lesson-section mistakes-section"><h2>Common mistakes to watch for</h2><ul>${lesson.mistakes.map((mistake) => `<li>${mistake}</li>`).join("")}</ul></section>` : "";
  const sections = lesson.sections.map((section) => isPracticeSection(section) ? `${mistakes}${renderSection(section)}` : renderSection(section)).join("");
  const completion = `<section class="lesson-completion"><div><span class="completion-check" aria-hidden="true">${done ? "✓" : "○"}</span><span><strong>${done ? "Module completed" : "Finished this module?"}</strong><small>${done ? "Your progress is saved in this browser." : "Mark this chapter complete when you're ready to continue."}</small></span></div><button class="button ${done ? "button-complete" : "button-primary"}" type="button" data-action="mark-lesson" data-lesson-id="${lesson.id}" ${done ? "disabled" : ""}>${done ? "Completed" : "Mark module complete"}</button></section>`;
  const prevHref = previous ? `#lesson-${previous.id}` : "#modules";
  const prevTitle = previous ? `Module ${previous.id}` : "Course map";
  const nextHref = next ? `#lesson-${next.id}` : "#modules";
  const nextTitle = next ? `Module ${next.id}: ${next.title}` : "Back to course map";
  const moduleArea = modules.find((module) => module.id === lesson.id)?.area || "Course foundations";
  return `<div class="lesson-wrap"><header class="lesson-header"><div class="lesson-eyebrow"><span>MODULE ${lesson.id}</span><i>·</i><span>${lesson.time}</span><i>·</i><span>${moduleArea}</span></div><h1>${lesson.title}</h1><p class="lesson-intro">${lesson.introduction}</p><div class="objective-box"><div><span class="objective-icon" aria-hidden="true">↳</span><strong>Chapter outcomes</strong></div><ul>${lesson.objectives.map((objective) => `<li>${objective}</li>`).join("")}</ul></div></header><div class="lesson-grid"><article class="lesson-main">${sections}<section class="lesson-section references-section" id="references"><h2>References and further reading</h2><p>These sources informed this chapter. The explanations and diagrams above are written for this course.</p>${renderReferences(lesson.references)}</section>${completion}<nav class="lesson-pager" aria-label="Lesson navigation"><a class="pager-previous" href="${prevHref}"><span>← Previous</span><strong>${prevTitle}</strong></a><a class="pager-next" href="${nextHref}"><span>${next ? "Next module →" : "Course map →"}</span><strong>${nextTitle}</strong></a></nav></article><aside class="lesson-aside"><div class="lesson-toc"><span>CHAPTER MAP</span>${toc}<a href="#references">References</a></div><div class="aside-note"><strong>Reading note</strong><p>Pause after each diagram and explain the structure in your own words before moving on.</p></div></aside></div></div>`;
}

function paintArrayDemo(demo, values, capacity, changedIndex = -1) {
  demo.dataset.values = values.join(",");
  const cells = Array.from({ length: capacity }, (_, index) => {
    const occupied = index < values.length;
    return `<span class="array-demo-cell ${occupied ? "is-occupied" : "is-empty"} ${index === changedIndex ? "is-changed" : ""}" data-index="${index}"><small>${index}</small><b>${occupied ? values[index] : "·"}</b></span>`;
  }).join("");
  demo.querySelector("[data-array-board]").innerHTML = `<div class="array-demo-cells">${cells}</div><div class="array-demo-stats"><span>Logical size <strong>${values.length}</strong></span><span>Capacity <strong>${capacity}</strong></span></div>`;
}

function initializeArrayDemos(root) {
  root.querySelectorAll("[data-array-demo]").forEach((demo) => paintArrayDemo(demo, demo.dataset.values.split(",").filter(Boolean).map(Number), Number(demo.dataset.capacity)));
}

function runArrayDemo(demo, action) {
  if (!demo) return;
  const values = demo.dataset.values.split(",").filter(Boolean).map(Number);
  const capacity = Number(demo.dataset.capacity);
  const index = Number(demo.querySelector("[data-array-index]").value);
  const value = Number(demo.querySelector("[data-array-value]").value);
  const message = demo.querySelector("[data-array-message]");
  let changed = index;
  if (!Number.isInteger(index) || !Number.isFinite(value)) {
    message.textContent = "Enter a whole-number index and a finite numeric value.";
    return;
  }
  if (action === "array-insert") {
    if (values.length >= capacity) { message.textContent = `No room to insert: capacity is ${capacity}.`; return; }
    if (index < 0 || index > values.length) { message.textContent = `Insertion index must be from 0 through ${values.length}.`; return; }
    values.splice(index, 0, value);
    message.textContent = `Inserted ${value} at index ${index}; values from that position shifted right.`;
  } else if (action === "array-delete") {
    if (index < 0 || index >= values.length) { message.textContent = `Deletion index must be from 0 through ${values.length - 1}.`; return; }
    const removed = values.splice(index, 1)[0];
    message.textContent = `Removed ${removed} from index ${index}; following values shifted left.`;
  } else if (action === "array-update") {
    if (index < 0 || index >= values.length) { message.textContent = `Update index must be from 0 through ${values.length - 1}.`; return; }
    const previous = values[index]; values[index] = value;
    message.textContent = `Updated index ${index} from ${previous} to ${value}.`;
  } else {
    changed = -1;
    message.textContent = `Traversal visits ${values.length ? values.join(" → ") : "an empty array"} in index order.`;
  }
  paintArrayDemo(demo, values, capacity, changed);
}

window.HeapwiseLessonRenderer = { render, initializeArrayDemos, runArrayDemo, highlightC };
})();
