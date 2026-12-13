(() => {
const { routes, modules } = window.HeapwiseCurriculum;

const navLinks = [...document.querySelectorAll(".nav-link[data-route]")];
const breadcrumb = document.querySelector("#breadcrumb-current");
const sidebar = document.querySelector("#sidebar");
const appShell = document.querySelector(".app-shell");
const scrim = document.querySelector("#mobile-scrim");
const sidebarToggle = document.querySelector("#sidebar-toggle");
const menuButton = document.querySelector("#mobile-menu");
const moduleNav = document.querySelector("#sidebar-modules");

moduleNav.innerHTML = modules.filter((module) => module.ready).map((module) => `<a class="module-nav-link" href="#lesson-${module.id}" data-module-route="lesson-${module.id}"><span>${module.id}</span><strong>${module.title}</strong></a>`).join("");
navLinks.forEach((link) => {
  const label = link.querySelector(".nav-count") ? link.childNodes[0].textContent.trim() : link.textContent.trim();
  link.setAttribute("aria-label", label);
  link.setAttribute("title", label);
});

function routeFromLocation() {
  const key = location.hash.replace(/^#/, "") || "overview";
  if (isAppRoute(key)) return key;
  return "overview";
}

function isAppRoute(key) {
  return /^lesson-(0[1-9]|1[01])$/.test(key) || Object.hasOwn(routes, key);
}

function setActiveRoute(route) {
  const lesson = window.HeapwiseLessons?.[route];
  const info = routes[route] || routes.overview;
  breadcrumb.textContent = lesson ? `Module ${lesson.id} · ${lesson.title}` : info.title;
  navLinks.forEach((link) => {
    const active = link.dataset.route === route;
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  moduleNav.querySelectorAll("[data-module-route]").forEach((link) => {
    if (link.dataset.moduleRoute === route) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  closeMobileNav();
}

function openMobileNav() {
  sidebar.classList.add("is-open");
  scrim.hidden = false;
  menuButton.setAttribute("aria-expanded", "true");
  menuButton.setAttribute("aria-label", "Close navigation");
  sidebar.querySelector(".nav-link")?.focus();
}

function closeMobileNav() {
  sidebar.classList.remove("is-open");
  scrim.hidden = true;
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation");
}

function toggleSidebar() {
  const collapsed = appShell.classList.toggle("is-sidebar-collapsed");
  sidebarToggle.setAttribute("aria-expanded", String(!collapsed));
  sidebarToggle.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
  sidebarToggle.setAttribute("title", collapsed ? "Expand sidebar" : "Collapse sidebar");
  sidebarToggle.textContent = collapsed ? "›" : "‹";
}

function initializeNavigation(onNavigate) {
  document.addEventListener("click", (event) => {
    const routeTrigger = event.target.closest("[data-route]");
    if (routeTrigger && routeTrigger.tagName !== "A") {
      location.hash = routeTrigger.dataset.route;
    }
  });
  window.addEventListener("hashchange", () => {
    const fragment = location.hash.replace(/^#/, "");
    if (!isAppRoute(fragment) && fragment && document.getElementById(fragment)) return;
    onNavigate();
  });
  sidebarToggle.addEventListener("click", toggleSidebar);
  menuButton.addEventListener("click", () => sidebar.classList.contains("is-open") ? closeMobileNav() : openMobileNav());
  scrim.addEventListener("click", closeMobileNav);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sidebar.classList.contains("is-open")) menuButton.focus(), closeMobileNav();
  });
}
window.HeapwiseNavigation = { routeFromLocation, isAppRoute, setActiveRoute, initializeNavigation };
})();
