/* =========================================
   NAVBAR.JS
   Navigation UI helper functions
========================================= */

export function initNavbar(onGameSelect, onLeaderboardSelect) {
    const navGameButtons = document.querySelectorAll(".nav button[data-game]");
    const gameCards = document.querySelectorAll(".game-card[data-game]");
    const leaderboardBtn = document.getElementById("leaderboardBtn");
    const startPlayingBtn = document.getElementById("startPlayingBtn");

    navGameButtons.forEach(button => {
        button.addEventListener("click", () => {
            if (typeof onGameSelect === "function") {
                onGameSelect(button.dataset.game);
            }
        });
    });

    gameCards.forEach(card => {
        card.addEventListener("click", () => {
            if (typeof onGameSelect === "function") {
                onGameSelect(card.dataset.game);
            }
        });
    });

    if (startPlayingBtn) {
        startPlayingBtn.addEventListener("click", () => {
            if (typeof onGameSelect === "function") {
                onGameSelect("guess");
            }
        });
    }

    if (leaderboardBtn) {
        leaderboardBtn.addEventListener("click", () => {
            if (typeof onLeaderboardSelect === "function") {
                onLeaderboardSelect();
            }
        });
    }
}

export function setActiveNav(gameName) {
    const navButtons = document.querySelectorAll(".nav button[data-game]");

    navButtons.forEach(button => {
        button.classList.toggle("active", button.dataset.game === gameName);
    });
}

export function clearActiveNav() {
    document.querySelectorAll(".nav button").forEach(button => {
        button.classList.remove("active");
    });
}

export function updatePlayerDisplay(playerName) {
    const playerNameDisplay = document.getElementById("playerNameDisplay");

    if (playerNameDisplay) {
        playerNameDisplay.textContent = playerName || "Guest";
    }
}