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

All eleven educational modules are available. Stage 3 now includes Lab 01, the interactive Binary Heap Visualizer; Lab 02, the Priority Queue Simulator; and Lab 03, the Heap Sort Laboratory. Lab 01 supports Min and Max Heap operations, deterministic step traces, playback controls, synchronized array and tree views, capacity limits, operation history, and contextual complexity notes. Lab 02 compares unsorted-array, sorted-array, and binary-heap priority queues side by side, including stable FIFO ties and live comparison, shift, and swap counts. Lab 03 records bottom-up heap construction and each root extraction for ascending Max Heap and descending Min Heap sorts, with array/tree views, active heap boundaries, deterministic stepping/playback, and measured operation counters.

### Stage 4 — Assessment and practice: complete

- A tagged question bank covers all 11 modules, with 44 original questions across ten formats and three difficulty levels.
- Practice can filter by module, topic, difficulty, question type, and length. Students can navigate questions, clear or submit answers, mark items for review, and choose immediate or end-of-set explanations.
- Rule-based focused review favors topics below 60% after at least three attempts, recent misses, less recently seen questions, and a difficulty level informed by recent accuracy. Its selection rules are deterministic and visible.
- Timed mock examinations support 15–60 minute durations, module selection, balanced/foundation/challenge distributions, question navigation, saved responses, review marks, a submission confirmation, and automatic submission at the stored deadline.
- Completed practice and exam sessions include score, attempted/correct/incorrect/unanswered totals, elapsed time, module/topic metadata, selected and correct answers, explanations, and lesson links.
- Analytics derive accuracy, average and best scores, module/topic performance, recent session trend, and review recommendations from actual completed sessions. A topic is only flagged for review after at least three answered questions and under 60% accuracy.
- Assessment data uses a separate versioned `nexus.assessment.v1` localStorage record. Active exam responses and absolute expiry time survive refresh; answer keys are added to session snapshots only after completion. Resetting course progress does not erase assessment history.
- Existing lesson-level quizzes and exercise completion remain available and unchanged.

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
      visualizers.css       Lab 01 heap visualizer components
      priority-queue.css    Lab 02 queue comparison and responsive views
      heap-sort-lab.css     Lab 03 Heap Sort visualizer and responsive views
      assessment.css        Stage 4 assessment, practice, exam, review, and analytics views
    js/
      app.js                Routes, rendering, theme and delegated UI events
      navigation.js         Hash navigation, direct lesson links, and mobile navigation
      curriculum.js         Module metadata and route metadata
      dashboard.js          Progress-aware editorial dashboard
      progress.js           Versioned localStorage progress/theme functions
      lesson-renderer.js    Shared chapter template, C formatting, quiz/exercise UI
      heap-core.js          DOM-independent heap operations and deterministic state traces
      heap-visualizer.js    Lab 01 rendering, recorded-step playback, controls, and history
      heap-sort-core.js     DOM-independent iterative Heap Sort trace generation and invariants
      heap-sort-lab.js      Lab 03 rendering, validation, controls, and recorded-trace playback
      priority-queue-core.js Pure operations for three priority queue representations
      priority-queue-simulator.js Lab 02 interface, visual comparison, metrics, and history
      question-bank.js      Tagged, authored assessment questions across 11 modules
      assessment-core.js   Question selection, scoring, persistence normalization, and analytics
      assessment-ui.js     Practice, timed exam, result review, adaptive selection, and timer UI
      labs.js               Accessible Lab 01 / Lab 02 / Lab 03 switcher within the Labs route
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
      priority-queue-core.test.js Tests for stable ties, shared results, invariants, and costs
      heap-sort-core.test.js Reference-sort, direction, invariant, boundary, counter, and snapshot tests for Lab 03
      assessment-core.test.js Question coverage, filters, scoring, exam selection, analytics, adaptation, and storage tests

Classic scripts load in order so the site runs from file:// or a static server. Lesson routes use #lesson-01 through #lesson-11. The shared renderer supplies chapter navigation, code blocks, checks, exercises, references, and completion controls. Each lesson follows the existing lessons/module-05.js schema and is registered in index.html.

The Labs navigation opens `#labs`; accessible tabs switch among all three laboratories without changing routes. Lab 01 keeps the heap as a canonical array and derives the tree from zero-indexed parent/child relationships. Its DOM-independent core records each comparison, child choice, swap, and final state once; previous/next/playback all render that same trace. Switching heap type rebuilds the current values using bottom-up heap construction.

Lab 02 applies the same operations to three representations of the same elements. Values, numeric priorities, stable insertion sequence numbers, and unique IDs remain distinct. Equal priorities use FIFO order in Min and Max modes. The sorted array keeps the next item at its right end, so extraction is O(1) without shifting; the unsorted array scans to select and removes in place; the heap reuses item-aware operations and traces from the existing heap core. Mode changes rebuild the sorted and heap representations from retained elements.

Lab 03 validates comma- or whitespace-separated safe integers (up to 15 for a readable tree), supports preset and random inputs, and invalidates a trace when the values or direction change. Its independent iterative algorithm uses bottom-up construction with `floor(n / 2) − 1`, a Max Heap for ascending output, and a Min Heap for descending output. Each immutable snapshot contains the complete array, active heap size, comparisons, swaps, heapify counts, extraction passes, highlighted indices, and an explanation. The tree is derived only from the active array prefix. Reset and playback navigate the same saved snapshots. The visualizer displays actual counters separately from theoretical O(n), O(n log n), and O(1) bounds.

Run all automated tests with Node's built-in test runner (Node is only needed for optional verification, not to run the site):

    node --test tests/*.test.js

## Stage 5 quality and release notes

- The application remains a static, client-side learning platform. Browser storage is not a server backup; data is local to the current browser profile and can be cleared by browser settings.
- Course progress and theme changes continue to work in memory for the current page session if localStorage is unavailable or rejects a write. Those changes cannot survive a refresh until browser storage is available again.
- Lesson section IDs are unique and do not shadow application routes such as `#practice`; lesson practice rendering is identified by section metadata.
- The three laboratories, course progress, and assessment history use separate state boundaries. Resetting course progress does not clear assessment history.
- Mock examinations are learning exercises, not secure or proctored exams. Their client-side state can be inspected or changed by a user with browser developer tools.

### Release checks

Run syntax checks for changed scripts and all core tests:

    node --check js/progress.js
    node --check js/navigation.js
    node --check js/lesson-renderer.js
    node --test tests/*.test.js

Run a local static server with `python -m http.server 8000`, then follow the fresh-profile demonstration steps in `RELEASE_CHECKLIST.md`. Viewport overrides in the browser can check the representative widths listed there, but they do not replace physical-device or assistive-technology testing.

## Progress storage

Progress remains in the existing versioned record under heapwise.progress.v1. Completed chapters, quiz results, completed exercises, and last position persist in the current browser. Theme preference remains under heapwise.theme. Nothing is synced to a server.

Assessment sessions use a separate versioned record under `nexus.assessment.v1` so assessment data does not get removed when course progress is reset. The record contains completed session snapshots, seen question IDs, a resumable practice set, and the active examination's selected module/question IDs, saved answers, review marks, current index, and absolute deadline. Correct answers and explanations are copied into a session snapshot only after the session is submitted. The storage layer normalizes missing, older, and malformed records; all calculations can be derived from completed session responses rather than storing duplicate totals.

## C examples

Programs are standalone and written for C11. Compile with GCC or another C11 compiler:

    gcc -std=c11 -Wall -Wextra -Werror example.c -o example

The examples in Modules 05–09 include complete C implementations. Module 09 provides standalone ascending and descending Heap Sort programs with strict input validation; compile each code block as a separate C11 program. Their sample input and output appear beside each code block in the lesson. Modules 10–11 focus on analysis and applications, so they use comparative reasoning rather than adding unrelated programs.
