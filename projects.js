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