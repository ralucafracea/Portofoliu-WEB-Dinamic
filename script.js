// Change this to your real GitHub username
const GITHUB_USERNAME = 'ralucafracea'; 

const projectsContainer = document.getElementById('projects-container');

// Fallback projects in case there are fewer than 5 on GitHub
const fallbackProjects = [
    { name: "JS Project 1", description: "A simple ToDo application", language: "JavaScript", stargazers_count: 2, forks_count: 0, html_url: "#" },
    { name: "HTML/CSS Project", description: "Landing page for a local coffee shop", language: "HTML", stargazers_count: 1, forks_count: 1, html_url: "#" },
    { name: "Python Game", description: "No description available", language: "Python", stargazers_count: 5, forks_count: 2, html_url: "#" },
    { name: "MySQL Database", description: "Library management database", language: "SQL", stargazers_count: 0, forks_count: 0, html_url: "#" },
    { name: "Web Portfolio", description: "This exact project", language: "JavaScript", stargazers_count: 10, forks_count: 3, html_url: "#" }
];

// Main function to fetch and render projects
async function fetchGitHubProjects() {
    try {
        const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos`);
        
        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const data = await response.json();
        let projectsToDisplay = data;

        // Check if there are fewer than 5 projects
        if (data.length < 5) {
            console.log("Fewer than 5 projects on GitHub. Combining with fallback projects.");
            // Combine fetched projects with fallback ones until we have at least 5
            projectsToDisplay = [...data, ...fallbackProjects].slice(0, 5);
        } else {
            // If you have 5 or more, display ALL of them (removed the .slice limit)
            projectsToDisplay = data;
        }

        renderProjects(projectsToDisplay);

    } catch (error) {
        console.error('An error occurred while fetching data:', error);
        // On error (e.g., no internet), display fallback projects
        renderProjects(fallbackProjects);
    }
}

// Function to create HTML for each project card
function renderProjects(projects) {
    projectsContainer.innerHTML = ''; // Clear the container

    projects.forEach(repo => {
        // Fallback for missing description or language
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
        
        // Append card to the main container
        projectsContainer.insertAdjacentHTML('beforeend', cardHTML);
    });
}

// Call the function when the page loads
fetchGitHubProjects();