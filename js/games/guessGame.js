import {
    playStart,
    playClick,
    playError,
    playWin,
    playEnd
} from "../utils/audioManager.js";

let secretNumber = 0;
let attemptsLeft = 0;
let score = 0;
let gameOver = false;
let gameStarted = false;
let difficulty = "easy";
let updateScoreCallback = null;
let currentContainer = null;

const levels = {
    easy: {
        label: "Easy",
        min: 1,
        max: 50,
        attempts: 8,
        bonus: 50
    },
    normal: {
        label: "Normal",
        min: 1,
        max: 100,
        attempts: 7,
        bonus: 80
    },
    hard: {
        label: "Hard",
        min: 1,
        max: 200,
        attempts: 6,
        bonus: 120
    }
};

export function initGame(container, onScoreUpdate) {
    currentContainer = container;
    updateScoreCallback = onScoreUpdate;

    score = 0;
    gameOver = false;
    gameStarted = false;

    renderStartScreen();
    updateScore();
}

function renderStartScreen() {
    const level = levels[difficulty];

    currentContainer.innerHTML = `
        <div class="game-card guess-game">
            <div class="game-title">🎯 Guess the Number</div>

            <p>
                Choose a difficulty level, then press Start.
            </p>

            <div class="guess-level-box">
                <label for="guessDifficulty">Difficulty</label>
                <select id="guessDifficulty">
                    <option value="easy" ${difficulty === "easy" ? "selected" : ""}>Easy: 1–50, 8 attempts</option>
                    <option value="normal" ${difficulty === "normal" ? "selected" : ""}>Normal: 1–100, 7 attempts</option>
                    <option value="hard" ${difficulty === "hard" ? "selected" : ""}>Hard: 1–200, 6 attempts</option>
                </select>
            </div>

            <div class="guess-info">
                <span>Range: <strong>${level.min}–${level.max}</strong></span>
                <span>Attempts: <strong>${level.attempts}</strong></span>
            </div>

            <div class="guess-actions">
                <button id="startGuessBtn">Start Game</button>
            </div>

            <div id="guessMessage" class="guess-message">
                Ready when you are.
            </div>
        </div>
    `;

    currentContainer.querySelector("#guessDifficulty").addEventListener("change", event => {
        difficulty = event.target.value;
        renderStartScreen();
    });

    currentContainer.querySelector("#startGuessBtn").addEventListener("click", startGame);
}

function startGame() {
    const level = levels[difficulty];

    secretNumber = randomNumber(level.min, level.max);
    attemptsLeft = level.attempts;
    score = 0;
    gameOver = false;
    gameStarted = true;

    playStart();
    renderGame();
    updateScore();
}

function renderGame() {
    const level = levels[difficulty];

    currentContainer.innerHTML = `
        <div class="game-card guess-game">
            <div class="game-title">🎯 Guess the Number</div>

            <p>
                I am thinking of a number between 
                <strong>${level.min}</strong> and <strong>${level.max}</strong>.
            </p>

            <div class="guess-info">
                <span>Level: <strong>${level.label}</strong></span>
                <span>Attempts Left: <strong id="guessAttempts">${attemptsLeft}</strong></span>
                <span>Score: <strong id="guessScore">${score}</strong></span>
            </div>

            <input 
                type="number" 
                id="guessInput" 
                min="${level.min}" 
                max="${level.max}" 
                placeholder="Enter your guess"
                autocomplete="off"
            >

            <div class="guess-actions">
                <button id="guessSubmitBtn">Submit Guess</button>
                <button id="guessRestartBtn" class="secondary">Restart</button>
            </div>

            <div id="guessMessage" class="guess-message">
                Make your first guess!
            </div>

            <div id="guessResult" class="guess-result hidden"></div>
        </div>
    `;

    currentContainer.querySelector("#guessSubmitBtn").addEventListener("click", checkGuess);
    currentContainer.querySelector("#guessRestartBtn").addEventListener("click", restartGame);

    currentContainer.querySelector("#guessInput").addEventListener("keydown", event => {
        if (event.key === "Enter") {
            checkGuess();
        }
    });

    currentContainer.querySelector("#guessInput").focus();
}

function checkGuess() {
    if (gameOver || !gameStarted) return;

    const level = levels[difficulty];
    const input = currentContainer.querySelector("#guessInput");
    const guess = Number(input.value);

    if (!guess || guess < level.min || guess > level.max) {
        playError();
        setMessage(`Please enter a number between ${level.min} and ${level.max}.`, "warning");
        return;
    }

    attemptsLeft--;

    if (guess === secretNumber) {
        score = level.bonus + attemptsLeft * 10;
        updateScore();

        finishGame(
            true,
            "🎉 You Win!",
            `Correct! The number was ${secretNumber}. Final score: ${score}.`
        );
        return;
    }

    if (attemptsLeft <= 0) {
        score = 0;
        updateScore();

        finishGame(
            false,
            "💀 You Lose!",
            `You ran out of attempts. The correct number was ${secretNumber}. Final score: ${score}.`
        );
        return;
    }

    playError();

    if (guess < secretNumber) {
        setMessage("Too low! Try a higher number.", "warning");
    } else {
        setMessage("Too high! Try a lower number.", "warning");
    }

    input.value = "";
    updateUI();
    updateScore();
}

function finishGame(isWin, title, text) {
    gameOver = true;
    gameStarted = false;

    if (isWin) {
        playWin();
    } else {
        playEnd();
    }

    const input = currentContainer.querySelector("#guessInput");
    const submitBtn = currentContainer.querySelector("#guessSubmitBtn");
    const resultBox = currentContainer.querySelector("#guessResult");

    if (input) input.disabled = true;
    if (submitBtn) submitBtn.disabled = true;

    resultBox.classList.remove("hidden");
    resultBox.className = `guess-result ${isWin ? "win" : "lose"}`;

    resultBox.innerHTML = `
        <h3>${title}</h3>
        <p>${text}</p>

        <div class="guess-result-actions">
            <button id="playAgainGuessBtn" class="secondary">Play Again</button>
            <button id="finishGuessBtn" class="danger">Stop & Leaderboard</button>
        </div>
    `;

    currentContainer
        .querySelector("#playAgainGuessBtn")
        .addEventListener("click", restartGame);

    currentContainer
        .querySelector("#finishGuessBtn")
        .addEventListener("click", () => {
            document.getElementById("stopGameBtn")?.click();
        });

    setMessage(
        isWin ? "Excellent guessing!" : "Try again and beat the number!",
        isWin ? "success" : "error"
    );

    updateUI();
    updateScore();
}

function restartGame() {
    score = 0;
    gameOver = false;
    gameStarted = false;
    renderStartScreen();
    updateScore();
}

function updateUI() {
    const attemptsEl = currentContainer.querySelector("#guessAttempts");
    const scoreEl = currentContainer.querySelector("#guessScore");

    if (attemptsEl) attemptsEl.textContent = attemptsLeft;
    if (scoreEl) scoreEl.textContent = score;
}

function updateScore() {
    if (typeof updateScoreCallback === "function") {
        updateScoreCallback(score);
    }
}

function setMessage(text, type = "") {
    const message = currentContainer.querySelector("#guessMessage");

    if (!message) return;

    message.textContent = text;
    message.className = `guess-message ${type}`;
}

function randomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function stopGame() {
    return score;
}