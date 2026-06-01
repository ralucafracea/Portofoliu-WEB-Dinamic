// Change this to your real GitHub username
const GITHUB_USERNAME = 'ralucafracea'; 

const projectsContainer = document.getElementById('projects-container');
const searchInput = document.getElementById('search-input');
const loadingSpinner = document.getElementById('loading-spinner');
const errorMessage = document.getElementById('error-message');
const loadMoreBtn = document.getElementById('load-more-btn');

let allProjects = []; // Store projects globally for client-side filtering
let selectedLanguage = 'All'; // Track the active language filter
let projectsLimit = 6; // Initial display limit for Load More (Requirement 10)
let currentFilteredList = []; // Track filtered list to determine load more behavior

// Fallback projects in case there are fewer than 5 on GitHub
const fallbackProjects = [
    { name: "JS Project 1", description: "A simple ToDo application", language: "JavaScript", stargazers_count: 2, forks_count: 0, html_url: "#" },
    { name: "HTML/CSS Project", description: "Landing page for a local coffee shop", language: "HTML", stargazers_count: 1, forks_count: 1, html_url: "#" },
    { name: "Python Game", description: "No description available", language: "Python", stargazers_count: 5, forks_count: 2, html_url: "#" },
    { name: "C++ Snake Game", description: null, language: "C++", stargazers_count: 8, forks_count: 3, html_url: "#" },
    { name: "MySQL Database", description: "Library management database", language: "SQL", stargazers_count: 0, forks_count: 0, html_url: "#" }
];

// Main function to fetch and render projects
async function fetchGitHubProjects() {
    loadingSpinner.classList.remove('hidden');
    errorMessage.classList.add('hidden');
    projectsContainer.innerHTML = '';
    loadMoreBtn.classList.add('hidden');

    try {
        const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos`);
        
        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const data = await response.json();
        
        // Exclude forks (Requirement 8-9)
        let filteredData = data.filter(repo => repo.fork === false);

        // Sort by last update (Requirement 8-9)
        filteredData.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

        if (filteredData.length < 5) {
            allProjects = [...filteredData, ...fallbackProjects].slice(0, 7);
        } else {
            allProjects = filteredData;
        }

        loadingSpinner.classList.add('hidden');
        
        generateLanguageButtons();
        applyFilters();

    } catch (error) {
        console.error('An error occurred:', error);
        loadingSpinner.classList.add('hidden');
        errorMessage.classList.remove('hidden'); // Show friendly error UI
        
        allProjects = fallbackProjects;
        generateLanguageButtons();
        applyFilters();
    }
}

// Dynamically create buttons for each unique language found in your repos
function generateLanguageButtons() {
    const filterContainer = document.getElementById('language-filters');
    filterContainer.innerHTML = '';

    const languages = ['All'];
    allProjects.forEach(repo => {
        if (repo.language && !languages.includes(repo.language)) {
            languages.push(repo.language);
        }
    });

    languages.forEach(lang => {
        const btn = document.createElement('button');
        btn.textContent = lang;
        btn.classList.add('filter-btn');
        if (lang === selectedLanguage) btn.classList.add('active');

        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            selectedLanguage = lang;
            projectsLimit = 6; // Reset limit when filter changes
            applyFilters(); 
        });

        filterContainer.appendChild(btn);
    });
}

// Combined logic for both Search Input AND Button Filters
function applyFilters() {
    const searchTerm = searchInput.value.toLowerCase();

    currentFilteredList = allProjects.filter(repo => {
        const matchesLanguage = (selectedLanguage === 'All') || (repo.language === selectedLanguage);
        const nameMatch = repo.name.toLowerCase().includes(searchTerm);
        const languageMatch = repo.language ? repo.language.toLowerCase().includes(searchTerm) : false;
        const matchesSearch = nameMatch || languageMatch;

        return matchesLanguage && matchesSearch;
    });

    renderProjects();
}

// Function to create HTML for each project card with pagination (Requirement 10)
function renderProjects() {
    projectsContainer.innerHTML = '';

    if (currentFilteredList.length === 0) {
        projectsContainer.innerHTML = '<p style="font-weight:600;">No projects match your criteria.</p>';
        loadMoreBtn.classList.add('hidden');
        return;
    }

    // Display only the chunk allowed by projectsLimit
    const projectsToDisplay = currentFilteredList.slice(0, projectsLimit);

    projectsToDisplay.forEach(repo => {
        const description = repo.description ? repo.description : "No description available";
        const language = repo.language ? repo.language : "Not specified";

        const cardHTML = `
            <div class="project-card">
                <div>
                    <h4>${repo.name}</h4>
                    <p>${description}</p>
                    <div class="project-stats">
                        <span>💻 ${language}</span>
                        <span>⭐ ${repo.stargazers_count}</span>
                        <span>🍴 ${repo.forks_count}</span>
                    </div>
                </div>
                <a href="${repo.html_url}" target="_blank" class="btn-github">View Code</a>
            </div>
        `;
        projectsContainer.insertAdjacentHTML('beforeend', cardHTML);
    });

    // Toggle Load More button visibility based on remaining items
    if (currentFilteredList.length > projectsLimit) {
        loadMoreBtn.classList.remove('hidden');
    } else {
        loadMoreBtn.classList.add('hidden');
    }
}

// Listen to search input typing
searchInput.addEventListener('input', () => {
    projectsLimit = 6; // Reset page limit while typing
    applyFilters();
});

// Click event for the Load More button (Requirement 10)
loadMoreBtn.addEventListener('click', () => {
    projectsLimit += 6; // Add 6 more projects on click
    renderProjects();
});

// Call the function when the page loads
fetchGitHubProjects();