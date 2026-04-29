import {
    getAllScores,
    getTopScores,
    clearScores
} from "../services/leaderboardService.js";

let isInitialised = false;

export function showLeaderboard() {
    const leaderboardSection = document.getElementById("leaderboardSection");
    const leaderboardBody = document.getElementById("leaderboardBody");

    if (!leaderboardSection || !leaderboardBody) return;

    leaderboardSection.classList.remove("hidden");

    setupLeaderboardEvents();
    renderLeaderboard();
}

export function hideLeaderboard() {
    const leaderboardSection = document.getElementById("leaderboardSection");

    if (leaderboardSection) {
        leaderboardSection.classList.add("hidden");
    }
}

function setupLeaderboardEvents() {
    if (isInitialised) return;

    const clearBtn = document.getElementById("clearLeaderboardBtn");

    if (clearBtn) {
        clearBtn.addEventListener("click", () => {
            const confirmed = confirm("Are you sure you want to clear the leaderboard?");

            if (!confirmed) return;

            clearScores();
            renderLeaderboard();
        });
    }

    isInitialised = true;
}

function renderLeaderboard() {
    const leaderboardBody = document.getElementById("leaderboardBody");

    if (!leaderboardBody) return;

    const scores = getTopScores(20);

    leaderboardBody.innerHTML = "";

    if (scores.length === 0) {
        leaderboardBody.innerHTML = `
            <tr>
                <td colspan="4">No scores yet. Play a game to appear here!</td>
            </tr>
        `;
        return;
    }

    scores.forEach(entry => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(entry.player)}</td>
            <td>${escapeHTML(entry.game)}</td>
            <td>${entry.score}</td>
            <td>${escapeHTML(entry.date)}</td>
        `;

        leaderboardBody.appendChild(row);
    });
}

export function refreshLeaderboard() {
    renderLeaderboard();
}

export function getLeaderboardSummary() {
    const scores = getAllScores();

    return {
        totalScores: scores.length,
        bestScore: scores.length > 0 ? scores[0].score : 0,
        bestPlayer: scores.length > 0 ? scores[0].player : "None"
    };
}

function escapeHTML(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}