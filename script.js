// Change this to your real GitHub username
const GITHUB_USERNAME = 'ralucafracea'; 

const projectsContainer = document.getElementById('projects-container');
const searchInput = document.getElementById('search-input');
const loadingSpinner = document.getElementById('loading-spinner');
const errorMessage = document.getElementById('error-message');

let allProjects = []; // Store projects globally for client-side filtering

// Fallback projects in case there are fewer than 5 on GitHub
const fallbackProjects = [
    { name: "JS Project 1", description: "A simple ToDo application", language: "JavaScript", stargazers_count: 2, forks_count: 0, html_url: "#" },
    { name: "HTML/CSS Project", description: "Landing page for a local coffee shop", language: "HTML", stargazers_count: 1, forks_count: 1, html_url: "#" },
    { name: "Python Game", description: "No description available", language: "Python", stargazers_count: 5, forks_count: 2, html_url: "#" },
    { name: "C++ Snake Game", description: null, language: "C++", stargazers_count: 8, forks_count: 3, html_url: "#" },
    { name: "MySQL Database", description: "Library management database", language: "SQL", stargazers_count: 0, forks_count: 0, html_url: "#" }
];

// Main function to fetch and render projects
let selectedLanguage = 'All'; // Track the active language filter

// Main function to fetch and render projects
async function fetchGitHubProjects() {
    loadingSpinner.classList.remove('hidden');
    errorMessage.classList.add('hidden');
    projectsContainer.innerHTML = '';

    try {
        const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos`);
        
        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const data = await response.json();
        
        // Exclude forks
        let filteredData = data.filter(repo => repo.fork === false);

        // Sort by last update
        filteredData.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

        if (filteredData.length < 5) {
            allProjects = [...filteredData, ...fallbackProjects].slice(0, 5);
        } else {
            allProjects = filteredData;
        }

        loadingSpinner.classList.add('hidden');
        
        // NEW: Generate the filter buttons based on the loaded projects
        generateLanguageButtons();
        
        applyFilters();

    } catch (error) {
        console.error('An error occurred:', error);
        loadingSpinner.classList.add('hidden');
        errorMessage.classList.remove('hidden');
        
        allProjects = fallbackProjects;
        generateLanguageButtons();
        applyFilters();
    }
}

// NEW: Dynamically create buttons for each unique language found in your repos
function generateLanguageButtons() {
    const filterContainer = document.getElementById('language-filters');
    filterContainer.innerHTML = '';

    // Get unique languages, ignoring null/unspecified values
    const languages = ['All'];
    allProjects.forEach(repo => {
        if (repo.language && !languages.includes(repo.language)) {
            languages.push(repo.language);
        }
    });

    // Create a button for each language
    languages.forEach(lang => {
        const btn = document.createElement('button');
        btn.textContent = lang;
        btn.classList.add('filter-btn');
        if (lang === selectedLanguage) btn.classList.add('active');

        btn.addEventListener('click', () => {
            // Update active state class
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            selectedLanguage = lang;
            applyFilters(); // Trigger filter combination
        });

        filterContainer.appendChild(btn);
    });
}

// NEW: Combined logic for both Search Input AND Button Filters
function applyFilters() {
    const searchTerm = searchInput.value.toLowerCase();

    const filtered = allProjects.filter(repo => {
        // Check language button match
        const matchesLanguage = (selectedLanguage === 'All') || (repo.language === selectedLanguage);
        
        // Check search input match (name or language)
        const nameMatch = repo.name.toLowerCase().includes(searchTerm);
        const languageMatch = repo.language ? repo.language.toLowerCase().includes(searchTerm) : false;
        const matchesSearch = nameMatch || languageMatch;

        return matchesLanguage && matchesSearch;
    });

    renderProjects(filtered);
}

// Function to create HTML for each project card
function renderProjects(projects) {
    projectsContainer.innerHTML = '';

    if (projects.length === 0) {
        projectsContainer.innerHTML = '<p style="font-weight:600;">No projects match your criteria.</p>';
        return;
    }

    projects.forEach(repo => {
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
}

// Listen to search input typing and combine with button filter
searchInput.addEventListener('input', applyFilters);

// Call the function when the page loads
fetchGitHubProjects();

// Function to create HTML for each project card
function renderProjects(projects) {
    projectsContainer.innerHTML = ''; // Clear container

    if (projects.length === 0) {
        projectsContainer.innerHTML = '<p style="font-weight:600;">No projects match your search criteria.</p>';
        return;
    }

    projects.forEach(repo => {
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
}

// 3. Requirement 8-9: Real-time client-side search input filter
searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    
    // Filter by project name OR programming language
    const filteredProjects = allProjects.filter(repo => {
        const nameMatch = repo.name.toLowerCase().includes(searchTerm);
        const languageMatch = repo.language ? repo.language.toLowerCase().includes(searchTerm) : false;
        return nameMatch || languageMatch;
    });

    renderProjects(filteredProjects);
});

// Call the function when the page loads
fetchGitHubProjects();