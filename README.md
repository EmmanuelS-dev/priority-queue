# Nexus Education — Alpha Nexus

Nexus Education is a static, self-paced data-structures course built by Alpha Nexus for undergraduate students. The site uses semantic HTML, CSS, and browser-native JavaScript. It has no backend, dependencies, package manager, or build step.

## Run locally

Open index.html directly in a modern browser, or run a static server from this folder:

    python -m http.server 8000

Then open http://localhost:8000.

## Implementation status

### Stage 1 — Foundation: complete

- Responsive hash-routed shell, module navigation, course map, dashboard, and progress view.
- Light and dark themes, including saved theme preference.
- Browser localStorage progress for completed chapters, exercises, quiz attempts, and last position.

### Stage 2 — Educational content: Modules 01–11 complete

Each available chapter has learning objectives, original explanations, diagrams, examples, pseudocode where applicable, C11 programs when appropriate, common mistakes, practice with hidden solutions, knowledge checks with explanations, and direct attributed references. Code examples identify their sample input/output and complexity.

1. Programming and data structure fundamentals.
2. Arrays and fundamental operations.
3. Stacks, queues, circular queues, and linked lists.
4. Tree terminology, binary-tree shapes, representations, and introductory BST comparison.
5. Priority queues, stable equal-priority handling, and unsorted / sorted array implementations.
6. Heap structure, complete-tree and heap-order properties, index formulas, and C11 validation examples.
7. Max/min heap insertion and extraction, sift-up/down, recursive and iterative repair, checked C11 operations, and edge cases.
8. Repeated-insertion and bottom-up construction, max/min dry runs, a height-based linear-time derivation, and C11 builders.
9. Sorting concepts, max-heap ascending and min-heap descending Heap Sort, a full eight-value trace, pseudocode, C11 programs, and complexity analysis.
10. Big-O, Big-Omega, and Big-Theta; priority queue, heap/BST, construction, and sorting comparisons; a theoretical growth SVG.
11. Scheduling, emergency response, packet scheduling, Dijkstra, Prim, Huffman, event simulation, Top-K, and optional next topics.

All eleven educational modules are available. Stage 3 has begun with Lab 01, the interactive Binary Heap Visualizer. It supports Min and Max Heap operations, deterministic step traces, playback controls, synchronized array and tree views, capacity limits, operation history, and contextual complexity notes. The Priority Queue Simulator and Heap Sort Laboratory are not implemented yet.

## Architecture

    index.html
    assets/
      alpha-nexus.svg       Embedded transparent brand mark, also used as favicon
    css/
      style.css             CSS entry point
      tokens.css            Design tokens, reset, light/dark themes
      layout.css            Sidebar, top bar, page shell
      components.css        Dashboard, lesson components, diagrams, code, quizzes
      responsive.css        Tablet/mobile layouts and reading adjustments
      editorial.css         Alpha Nexus editorial design system and responsive overrides
    js/
      app.js                Routes, rendering, theme and delegated UI events
      navigation.js         Hash navigation, direct lesson links, and mobile navigation
      curriculum.js         Module metadata and route metadata
      dashboard.js          Progress-aware editorial dashboard
      progress.js           Versioned localStorage progress/theme functions
      lesson-renderer.js    Shared chapter template, C formatting, quiz/exercise UI
      heap-core.js          DOM-independent heap operations and deterministic state traces
      heap-visualizer.js    Lab 01 rendering, recorded-step playback, controls, and history
    lessons/
      module-01.js          Fundamentals and algorithm analysis
      module-02.js          Array concepts and operations
      module-03.js          Stacks, queues, circular queue, linked list
      module-04.js          Trees, binary-tree shapes and representations
      module-05.js          Priority queues and two array implementations
      module-06.js          Heap properties, array representations, and checks
      module-07.js          Heap insertion, extraction, repair strategies, and C11 operations
      module-08.js          Repeated and bottom-up heap construction with complexity derivation
      module-09.js          Heap Sort, complete dry run, C11 ascending and descending programs
      module-10.js          Complexity bounds, structure and sorting comparisons, growth diagram
      module-11.js          Priority queue and heap applications, optional learning paths
    tests/
      heap-core.test.js     Node built-in tests for heap algorithms and edge cases

Classic scripts load in order so the site runs from file:// or a static server. Lesson routes use #lesson-01 through #lesson-11. The shared renderer supplies chapter navigation, code blocks, checks, exercises, references, and completion controls. Each lesson follows the existing lessons/module-05.js schema and is registered in index.html.

The Labs navigation opens `#labs`. Lab 01 keeps the heap as a canonical array and derives the tree from zero-indexed parent/child relationships. Its DOM-independent core records each comparison, child choice, swap, and final state once; previous/next/playback all render that same trace. Switching heap type rebuilds the current values using bottom-up heap construction. No visualizer state is stored separately from the array.

Run the heap-core automated tests with Node's built-in test runner (Node is only needed for this optional verification command, not to run the site):

    node --test tests/heap-core.test.js

## Progress storage

Progress remains in the existing versioned record under heapwise.progress.v1. Completed chapters, quiz results, completed exercises, and last position persist in the current browser. Theme preference remains under heapwise.theme. Nothing is synced to a server.

## C examples

Programs are standalone and written for C11. Compile with GCC or another C11 compiler:

    gcc -std=c11 -Wall -Wextra -Werror example.c -o example

The examples in Modules 05–09 include complete C implementations. Module 09 provides standalone ascending and descending Heap Sort programs with strict input validation; compile each code block as a separate C11 program. Their sample input and output appear beside each code block in the lesson. Modules 10–11 focus on analysis and applications, so they use comparative reasoning rather than adding unrelated programs.
