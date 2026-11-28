// Select navigation buttons and sections
const projectsBtn = document.getElementById("nav-projects");
const studiesBtn = document.getElementById("nav-studies");
const projectsSection = document.getElementById("projects-section");
const studiesSection = document.getElementById("studies-section");
const backToTopBtn = document.getElementById("back-to-top");

// Switch between Projects and Studies sections
function showSection(sectionName) {
  if (sectionName === "projects") {
    projectsSection.classList.remove("hidden");
    studiesSection.classList.add("hidden");

    projectsBtn.classList.add("active");
    studiesBtn.classList.remove("active");

    projectsBtn.setAttribute("aria-current", "page");
    studiesBtn.removeAttribute("aria-current");

    document.title = "Projects | Interactive Portfolio";
  } else {
    studiesSection.classList.remove("hidden");
    projectsSection.classList.add("hidden");

    studiesBtn.classList.add("active");
    projectsBtn.classList.remove("active");

    studiesBtn.setAttribute("aria-current", "page");
    projectsBtn.removeAttribute("aria-current");

    document.title = "Studies & Experience | Interactive Portfolio";
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Navigation click events
projectsBtn.addEventListener("click", () => {
  showSection("projects");
});

studiesBtn.addEventListener("click", () => {
  showSection("studies");
});

// Back to Top button logic
window.addEventListener("scroll", () => {
  if (window.scrollY > window.innerHeight * 0.1) {
    backToTopBtn.classList.remove("hidden");
  } else {
    backToTopBtn.classList.add("hidden");
  }
});

backToTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Set current year dynamically in the footer
const yearSpan = document.getElementById("current-year");
if (yearSpan) {
  yearSpan.textContent = new Date().getFullYear();
}