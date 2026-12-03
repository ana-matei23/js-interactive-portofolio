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

// Helper function to display or remove the empty state message (without innerHTML to prevent XSS)
function checkEmptyStudies() {
  const existingEmptyMsg = studiesList.querySelector(".empty-state");

  if (allStudies.length === 0) {
    if (!existingEmptyMsg) {
      const emptyMsg = document.createElement("p");
      emptyMsg.classList.add("empty-state");
      emptyMsg.textContent =
        "No studies or experience added yet. Use the form above to add one.";
      studiesList.append(emptyMsg);
    }
  } else if (existingEmptyMsg) {
    existingEmptyMsg.remove();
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

  const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.classList.add("delete-btn");
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute("aria-label", `Delete ${study.institution}`);

    deleteBtn.addEventListener("click", () => {
      // 1. Remove from the main array
      allStudies = allStudies.filter((item) => item.id !== study.id);
      // 2. Update localStorage
      saveStudies();
      // 3. Remove from the DOM
      card.remove();
      // 4. Show empty state message if no studies remain
        checkEmptyStudies();
    });

    card.append(title, period, description, deleteBtn);

  studiesList.append(card);
}

// Handle form submission: prevent reload, save new study, update UI
studiesForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const institution = institutionInput.value.trim();
  const period = periodInput.value.trim();
  const description = descriptionInput.value.trim();

  // Extra check in case user enters only spaces
  if (!institution || !period || !description) {
    return;
  }

  const newStudy = {
    id: Date.now(),
    institution,
    period,
    description,
  };

  allStudies.push(newStudy);
  saveStudies();
  // Remove empty state message before rendering the new card
  checkEmptyStudies();
  renderStudyCard(newStudy);

  // Clear form fields after adding
  studiesForm.reset();
});

// Initialize section on page load
loadStudies();
checkEmptyStudies();
allStudies.forEach((study) => renderStudyCard(study));
