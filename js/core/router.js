const sections = {
    home: document.getElementById("homeSection"),
    game: document.getElementById("gameSection"),
    leaderboard: document.getElementById("leaderboardSection")
};

export function showSection(sectionName) {
    Object.values(sections).forEach(section => {
        if (section) section.classList.add("hidden");
    });

    if (sections[sectionName]) {
        sections[sectionName].classList.remove("hidden");
    }
}

export function showHome() {
    showSection("home");
    clearActiveNav();
}

export function showGameSection() {
    showSection("game");
}

export function showLeaderboardSection() {
    showSection("leaderboard");
    clearActiveNav();
}

export function setActiveNav(gameName) {
    const navButtons = document.querySelectorAll(".nav button[data-game]");

    navButtons.forEach(button => {
        button.classList.toggle("active", button.dataset.game === gameName);
    });
}

export function clearActiveNav() {
    const buttons = document.querySelectorAll(".nav button");

    buttons.forEach(button => {
        button.classList.remove("active");
    });
}

export function goHome() {
    document.getElementById("homeSection").classList.remove("hidden");
    document.getElementById("gameSection").classList.add("hidden");
    document.getElementById("leaderboardSection").classList.add("hidden");

    document.getElementById("stopGameBtn").classList.add("hidden");
}