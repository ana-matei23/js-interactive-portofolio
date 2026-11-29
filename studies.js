// DOM references (safe because studies.js is loaded with 'defer' in index.html)
const studiesForm = document.getElementById("studies-form");
const institutionInput = document.getElementById("study-institution");
const periodInput = document.getElementById("study-period");
const descriptionInput = document.getElementById("study-description");
const studiesList = document.getElementById("studies-list");

// Key used to store/retrieve data in browser's localStorage
const STORAGE_KEY = "portfolio_studies";

// Global array holding all study/experience objects
let allStudies = [];

// Save the current array to localStorage as a JSON string
function saveStudies() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(allStudies));
}

// Load saved studies from localStorage when the page opens
function loadStudies() {
  const savedData = localStorage.getItem(STORAGE_KEY);
  if (!savedData) {
    allStudies = [];
    return;
  }

  try {
    allStudies = JSON.parse(savedData);
  } catch (error) {
    console.error("Failed to parse studies from localStorage:", error);
    allStudies = [];
  }
}

// Create and append a single study card to the DOM
function renderStudyCard(study) {
  const card = document.createElement("article");
  card.classList.add("card");

  const title = document.createElement("h3");
  title.textContent = study.institution;

  const period = document.createElement("p");
  period.textContent = study.period;

  const description = document.createElement("p");
  description.textContent = study.description;

  card.append(title, period, description);
  studiesList.append(card);
}

// Initialize section on page load
loadStudies();
allStudies.forEach((study) => renderStudyCard(study));
