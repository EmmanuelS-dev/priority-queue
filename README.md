# Heapwise — Priority Queues & Heap Sort

A static, self-paced learning platform for undergraduate data structures. The application uses HTML, CSS, and browser-native JavaScript; it has no backend, package manager, or build step.

## Run locally

Open `index.html` directly in a modern browser, or serve this folder with a static file server. For example, with Python installed:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Current implementation status

### Stage 1 — Foundation: complete

- Responsive sidebar, mobile navigation, theme preference, and hash-based routes.
- Dashboard, course map, and progress overview.
- Browser `localStorage` progress schema for completed chapters, exercise checks, quiz attempts, and last position.

### Stage 2 — Educational content: in progress

Modules **01–04 are implemented** as full chapters with outcomes, authored explanations, original SVG/HTML diagrams, pseudocode, C11 programs with sample input/output and complexity notes, common mistakes, exercises with hidden solutions, interactive knowledge checks, and attributed references:

1. Programming and data structure fundamentals
2. Arrays and fundamental operations
3. Stacks, queues, circular queues, and linked lists
4. Tree terminology, binary-tree shapes, representations, and introductory BST comparison

Modules 05–11 remain planned. Stage 3 visualizers have not started.

## Architecture

```text
index.html
css/
  style.css              CSS entry point
  tokens.css             Design tokens, reset, light/dark themes
  layout.css             Sidebar, top bar, page shell
  components.css         Dashboard, lesson components, diagrams, code, quizzes
  responsive.css         Tablet/mobile layouts and reading adjustments
js/
  app.js                 Routes, rendering, theme and delegated UI events
  navigation.js          Hash navigation and mobile navigation
  curriculum.js          Module metadata and route metadata
  dashboard.js           Dashboard content and progress-aware next step
  progress.js            Versioned localStorage progress/theme functions
  lesson-renderer.js     Shared chapter template, C formatting, quiz/exercise UI
lessons/
  module-01.js            Fundamentals and algorithm analysis
  module-02.js            Array concepts and operations
  module-03.js            Stacks, queues, circular queue, linked list
  module-04.js            Trees, binary-tree shapes and representations
```

Classic scripts load in order so the site remains compatible with `file://` browser launches as well as a static server. Lesson routes use `#lesson-01` through `#lesson-04`; the shared renderer supplies the table of contents, chapter navigation, code blocks, checks, exercises, references, and completion control. New lessons can be added as data files following `lessons/module-01.js` and registered in `index.html`.

## Progress storage

The app stores a versioned record in `localStorage` under `heapwise.progress.v1`. Completing a module, answering a knowledge check, or marking an exercise updates that record. Theme preference is stored separately under `heapwise.theme`. Progress stays in the current browser and is not synced to a server.

## C examples

Each displayed program is standalone. On a machine with GCC, compile it with:

```sh
gcc -std=c11 -Wall -Wextra -Werror example.c -o example
```

Every example includes a sample output and a time/space complexity note in the chapter.
