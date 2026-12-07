(() => {
const STORAGE_KEY = "heapwise.progress.v1";
const THEME_KEY = "heapwise.theme";

function blankProgress() {
  return { completedLessons: [], quizResults: [], completedExercises: [], lastPosition: null };
}

function getProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return {
      ...blankProgress(),
      ...(saved && typeof saved === "object" ? saved : {}),
      completedLessons: Array.isArray(saved?.completedLessons) ? saved.completedLessons : [],
      quizResults: Array.isArray(saved?.quizResults) ? saved.quizResults : [],
      completedExercises: Array.isArray(saved?.completedExercises) ? saved.completedExercises : []
    };
  } catch {
    return blankProgress();
  }
}

function saveProgress(next) {
  const normalized = { ...blankProgress(), ...next };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  return normalized;
}

function clearProgress() {
  localStorage.removeItem(STORAGE_KEY);
  return blankProgress();
}

function getTheme() {
  return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
}

function setTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
  document.documentElement.dataset.theme = theme;
}

function getProgressSummary(progress = getProgress(), moduleCount = 11) {
  const lessonCount = progress.completedLessons.length;
  const uniqueQuizzes = new Set(progress.quizResults.map((result) => result.quizId));
  return {
    completedLessons: lessonCount,
    completedModules: Math.min(moduleCount, new Set(progress.completedLessons.map((id) => String(id).slice(0, 2))).size),
    quizCount: uniqueQuizzes.size,
    exerciseCount: progress.completedExercises.length,
    percent: Math.min(100, Math.round((lessonCount / moduleCount) * 100))
  };
}
window.HeapwiseProgress = { getProgress, saveProgress, clearProgress, getTheme, setTheme, getProgressSummary };
})();
