(() => {
const modules = [
  { id: "01", title: "Programming & data structure fundamentals", short: "Start with the building blocks", detail: "Data structures, ADTs, algorithms, and how we reason about efficiency.", time: "35 min", area: "Foundations", ready: true },
  { id: "02", title: "Arrays & fundamental operations", short: "Understand indexed storage", detail: "Memory layout, access, insertion, deletion, searching, and C arrays.", time: "40 min", area: "Foundations", ready: true },
  { id: "03", title: "Stacks, queues & linked lists", short: "Compare linear structures", detail: "Core operations and tradeoffs across the structures you already know.", time: "45 min", area: "Foundations", ready: true },
  { id: "04", title: "Introduction to trees", short: "Read a tree from the root down", detail: "Tree vocabulary, binary-tree shapes, properties, and representations.", time: "40 min", area: "Foundations", ready: true },
  { id: "05", title: "Priority queues", short: "Serve work by importance", detail: "Priority queue behavior, stable tie-breaking, and two array implementations.", time: "55 min", area: "Priority & heaps", ready: true },
  { id: "06", title: "Heap data structures", short: "Connect trees to arrays", detail: "Complete-tree structure, heap order, array indexing, and min versus max heaps.", time: "55 min", area: "Priority & heaps", ready: true },
  { id: "07", title: "Heap operations", short: "Keep the heap in order", detail: "Insert, extract, peek, and restore heap order one step at a time.", time: "60 min", area: "Core concepts", ready: true },
  { id: "08", title: "Heap construction", short: "Build a heap efficiently", detail: "Repeated insertion and bottom-up construction, explained and compared.", time: "50 min", area: "Core concepts", ready: true },
  { id: "09", title: "Heap Sort", short: "Turn a heap into an ordering", detail: "Build, extract, sift, and analyze an in-place sorting algorithm.", time: "60 min", area: "Core concepts", ready: true },
  { id: "10", title: "Complexity & comparisons", short: "Choose the right structure", detail: "Compare common data structures and sorting algorithms by growth.", time: "40 min", area: "Put it together", ready: true },
  { id: "11", title: "Applications & further learning", short: "See heaps at work", detail: "Scheduling, graph algorithms, event simulation, and Top-K problems.", time: "35 min", area: "Put it together", ready: true }
];

const routes = {
  overview: { title: "Overview", label: "Course overview" },
  modules: { title: "Course modules", label: "The learning path" },
  labs: { title: "Interactive labs", label: "Explore by doing" },
  code: { title: "Code library", label: "C implementations" },
  practice: { title: "Practice problems", label: "Build your confidence" },
  quizzes: { title: "Knowledge checks", label: "Check your understanding" },
  progress: { title: "My progress", label: "Your learning journey" },
  about: { title: "About this course", label: "Nexus Education by Alpha Nexus" }
};
window.HeapwiseCurriculum = { modules, routes };
})();
