const GITHUB_USERNAME = "ana-matei23";

const projectsContainer = document.getElementById("projects-container");
const projectsError = document.getElementById("projects-error");
const searchInput = document.getElementById("search-input");
const languageFilter = document.getElementById("language-filter");
const sortSelect = document.getElementById("sort-select");

let allProjects = [];
// Fetches the repos list and throws if the request failed
async function fetchProjects() {
  const response = await fetch(
    `https://api.github.com/users/${GITHUB_USERNAME}/repos`
  );

  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.status}`);
  }

  return await response.json();
}
function showProjectsError(message) {
  projectsError.textContent = message;
  projectsError.classList.remove("hidden");
}

function hideProjectsError() {
  projectsError.classList.add("hidden");
}

async function initProjects() {
  try {
    allProjects = await fetchProjects();
    hideProjectsError();
    populateLanguageFilter(allProjects);
    updateProjects();
  } catch (error) {
    showProjectsError("Could not load projects. Check the username or try again later.");
  }
}

initProjects();

function createProjectCard(project) {
  const card = document.createElement("article");
  card.classList.add("card"); // check the card class name in style.css

  const title = document.createElement("h3");
  title.textContent = project.name;

  const description = document.createElement("p");
  description.textContent = project.description || "No description provided.";

  const stars = document.createElement("p");
  stars.textContent = `Stars: ${project.stargazers_count}`;

  card.append(title, description, stars);
  return card;
}

function renderProjects(projects) {
  projectsContainer.innerHTML = "";
    if (projects.length === 0) {
    projectsContainer.textContent = "No projects found.";
    return;
  }
  projects.forEach((project) => {
    projectsContainer.appendChild(createProjectCard(project));
  });
}
// Builds the language <option> elements from the unique languages in the API data
function populateLanguageFilter(projects) {
  const languages = new Set(
    projects.map((project) => project.language).filter(Boolean)
  );

  languages.forEach((language) => {
    const option = document.createElement("option");
    option.value = language;
    option.textContent = language;
    languageFilter.appendChild(option);
  });
}   
// Keeps only the projects that match BOTH the search text and the selected language
function filterProjects(projects) {
  const searchText = searchInput.value.toLowerCase();
  const selectedLanguage = languageFilter.value;

  return projects.filter((project) => {
    const matchesName = project.name.toLowerCase().includes(searchText);
    const matchesLanguage =
      selectedLanguage === "all" || project.language === selectedLanguage;
    return matchesName && matchesLanguage;
  });
}
// Returns a sorted copy so the original array stays untouched
function sortProjects(projects, order) {
  return [...projects].sort((a, b) => {
    const difference = new Date(a.created_at) - new Date(b.created_at);
    return order === "newest" ? -difference : difference;
  });
}
// Applies filter first, then sort, then redraws the cards
function updateProjects() {
  const filtered = filterProjects(allProjects);
  const sorted = sortProjects(filtered, sortSelect.value);
  renderProjects(sorted);
}

searchInput.addEventListener("input", updateProjects);
languageFilter.addEventListener("change", updateProjects);
sortSelect.addEventListener("change", updateProjects);