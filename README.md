# Interactive Portfolio (SPA)

An interactive **Single-Page Application (SPA)** portfolio built with **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)**. This documentation covers the core application shell, semantic markup, visual design system, responsive layout, and client-side navigation.

## Overview & Key Features

* **Single-Page Navigation & Hash Routing:** Seamless client-side switching between the *Projects* and *Studies & Experience* sections without reloading the page. Uses URL hash routing (`#projects`, `#studies`) to persist the active view on page reload (F5) and support browser Back/Forward navigation, alongside dynamic browser tab titles and automatic smooth scrolling to the top.
* **Prepared UI Scaffolding:** Complete semantic markup for project filtering controls, an error feedback container, a validated studies submission form, and shared responsive card grids ready for dynamic content injection.
* **Responsive & Accessible Interface:** Built with a sticky navigation bar, a sticky footer layout, a scroll-triggered *Back to Top* button, visible keyboard focus states, and screen-reader support.
* **Dynamic Footer Enhancement:** Automatically updates the copyright year via JavaScript while preserving a static HTML fallback.

- **Studies & Experience Mini-CMS:** Allows users to add and delete study or experience entries directly from the UI, with automatic persistence in the browser via `localStorage`.

## Tech Stack

* **Structure:** Semantic HTML5
* **Styling:** CSS3 (Custom Properties, Flexbox, CSS Grid, Media Queries)
* **Data:** [GitHub REST API](https://docs.github.com/en/rest) (public repositories endpoint)
- **Logic:** Modern Vanilla JavaScript (ES6+, DOM API, Web Storage API / `localStorage`)
* **Icons:** [Bootstrap Icons](https://icons.getbootstrap.com/) (loaded via CDN)

## Project Structure & File Breakdown

    .
    ├── index.html                  # Semantic HTML structure & SPA layout
    ├── style.css                   # Theme tokens, layout, responsive rules & accessibility styles
    ├── nav.js                      # SPA navigation, Back-to-Top button & dynamic footer year
    ├── projects.js                 # GitHub API fetching, live search, language filter & sorting
    ├── studies.js                  # Studies & Experience CRUD logic and localStorage persistence
    ├── images/
    │   └── coding-background.jpg   # Background image used with a readability overlay
    └── README.md                   # Project documentation

### 1. `index.html`

Defines the semantic skeleton of the entire application without any inline CSS or inline JavaScript:

* **`<head>`:** Configures document metadata, responsive viewport settings, Bootstrap Icons, `style.css`, and deferred external script loading (`defer`) so scripts download in parallel with HTML parsing and run in order once the DOM is ready.
* **`<header>`:** Displays the portfolio heading and a `<nav>` bar with `<button>` controls (`#nav-projects`, `#nav-studies`) for switching between SPA views.
* **`<main>`:** Organizes the two primary views:
  * **`#projects-section`:** Contains the `.controls` bar (search input, language selector, and date sort selector), an initially hidden `#projects-error` container, and an empty `#projects-container` CSS Grid container prepared for dynamic cards.
  * **`#studies-section`:** Initially hidden via `.hidden`; contains `#studies-form` (Institution, Period, and Description fields with linked `<label>` elements and native `required` validation) and an empty `#studies-list` grid container.
* **Floating Utility & `<footer>`:** Includes the `#back-to-top` button (hidden until the user scrolls down) and a semantic `<footer>` featuring `<address>` and `<span>` hooks for dynamic year updates and styled author names.

### 2. `style.css`

Centralizes the visual identity, layout behavior, and responsive styling:

* **Theme Variables (`:root`):** Stores color tokens in one place to maintain visual consistency across components and allow single-point theme updates.
* **Sticky Footer Layout:** Applies a vertical Flexbox column on `body` (`min-height: 100vh`) paired with `flex: 1` on `main`, ensuring the footer remains anchored at the bottom even when page content is short.
* **Background & Typography Readability:** Places a semi-transparent white gradient overlay over `images/coding-background.jpg` (`background-attachment: fixed`) and sets `line-height: 1.5` for comfortable reading.
* **Sticky vs. Fixed Positioning:** Uses `position: sticky; top: 0` on `<header>` (keeping it inside the normal document flow while pinning it during scroll) and `position: fixed` on `#back-to-top` (anchoring it to the viewport corner).
* **Reusable Layout & State Classes:** Combines Flexbox (header, controls, sticky footer) and CSS Grid (`.cards-grid`), along with clean state utility classes (`.active`, `.hidden`).

### 3. `nav.js`

Handles global UI behavior and SPA navigation state:

* **SPA Section Switching & Hash Routing (`showSection`, `applyRoute`):** Synchronizes the active view with the URL hash (`window.location.hash`). Handles initial page loading and browser history changes (`hashchange`) so the user's active tab is preserved across page refreshes. Toggles the `.hidden` class, keeps the visual `.active` styling and `aria-current="page"` synchronized on navigation buttons, updates `document.title`, and smoothly scrolls to the top.
* **Back-to-Top Button:** Listens to window scroll events to show or hide `#back-to-top` dynamically and smoothly returns the user to the top on click.
* **Dynamic Copyright Year:** Updates `#current-year` in the footer with the current year via `new Date().getFullYear()`.


### 4. `projects.js`

Handles everything related to the *Projects* section: loading the data, rendering it and updating it when the user interacts with the controls:

* **Data Fetching (`fetchProjects`):** Uses `fetch` with `async/await` to request `https://api.github.com/users/{username}/repos`. Since `fetch` does not reject on HTTP errors (like 404), the response is checked with `response.ok` and an error is thrown manually before the body is parsed with `response.json()`.
* **Error Handling (`initProjects`, `showProjectsError`):** The whole loading process is wrapped in a `try...catch` block. If the user does not exist, the API is down or the network fails, a friendly message is displayed in `#projects-error` directly in the UI instead of only being logged to the console.
* **Rendering (`createProjectCard`, `renderProjects`):** Each repository becomes an `<article class="card">` built with DOM methods (`createElement`, `textContent`, `append`). Missing descriptions get a fallback text, and an empty result displays a *"No projects found."* message.
* **Dynamic Language Dropdown (`populateLanguageFilter`):** Extracts the unique programming languages from the API data using a `Set`, ignores repositories without a language (`null`) and generates one `<option>` element for each language.
* **Combined Filtering (`filterProjects`):** A project is kept only if its name matches the search text (case-insensitive) **and** its language matches the selected one (or *All Languages* is selected).
* **Sorting (`sortProjects`):** Sorts a **copy** of the filtered array by `created_at` (newest or oldest first), so the original array returned by the API is never modified.
* **Live Updates (`updateProjects`):** Runs the pipeline *filter → sort → render* every time the user interacts with a control, using `input` for the search field and `change` for both dropdowns.

Data flow:

```
GitHub API → allProjects (original array, never modified)
                  │
                  ▼
     filterProjects (name AND language)
                  │
                  ▼
     sortProjects (newest / oldest)
                  │
                  ▼
     renderProjects → cards in #projects-container
```

To display the repositories of another GitHub account, change the `GITHUB_USERNAME` constant at the top of `projects.js`.

> **Note:** The GitHub API is used without authentication, so it is limited to about 60 requests per hour per IP address. If the limit is exceeded, the error message is displayed in the page until the limit resets.

### 5. `studies.js`

Manages the *Studies & Experience* mini-CMS, dynamic card rendering, and client-side persistence:

- **Form Handling & Validation:** Intercepts the `#studies-form` `submit` event with `event.preventDefault()` to prevent page reloads, trims whitespace from user inputs, verifies non-empty values, generates a unique `id` via `Date.now()`, appends the new object to the `allStudies` array, and resets the form.
- **Local Storage Persistence (`saveStudies` / `loadStudies`):** Serializes `allStudies` with `JSON.stringify()` under the `portfolio_studies` key on every change. On page load, retrieves and parses stored data with `JSON.parse()` wrapped in a `try...catch` block to safely fall back to an empty array if stored JSON is corrupted.
- **Dynamic Card Rendering (`renderStudyCard`):** Builds semantic `<article class="card">` elements using `document.createElement()` and populates all user-supplied fields (`institution`, `period`, `description`) exclusively via `.textContent` to prevent XSS injection.
- **Item Deletion (Bonus):** Attaches a click listener to each card's `.delete-btn` button that filters the entry out of `allStudies` by its unique `id`, updates `localStorage`, and removes the `<article>` element from the DOM with `card.remove()`.
- **Empty State Handling (`checkEmptyStudies`):** Dynamically displays an informative `.empty-state` message when no study entries exist (on initial load or after deleting the last card) and removes it once a new entry is added, using only `createElement()` and `.textContent` to prevent XSS.

## Best Practices & Principles Applied

This foundation was designed around core web development principles:


### Separation of Concerns (SoC)

* **Strict Responsibility Split:** HTML manages structure and semantics, CSS manages presentation, and JavaScript manages behavior—with **no inline styles** and **no inline `onclick` handlers**.
* **Modular Architecture:** Navigation and global UI logic are isolated in `nav.js`, keeping the codebase clean and easy to extend with separate feature scripts.

### Semantic HTML5 & Proper Tag Selection

* **Semantic Landmarks:** Uses `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`, and `<address>` rather than generic nested `<div>` wrappers.
* **Buttons vs. Links:** Uses `<button>` elements instead of `<a href="...">` for SPA navigation since switching sections triggers a JavaScript state change without loading a new URL.
* **`id` vs. `class`:** Reserves unique `id` attributes for JavaScript DOM queries (`getElementById`) and `<label for="...">` associations, while reusable `class` attributes manage CSS styling and UI states.
* **`<div>` vs. `<span>`:** Uses `<div>` as a block-level layout container and `<span>` as an inline styling/DOM hook (`#current-year`, `.authors`), avoiding misuse of semantic emphasis tags like `<strong>` purely for visual weight.

### Web Accessibility (A11y)

* **Screen-Reader Navigation State:** Synchronizes `aria-current="page"` alongside the visual `.active` class so assistive technologies announce the currently open section.
* **Accessible Controls:** Provides `aria-label` attributes on form controls without visible labels and on the *Back to Top* button.
* **Decorative Icons:** Marks Bootstrap Icons with `aria-hidden="true"` so screen readers ignore purely decorative elements.
* **Accessible Forms:** Explicitly pairs each `<label for="...">` with its matching input `id` for click-to-focus usability and screen-reader clarity.
* **Contrast & Focus:** Follows WCAG AA contrast guidelines, preserves text legibility over the background image via a translucent overlay, and provides clear `:focus` outlines.

### UI/UX & Modern CSS Practices

* **60-30-10 Color Rule & Repetition:** Structures background, surface, and accent colors through `:root` custom properties to achieve visual balance and consistency across the entire UI.
* **Flexbox + CSS Grid:** Uses Flexbox for one-dimensional layout alignment and CSS Grid for responsive multi-column card layouts.
* **Normal Flow Awareness:** Applies `position: sticky` when preserving document flow is important (`<header>`) and `position: fixed` when anchoring directly to the viewport (`#back-to-top`).

### Performance, DOM & Progressive Enhancement

* **Non-Blocking Script Loading (`defer`):** Places `<script>` tags in `<head>` with `defer` so scripts download in parallel without blocking HTML parsing and execute in order after the DOM tree is built.
* **Native HTML5 Form Validation:** Uses `name` and `required` attributes on form fields so browsers validate missing inputs natively before submission.
* **Progressive Enhancement:** Ships a static fallback year (`2026`) in the footer HTML that `nav.js` dynamically upgrades when JavaScript is available.

## How to Run Locally

1. **Clone the repository:**

       git clone <repository-url>
       cd <repository-folder>

2. **Launch the application:**
   * Open `index.html` directly in your browser, **or**
   * Use the **Live Server** extension in VS Code (recommended for local development).

## Authors

* **Ion Alexia**
* **Hrum Irina**
* **Matei Ana-Cristina**

*POLITEHNICA Bucharest — Faculty of Automatic Control and Computer Science*
