(() => {
const STORAGE_KEY = "heapwise.progress.v1";
const THEME_KEY = "heapwise.theme";
let volatileProgress = null;
let volatileTheme = "light";
let hasVolatileTheme = false;

function blankProgress() {
  return { completedLessons: [], quizResults: [], completedExercises: [], lastPosition: null };
}

function getProgress() {
  if (volatileProgress) return { ...volatileProgress, completedLessons: [...volatileProgress.completedLessons], quizResults: [...volatileProgress.quizResults], completedExercises: [...volatileProgress.completedExercises] };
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
  volatileProgress = { ...normalized, completedLessons: [...normalized.completedLessons], quizResults: [...normalized.quizResults], completedExercises: [...normalized.completedExercises] };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    volatileProgress = null;
  } catch {
    // Keep course progress usable for this page session when browser storage is blocked or full.
  }
  return { ...normalized, completedLessons: [...normalized.completedLessons], quizResults: [...normalized.quizResults], completedExercises: [...normalized.completedExercises] };
}

function clearProgress() {
  volatileProgress = blankProgress();
  try {
    localStorage.removeItem(STORAGE_KEY);
    volatileProgress = null;
  } catch {
    // The in-memory reset still applies until this page session ends.
  }
  return blankProgress();
}

function getTheme() {
  if (hasVolatileTheme) return volatileTheme;
  try {
    volatileTheme = localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
  } catch {
    // Use the last selected theme for this page session when storage is unavailable.
  }
  return volatileTheme;
}

function setTheme(theme) {
  volatileTheme = theme === "dark" ? "dark" : "light";
  try {
    localStorage.setItem(THEME_KEY, volatileTheme);
    hasVolatileTheme = false;
  } catch {
    hasVolatileTheme = true;
    // Theme changes remain usable in memory when browser storage is unavailable.
  }
  document.documentElement.dataset.theme = volatileTheme;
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
