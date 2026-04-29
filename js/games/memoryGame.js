import {
    playStart,
    playClick,
    playError,
    playWin,
    playEnd
} from "../utils/audioManager.js";

let score = 0;
let moves = 0;
let matchedPairs = 0;
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let timer = null;
let timeLeft = 0;
let gameOver = false;
let gameStarted = false;
let difficulty = "easy";
let scoreCallback = null;
let currentContainer = null;

const levelSettings = {
    easy: {
        label: "Easy",
        time: 75,
        pairs: 6
    },
    normal: {
        label: "Normal",
        time: 60,
        pairs: 8
    },
    hard: {
        label: "Hard",
        time: 45,
        pairs: 10
    }
};

const allIcons = ["🍎", "🚀", "🎮", "⭐", "🐱", "🌈", "⚽", "🎲", "🍕", "🎵"];

export function initGame(container, updateScore) {
    currentContainer = container;
    scoreCallback = updateScore;

    resetValues();
    renderStartScreen();
    updateScoreDisplay();
}

function resetValues() {
    score = 0;
    moves = 0;
    matchedPairs = 0;
    firstCard = null;
    secondCard = null;
    lockBoard = false;
    gameOver = false;
    gameStarted = false;
    timeLeft = levelSettings[difficulty].time;

    clearInterval(timer);
}

function renderStartScreen() {
    const level = levelSettings[difficulty];

    currentContainer.innerHTML = `
        <div class="game-card memory-game">
            <div class="game-title">🃏 Memory Game</div>

            <p>Choose a difficulty level, then press Start.</p>

            <div class="memory-level-box">
                <label for="memoryDifficulty">Difficulty</label>
                <select id="memoryDifficulty">
                    <option value="easy" ${difficulty === "easy" ? "selected" : ""}>
                        Easy: 6 pairs, 75s
                    </option>
                    <option value="normal" ${difficulty === "normal" ? "selected" : ""}>
                        Normal: 8 pairs, 60s
                    </option>
                    <option value="hard" ${difficulty === "hard" ? "selected" : ""}>
                        Hard: 10 pairs, 45s
                    </option>
                </select>
            </div>

            <div class="memory-stats">
                <span>Pairs: <strong>${level.pairs}</strong></span>
                <span>Time: <strong>${level.time}</strong>s</span>
                <span>Level: <strong>${level.label}</strong></span>
            </div>

            <div class="memory-actions">
                <button id="startMemoryBtn">Start Game</button>
            </div>

            <div class="memory-message">
                Ready when you are.
            </div>
        </div>
    `;

    currentContainer.querySelector("#memoryDifficulty").addEventListener("change", event => {
        difficulty = event.target.value;
        renderStartScreen();
    });

    currentContainer.querySelector("#startMemoryBtn").addEventListener("click", startGame);
}

function startGame() {
    resetValues();
    gameStarted = true;

    renderGame();
    createCards();
    updateStats();
    updateScoreDisplay();
    startTimer();

    playStart();
}

function renderGame() {
    const level = levelSettings[difficulty];

    currentContainer.innerHTML = `
        <div class="game-card memory-game">
            <div class="game-title">🃏 Memory Game</div>

            <div class="memory-stats">
                <span>Level: <strong>${level.label}</strong></span>
                <span>Moves: <strong id="memoryMoves">0</strong></span>
                <span>Matches: <strong id="memoryMatches">0/${level.pairs}</strong></span>
                <span>Time: <strong id="memoryTimer">${level.time}</strong>s</span>
                <span>Score: <strong id="memoryScore">0</strong></span>
            </div>

            <div class="memory-grid" id="memoryGrid"></div>

            <div class="memory-actions">
                <button id="restartMemoryBtn" class="secondary">Restart</button>
            </div>

            <div class="memory-message" id="memoryMessage">
                Match all pairs before the timer ends!
            </div>

            <div id="memoryResult" class="memory-result hidden"></div>
        </div>
    `;

    currentContainer
        .querySelector("#restartMemoryBtn")
        .addEventListener("click", restartGame);
}

function createCards() {
    const grid = currentContainer.querySelector("#memoryGrid");
    const level = levelSettings[difficulty];
    const selectedIcons = allIcons.slice(0, level.pairs);
    const cardValues = shuffle([...selectedIcons, ...selectedIcons]);

    grid.innerHTML = "";

    cardValues.forEach((icon, index) => {
        const card = document.createElement("div");

        card.className = "memory-card";
        card.dataset.icon = icon;
        card.dataset.index = index;
        card.textContent = "?";

        card.addEventListener("click", () => flipCard(card));

        grid.appendChild(card);
    });
}

function flipCard(card) {
    if (gameOver || !gameStarted) return;
    if (lockBoard) return;
    if (card.classList.contains("flipped")) return;
    if (card.classList.contains("matched")) return;

    playClick();

    card.classList.add("flipped");
    card.textContent = card.dataset.icon;

    if (!firstCard) {
        firstCard = card;
        return;
    }

    secondCard = card;
    moves++;
    updateStats();

    checkMatch();
}

function checkMatch() {
    if (firstCard.dataset.icon === secondCard.dataset.icon) {
        handleMatch();
    } else {
        handleMismatch();
    }
}

function handleMatch() {
    firstCard.classList.add("matched");
    secondCard.classList.add("matched");

    matchedPairs++;
    score += 15;

    resetTurn();
    updateScoreDisplay();
    updateStats();
    setMessage("Nice match!");

    if (matchedPairs === levelSettings[difficulty].pairs) {
        const timeBonus = Math.max(0, timeLeft);
        score += timeBonus;
        updateScoreDisplay();

        finishGame(
            true,
            "🎉 You Win!",
            `You matched all pairs! Time bonus: +${timeBonus}. Final score: ${score}.`
        );
    }
}

function handleMismatch() {
    playError();

    lockBoard = true;
    score = Math.max(0, score - 2);

    setMessage("Not a match. Try again!");
    updateScoreDisplay();

    setTimeout(() => {
        if (!firstCard || !secondCard) return;

        firstCard.classList.remove("flipped");
        secondCard.classList.remove("flipped");

        firstCard.textContent = "?";
        secondCard.textContent = "?";

        resetTurn();
    }, 700);
}

function startTimer() {
    clearInterval(timer);

    timer = setInterval(() => {
        if (gameOver) {
            clearInterval(timer);
            return;
        }

        timeLeft--;

        const timerEl = currentContainer.querySelector("#memoryTimer");
        if (timerEl) timerEl.textContent = timeLeft;

        if (timeLeft <= 0) {
            finishGame(
                false,
                "💀 You Lose!",
                `Time is up. You matched ${matchedPairs}/${levelSettings[difficulty].pairs} pairs. Final score: ${score}.`
            );
        }
    }, 1000);
}

function finishGame(isWin, title, message) {
    if (gameOver) return;

    gameOver = true;
    gameStarted = false;
    lockBoard = true;
    clearInterval(timer);

    if (isWin) {
        playWin();
    } else {
        playEnd();
    }

    const resultBox = currentContainer.querySelector("#memoryResult");

    resultBox.classList.remove("hidden");
    resultBox.className = `memory-result ${isWin ? "win" : "lose"}`;

    resultBox.innerHTML = `
        <h3>${title}</h3>
        <p>${message}</p>

        <div class="memory-result-actions">
            <button id="playAgainMemoryBtn" class="secondary">Play Again</button>
            <button id="finishMemoryBtn" class="danger">Stop & Leaderboard</button>
        </div>
    `;

    currentContainer.querySelectorAll(".memory-card").forEach(card => {
        card.style.pointerEvents = "none";
    });

    currentContainer
        .querySelector("#playAgainMemoryBtn")
        .addEventListener("click", restartGame);

    currentContainer
        .querySelector("#finishMemoryBtn")
        .addEventListener("click", () => {
            document.getElementById("stopGameBtn")?.click();
        });

    setMessage(isWin ? "Excellent memory!" : "Try again and beat your score!");
    updateScoreDisplay();
}

function restartGame() {
    resetValues();
    renderStartScreen();
    updateScoreDisplay();
}

function resetTurn() {
    firstCard = null;
    secondCard = null;
    lockBoard = false;
}

function updateStats() {
    const movesEl = currentContainer?.querySelector("#memoryMoves");
    const matchesEl = currentContainer?.querySelector("#memoryMatches");
    const timerEl = currentContainer?.querySelector("#memoryTimer");

    if (movesEl) movesEl.textContent = moves;
    if (matchesEl) matchesEl.textContent = `${matchedPairs}/${levelSettings[difficulty].pairs}`;
    if (timerEl) timerEl.textContent = timeLeft;
}

function updateScoreDisplay() {
    const scoreEl = currentContainer?.querySelector("#memoryScore");

    if (scoreEl) {
        scoreEl.textContent = score;
    }

    if (typeof scoreCallback === "function") {
        scoreCallback(score);
    }
}

function setMessage(message) {
    const messageEl = currentContainer?.querySelector("#memoryMessage");

    if (messageEl) {
        messageEl.textContent = message;
    }
}

function shuffle(array) {
    return [...array]
        .map(value => ({ value, sort: Math.random() }))
        .sort((a, b) => a.sort - b.sort)
        .map(item => item.value);
}

export function stopGame() {
    clearInterval(timer);
    return score;
}