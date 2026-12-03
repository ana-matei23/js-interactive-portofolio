// DOM (Document Object Model) references: grab HTML elements by their 'id' once and store them in
// 'const' variables (safe because nav.js uses 'defer' in index.html, so HTML is already loaded)
const projectsBtn = document.getElementById("nav-projects");
const studiesBtn = document.getElementById("nav-studies");
const projectsSection = document.getElementById("projects-section");
const studiesSection = document.getElementById("studies-section");
const backToTopBtn = document.getElementById("back-to-top");

// SPA navigation: switches between Projects and Studies sections without reloading the page
function showSection(sectionName) {
  // '===' checks strict equality (same value AND same data type)
  if (sectionName === "projects") {
    // classList.add / remove toggles CSS classes dynamically (no inline styles => separation 
    // of concerns)
    // Removing 'hidden' reveals the section; adding 'hidden' sets display: none from style.css
    projectsSection.classList.remove("hidden");
    studiesSection.classList.add("hidden");

    // Update visual highlight (.nav-btn.active in CSS) and notify screen readers (aria-current)
    projectsBtn.classList.add("active");
    studiesBtn.classList.remove("active");

    projectsBtn.setAttribute("aria-current", "page");
    studiesBtn.removeAttribute("aria-current");

    // Update the browser tab title to match the visible section
    document.title = "Projects | Interactive Portfolio";
  } else {
    studiesSection.classList.remove("hidden");
    projectsSection.classList.add("hidden");

    // Update visual highlight and notify screen readers of the active section
    studiesBtn.classList.add("active");
    projectsBtn.classList.remove("active");

    studiesBtn.setAttribute("aria-current", "page");
    projectsBtn.removeAttribute("aria-current");

    document.title = "Studies & Experience | Interactive Portfolio";
  }

  // Smoothly scroll back to the top of the page whenever the user switches sections
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Navigation click events: clicking a button updates window.location.hash; 
// changing the hash triggers the 'hashchange' routing mechanism, ensuring the section 
// persists on page refresh (F5) and supports browser Back/Forward navigation
projectsBtn.addEventListener("click", () => {
  window.location.hash = "projects";
});

studiesBtn.addEventListener("click", () => {
  window.location.hash = "studies";
});

// Back to Top button logic: runs every time the user scrolls the window
window.addEventListener("scroll", () => {
  // window.scrollY = pixels scrolled vertically; window.innerHeight = visible window height
  // Show the button once the user scrolls down past 10% (0.1) of the screen height
  if (window.scrollY > window.innerHeight * 0.1) {
    backToTopBtn.classList.remove("hidden");
  } else {
    backToTopBtn.classList.add("hidden");
  }
});

// Clicking Back to Top scrolls smoothly to the top of the document (y = 0)
backToTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Set current year dynamically in the footer (replaces the "2026" fallback from index.html)
const yearSpan = document.getElementById("current-year");
// Defensive check: prevents an error if #current-year does not exist in HTML
if (yearSpan) {
  // new Date().getFullYear() reads the current 4-digit year; textContent safely updates only the text
  yearSpan.textContent = new Date().getFullYear();
}

// Hash-based routing: reads the URL fragment (#) to display the correct section;
// defaults to 'projects' if no valid hash is provided
function applyRoute() {
  if (window.location.hash === "#studies") {
    showSection("studies");
  } else {
    showSection("projects");
  }
}

// at page loading (refresh included)
applyRoute();

// when the user changes the hash or uses back/forward
window.addEventListener("hashchange", applyRoute);