# Heapwise — Priority Queues & Heap Sort

A static, self-paced learning platform for undergraduate data structures. The application uses HTML, CSS, and modular, browser-native JavaScript files. It has no backend, package manager, or build step.

## Run locally

Open `index.html` directly in a modern browser, or serve this folder with any static file server. For example, with Python installed:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Stage 1 architecture

```text
index.html
css/
  style.css          CSS entry point
  tokens.css         Design tokens, reset, theme variables
  layout.css         Sidebar, top bar, page shell
  components.css     Dashboard and reusable content components
  responsive.css     Tablet and mobile layouts
js/
  app.js             App startup, route rendering, theme and UI events
  navigation.js      Hash navigation and mobile navigation
  curriculum.js      Course map and route metadata
  dashboard.js       Dashboard view and course-at-a-glance content
  progress.js        Versioned localStorage progress/theme foundation
```

Stage 1 delivers the responsive shell, dashboard, course map, theme preference, accessible navigation, and progress-storage foundation. The module descriptions and workspace routes make the intended course structure visible without presenting future lessons as completed work. Stage 2 can add module lesson data and renderers to the existing route and curriculum layers.

## Browser support

Use a current desktop or mobile browser. Ordered classic scripts avoid cross-origin restrictions on `file://` pages, so the app works both when opening `index.html` directly and through a static server.
