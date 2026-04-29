import {
    playStart,
    playClick,
    playError,
    playWin,
    playEnd
} from "../utils/audioManager.js";

let sequence = [];
let playerSequence = [];
let level = 0;
let score = 0;
let acceptingInput = false;
let gameOver = false;
let gameStarted = false;
let difficulty = "easy";
let scoreCallback = null;
let currentContainer = null;

const colours = ["green", "red", "yellow", "blue"];

const levels = {
    easy: { maxLevel: 5 },
    normal: { maxLevel: 8 },
    hard: { maxLevel: 12 }
};

export function initGame(container, updateScore) {
    currentContainer = container;
    scoreCallback = updateScore;

    resetValues();
    renderStartScreen();
    updateDisplay();
}

/* ================= START SCREEN ================= */

function renderStartScreen() {
    currentContainer.innerHTML = `
        <div class="game-card pattern-game">
            <div class="game-title">🌈 Pattern Game</div>

            <p>Select difficulty and press Start.</p>

            <div class="pattern-level-box">
                <label for="patternDifficulty">Difficulty</label>
                <select id="patternDifficulty">
                    <option value="easy">Easy (5 levels)</option>
                    <option value="normal">Normal (8 levels)</option>
                    <option value="hard">Hard (12 levels)</option>
                </select>
            </div>

            <div class="pattern-actions">
                <button id="startPatternBtn">Start Game</button>
            </div>

            <div class="pattern-message">
                Ready when you are.
            </div>
        </div>
    `;

    currentContainer.querySelector("#patternDifficulty")
        .addEventListener("change", e => difficulty = e.target.value);

    currentContainer.querySelector("#startPatternBtn")
        .addEventListener("click", startGame);
}

/* ================= START GAME ================= */

function startGame() {
    resetValues();
    gameStarted = true;

    renderGame();
    updateDisplay();

    playStart();
}

/* ================= MAIN UI ================= */

function renderGame() {
    const maxLevel = levels[difficulty].maxLevel;

    currentContainer.innerHTML = `
        <div class="game-card pattern-game">
            <div class="game-title">🌈 Pattern Game</div>

            <div class="pattern-stats">
                <span>Level: <strong id="patternLevel">0</strong>/${maxLevel}</span>
                <span>Score: <strong id="patternScore">0</strong></span>
            </div>

            <div class="pattern-board">
                <button class="pattern-pad green" data-colour="green"></button>
                <button class="pattern-pad red" data-colour="red"></button>
                <button class="pattern-pad yellow" data-colour="yellow"></button>
                <button class="pattern-pad blue" data-colour="blue"></button>
            </div>

            <div class="pattern-actions">
                <button id="nextPatternBtn">Next</button>
                <button id="restartPatternBtn" class="secondary">Restart</button>
            </div>

            <div id="patternMessage" class="pattern-message">
                Press Next to begin.
            </div>

            <div id="patternResult" class="pattern-result hidden"></div>
        </div>
    `;

    currentContainer.querySelector("#nextPatternBtn")
        .addEventListener("click", startRound);

    currentContainer.querySelector("#restartPatternBtn")
        .addEventListener("click", restartGame);

    currentContainer.querySelectorAll(".pattern-pad")
        .forEach(pad => {
            pad.addEventListener("click", () => handlePadClick(pad.dataset.colour));
        });
}

/* ================= GAME FLOW ================= */

function startRound() {
    if (gameOver || acceptingInput === true) return;

    playerSequence = [];
    acceptingInput = false;
    level++;

    sequence.push(randomColour());

    updateDisplay();
    setMessage("Watch carefully...");

    playSequence();
}

function playSequence() {
    let i = 0;

    const interval = setInterval(() => {
        const colour = sequence[i];

        flash(colour);
        playClick();

        i++;

        if (i >= sequence.length) {
            clearInterval(interval);

            setTimeout(() => {
                acceptingInput = true;
                setMessage("Your turn!");
            }, 400);
        }
    }, 650);
}

/* ================= PLAYER ================= */

function handlePadClick(colour) {
    if (!acceptingInput || gameOver || !gameStarted) return;

    playClick();
    flash(colour);

    playerSequence.push(colour);

    const index = playerSequence.length - 1;

    if (colour !== sequence[index]) {
        score = Math.max(0, score - 5);
        updateDisplay();

        playError();

        finishGame(
            false,
            "💀 You Lose!",
            `Wrong pattern at level ${level}. Score: ${score}`
        );
        return;
    }

    score += 5;
    updateDisplay();

    if (playerSequence.length === sequence.length) {
        acceptingInput = false;

        const bonus = level * 10;
        score += bonus;

        updateDisplay();

        if (level >= levels[difficulty].maxLevel) {
            finishGame(
                true,
                "🎉 You Win!",
                `Completed all levels! Final score: ${score}`
            );
            return;
        }

        setMessage(`Correct! +${bonus} bonus`);
    }
}

/* ================= END GAME ================= */

function finishGame(isWin, title, message) {
    if (gameOver) return;

    gameOver = true;
    acceptingInput = false;

    if (isWin) {
        playWin();
    } else {
        playEnd();
    }

    const resultBox = currentContainer.querySelector("#patternResult");

    resultBox.classList.remove("hidden");
    resultBox.className = `pattern-result ${isWin ? "win" : "lose"}`;

    resultBox.innerHTML = `
        <h3>${title}</h3>
        <p>${message}</p>

        <div class="pattern-result-actions">
            <button id="playAgainPatternBtn" class="secondary">Play Again</button>
            <button id="finishPatternBtn" class="danger">Stop & Leaderboard</button>
        </div>
    `;

    currentContainer.querySelector("#playAgainPatternBtn")
        .addEventListener("click", restartGame);

    currentContainer.querySelector("#finishPatternBtn")
        .addEventListener("click", () => {
            document.getElementById("stopGameBtn")?.click();
        });

    setMessage(isWin ? "Amazing!" : "Try again!");
}

/* ================= HELPERS ================= */

function restartGame() {
    resetValues();
    renderStartScreen();
    updateDisplay();
    playStart();
}

function flash(colour) {
    const pad = currentContainer.querySelector(`.${colour}`);
    if (!pad) return;

    pad.classList.add("active");

    setTimeout(() => {
        pad.classList.remove("active");
    }, 300);
}

function updateDisplay() {
    const levelEl = currentContainer?.querySelector("#patternLevel");
    const scoreEl = currentContainer?.querySelector("#patternScore");

    if (levelEl) levelEl.textContent = level;
    if (scoreEl) scoreEl.textContent = score;

    if (typeof scoreCallback === "function") {
        scoreCallback(score);
    }
}

function setMessage(text) {
    const messageEl = currentContainer?.querySelector("#patternMessage");
    if (messageEl) messageEl.textContent = text;
}

function randomColour() {
    return colours[Math.floor(Math.random() * colours.length)];
}

function resetValues() {
    sequence = [];
    playerSequence = [];
    level = 0;
    score = 0;
    acceptingInput = false;
    gameOver = false;
    gameStarted = false;
}

export function stopGame() {
    return score;
}