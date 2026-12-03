//Fetches the GitHub repositories of a user, displays them as cards and lets the visitor search, filter and sort them live

//constants and DOM references 
//the github account whose public repositories are displayed
const GITHUB_USERNAME = "ana-matei23";
//elements from index.html that this file reads from or writes to
const projectsContainer = document.getElementById("projects-container");//grid where the cards go
const projectsError = document.getElementById("projects-error");//paragraph for error messages
const searchInput = document.getElementById("search-input");//text input search by name
const languageFilter = document.getElementById("language-filter");//dropdown filter by language
const sortSelect = document.getElementById("sort-select");//dropdown newest/oldest

//the original list returned by the API
//every filter/sort works on a copy, so we can always start again from it
let allProjects = [];

//fetching data

//fetches the repos list and throws if the request failed
async function fetchProjects() {
//await- pauses this function until the server answers
  const response = await fetch(
    `https://api.github.com/users/${GITHUB_USERNAME}/repos`
  );

//fetch() does NOT fail on 404/403, so we check the status ourselves
//throwing here sends us straight to the catch block in initProjects()
  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.status}`);
  }

//convert the response body from JSON text into a JavaScript array
  return await response.json();
}

//error messages

//shows a user-friendly message directly in the page, not only in the console
function showProjectsError(message) {
  projectsError.textContent = message;
  projectsError.classList.remove("hidden"); //hidden- is the CSS class that hides the element
}

//hides the error message again, used after a successful load
function hideProjectsError() {
  projectsError.classList.add("hidden");
}

//initialization

//runs once when the page loads: gets the data, then builds the UI
async function initProjects() {
  try {
    projectsContainer.textContent = "Loading projects..."; //shown until the API answers
    allProjects = await fetchProjects(); //get the data from the API
    hideProjectsError(); //clear any old error
    populateLanguageFilter(allProjects); //fill the language dropdown once
    updateProjects(); //display the cards
  } catch (error) {
    projectsContainer.textContent = ""; //remove the loading text on failure
    // Covers both a wrong username/API problem thrown above
    // and network failures, fetch itself fails
    showProjectsError("Could not load projects. Check the username or try again later.");
  }
}

initProjects();

//rendering cards

//builds one card DOM element for a single project
function createProjectCard(project) {
  const card = document.createElement("article");
  card.classList.add("card");//card styling comes from style.css

  const title = document.createElement("h3");
  title.textContent = project.name;

  //some repos have no description (the API returns null), so we use a fallback text
  const description = document.createElement("p");
  description.textContent = project.description || "No description provided.";

  //stars line: text + Bootstrap star icon + number, e.g. "Stars ☆: 3"
  const stars = document.createElement("p");
  const starIcon = document.createElement("i");
  starIcon.classList.add("bi", "bi-star-fill", "star-icon"); //Bootstrap classes + our own class for styling
  starIcon.setAttribute("aria-hidden", "true"); //decorative icon, screen readers ignore it
  stars.append(starIcon, ` ${project.stargazers_count}`);

  //details line: main language and creation date, e.g. "JavaScript • Created: Dec 2026"
  const details = document.createElement("p");
  details.classList.add("project-details");
  const formattedDate = new Date(project.created_at).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
  const languageText = project.language || "No language detected"; //language can be null
  details.textContent = `${languageText} • Created: ${formattedDate}`;

  //direct link to the repository, opens in a new tab
  const repoLink = document.createElement("a");
  repoLink.href = project.html_url;
  repoLink.target = "_blank";
  repoLink.rel = "noopener noreferrer"; //security: the new tab cannot access this page
  repoLink.textContent = "View on GitHub →";

  //put all the elements inside the card and give the card back
  card.append(title, description, stars, details, repoLink);
  return card;
}

//clears the grid and draws one card for every project in the given array
function renderProjects(projects) {
  projectsContainer.innerHTML = ""; //remove the old cards first

//if the filters match nothing, show a message instead of an empty grid
  if (projects.length === 0) {
    projectsContainer.textContent = "No projects found.";
    return;
  }

  projects.forEach((project) => {
    projectsContainer.appendChild(createProjectCard(project));
  });
}

//language dropdown

//builds the language <option> elements from the unique languages in the API data
function populateLanguageFilter(projects) {
//a Set keeps each value only once, so duplicate languages disappear.
//filter(Boolean) removes null values (repos without a detected language)
  const languages = new Set(
    projects.map((project) => project.language).filter(Boolean)
  );

//create one <option> per language and add it after "All Languages"
  languages.forEach((language) => {
    const option = document.createElement("option");
    option.value = language;
    option.textContent = language;
    languageFilter.appendChild(option);
  });
}

//filtering and sorting

//keeps only the projects that match BOTH the search text and the selected language
function filterProjects(projects) {
//lowercase both sides so the search is not case sensitive
  const searchText = searchInput.value.toLowerCase();
  const selectedLanguage = languageFilter.value;

  return projects.filter((project) => {
    const matchesName = project.name.toLowerCase().includes(searchText);
//"all" is the value of the default option, which accepts every language
    const matchesLanguage =
      selectedLanguage === "all" || project.language === selectedLanguage;
//a project stays in the list only if both conditions are true
    return matchesName && matchesLanguage;
  });
}

//returns a sorted copy so the original array stays untouched
function sortProjects(projects, order) {
//[...projects] makes a copy, because sort() would change the original array
  return [...projects].sort((a, b) => {
//subtracting two dates gives a number: negative if a is older than b
    const difference = new Date(a.created_at) - new Date(b.created_at);
//newest first = reverse the difference
    return order === "newest" ? -difference : difference;
  });
}

//connecting everything 

//applies filter first, then sort, then redraws the cards
function updateProjects() {
  const filtered = filterProjects(allProjects);
  const sorted = sortProjects(filtered, sortSelect.value);
  renderProjects(sorted);
}

//re-run the whole pipeline every time the visitor changes a control
//'input' fires on every keystroke, 'change' fires when a dropdown value changes
searchInput.addEventListener("input", updateProjects);
languageFilter.addEventListener("change", updateProjects);
sortSelect.addEventListener("change", updateProjects);

// resets search, language filter, and sort order back to their initial values
const resetBtn = document.getElementById("reset-filters");
if (resetBtn) {
  resetBtn.addEventListener("click", () => {
    searchInput.value = "";
    languageFilter.value = "all";
    sortSelect.value = "newest";
    updateProjects();
  });
}