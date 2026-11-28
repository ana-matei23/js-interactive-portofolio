// Select navigation buttons
const projectsBtn = document.getElementById("nav-projects");
const studiesBtn = document.getElementById("nav-studies");

// Select page sections
const projectsSection = document.getElementById("projects-section");
const studiesSection = document.getElementById("studies-section");

// Switch to the Projects section
projectsBtn.addEventListener("click", () => {
  projectsSection.classList.remove("hidden");
  studiesSection.classList.add("hidden");

  projectsBtn.classList.add("active");
  studiesBtn.classList.remove("active");
});

// Switch to the Studies & Experience section
studiesBtn.addEventListener("click", () => {
  studiesSection.classList.remove("hidden");
  projectsSection.classList.add("hidden");

  studiesBtn.classList.add("active");
  projectsBtn.classList.remove("active");
});

// Back to Top button logic
const backToTopBtn = document.getElementById("back-to-top");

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
