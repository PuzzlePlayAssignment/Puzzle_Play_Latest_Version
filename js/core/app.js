import {
    savePlayerName,
    getPlayerName
} from "./storage.js";

import {
    getState,
    setPlayerName,
    setCurrentGame,
    setCurrentScore,
    setGameRunning,
    resetGameState
} from "./state.js";

import {
    showHome,
    showGameSection,
    showLeaderboardSection,
    setActiveNav,
    clearActiveNav
} from "./router.js";

import { addScore } from "../services/leaderboardService.js";
import { showLeaderboard, hideLeaderboard } from "../ui/leaderboardUI.js";
import { initTheme } from "../utils/theme.js";
import { initAudio, toggleSound } from "../utils/audioManager.js";
import { initModalSystem, openModal, closeModal } from "../ui/modal.js";
import { cleanPlayerName, isValidPlayerName } from "../utils/helpers.js";
import { GAME_TITLES } from "../utils/constants.js";

import * as guessGame from "../games/guessGame.js";
import * as mathGame from "../games/mathGame.js";
import * as memoryGame from "../games/memoryGame.js";
import * as patternGame from "../games/patternGame.js";
import * as chessGame from "../games/chessGame.js";

/* ================= GAME MAP ================= */

const games = {
    guess: guessGame,
    math: mathGame,
    memory: memoryGame,
    pattern: patternGame,
    chess: chessGame
};

/* ================= START APP ================= */

document.addEventListener("DOMContentLoaded", initApp);

function initApp() {
    initTheme();
    initAudio();
    initModalSystem();

    setupPlayerSystem();
    setupNavigation();
    setupSound();

    showHome();
}

/* ================= PLAYER SYSTEM ================= */

function setupPlayerSystem() {
    const playerNameDisplay = document.getElementById("playerNameDisplay");
    const playerNameInput = document.getElementById("playerNameInput");
    const editNameInput = document.getElementById("editNameInput");

    const startBtn = document.getElementById("startBtn");
    const editNameBtn = document.getElementById("editNameBtn");
    const saveNameBtn = document.getElementById("saveNameBtn");
    const cancelEditBtn = document.getElementById("cancelEditBtn");

    const savedName = getPlayerName();

    if (savedName) {
        setPlayerName(savedName);

        if (playerNameDisplay) {
            playerNameDisplay.textContent = savedName;
        }
    } else {
        openModal("nameModal");
    }

    if (startBtn) {
        startBtn.addEventListener("click", () => {
            const name = cleanPlayerName(playerNameInput?.value || "");

            if (!isValidPlayerName(name)) {
                alert("Please enter a valid name.");
                return;
            }

            updatePlayerName(name);
            closeModal("nameModal");
            showHome();
        });
    }

    if (playerNameInput) {
        playerNameInput.addEventListener("keydown", event => {
            if (event.key === "Enter") {
                startBtn?.click();
            }
        });
    }

    if (editNameBtn) {
        editNameBtn.addEventListener("click", () => {
            if (editNameInput) {
                editNameInput.value = getState().playerName || "";
            }

            openModal("editNameModal");
            editNameInput?.focus();
        });
    }

    if (saveNameBtn) {
        saveNameBtn.addEventListener("click", () => {
            const newName = cleanPlayerName(editNameInput?.value || "");

            if (!isValidPlayerName(newName)) {
                alert("Name cannot be empty.");
                return;
            }

            updatePlayerName(newName);
            closeModal("editNameModal");
        });
    }

    if (editNameInput) {
        editNameInput.addEventListener("keydown", event => {
            if (event.key === "Enter") {
                saveNameBtn?.click();
            }
        });
    }

    if (cancelEditBtn) {
        cancelEditBtn.addEventListener("click", () => {
            closeModal("editNameModal");
        });
    }
}

function updatePlayerName(name) {
    const playerNameDisplay = document.getElementById("playerNameDisplay");

    savePlayerName(name);
    setPlayerName(name);

    if (playerNameDisplay) {
        playerNameDisplay.textContent = name;
    }
}

/* ================= NAVIGATION ================= */

function setupNavigation() {
    const homeBtn = document.getElementById("homeBtn");

if (homeBtn) {
    homeBtn.addEventListener("click", () => {
        stopGame(false); // stop without saving score
        showHome();
    });
}
    const gameButtons = document.querySelectorAll(
        ".nav button[data-game], .game-card[data-game]"
    );

    const startPlayingBtn = document.getElementById("startPlayingBtn");
    const stopGameBtn = document.getElementById("stopGameBtn");
    const leaderboardBtn = document.getElementById("leaderboardBtn");

    gameButtons.forEach(button => {
        button.addEventListener("click", () => {
            startGame(button.dataset.game);
        });
    });

    if (startPlayingBtn) {
        startPlayingBtn.addEventListener("click", () => {
            startGame("guess");
        });
    }

    if (stopGameBtn) {
        stopGameBtn.addEventListener("click", () => {
            stopGame(true);
        });
    }

    if (leaderboardBtn) {
        leaderboardBtn.addEventListener("click", () => {
            stopGame(false);
            showLeaderboardSection();
            showLeaderboard();
        });
    }
}

function setupSound() {
    const soundToggle = document.getElementById("soundToggle");

    if (soundToggle) {
        soundToggle.addEventListener("click", toggleSound);
    }
}

/* ================= GAME CONTROL ================= */

function startGame(gameName) {
    const state = getState();

    if (!state.playerName) {
        openModal("nameModal");
        return;
    }

    const selectedGame = games[gameName];

    if (!selectedGame || typeof selectedGame.initGame !== "function") {
        alert("This game is not available yet.");
        return;
    }

    stopGame(false);

    const gameContainer = document.getElementById("gameContainer");
    const currentGameTitle = document.getElementById("currentGameTitle");
    const stopGameBtn = document.getElementById("stopGameBtn");

    if (!gameContainer || !currentGameTitle || !stopGameBtn) {
        console.error("Game UI elements are missing.");
        return;
    }

    hideLeaderboard();
    showGameSection();
    setActiveNav(gameName);

    gameContainer.innerHTML = "";
    currentGameTitle.textContent = GAME_TITLES[gameName] || "Game";
    stopGameBtn.classList.remove("hidden");

    setCurrentGame(gameName);
    setCurrentScore(0);
    setGameRunning(true);

    selectedGame.initGame(gameContainer, score => {
        setCurrentScore(score);
    });
}

function stopGame(shouldSaveScore = false) {
    const state = getState();

    if (!state.currentGame) return;

    const gameContainer = document.getElementById("gameContainer");
    const stopGameBtn = document.getElementById("stopGameBtn");

    const activeGame = games[state.currentGame];
    let finalScore = state.currentScore;

    if (activeGame && typeof activeGame.stopGame === "function") {
        finalScore = activeGame.stopGame();
        setCurrentScore(finalScore);
    }

    if (shouldSaveScore) {
        addScore(state.playerName, state.currentGame, finalScore);
        alert(`Game Over! Your score: ${finalScore}`);

        showLeaderboardSection();
        showLeaderboard();
    }

    if (gameContainer) {
        gameContainer.innerHTML = "";
    }

    if (stopGameBtn) {
        stopGameBtn.classList.add("hidden");
    }

    resetGameState();
    clearActiveNav();
}