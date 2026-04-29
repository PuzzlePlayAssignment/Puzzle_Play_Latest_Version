import {
    playStart,
    playClick,
    playError,
    playWin,
    playEnd
} from "../utils/audioManager.js";

let score = 0;
let questionCount = 0;
let correctAnswer = 0;
let timeLeft = 0;
let timer = null;
let gameOver = false;
let gameStarted = false;
let difficulty = "easy";
let scoreCallback = null;
let currentContainer = null;

const levels = {
    easy: {
        label: "Easy",
        time: 45,
        questions: 8,
        min: 1,
        max: 10,
        operators: ["+", "-"],
        correctPoints: 10,
        penalty: 2
    },
    normal: {
        label: "Normal",
        time: 35,
        questions: 10,
        min: 2,
        max: 20,
        operators: ["+", "-", "×"],
        correctPoints: 15,
        penalty: 3
    },
    hard: {
        label: "Hard",
        time: 25,
        questions: 12,
        min: 5,
        max: 50,
        operators: ["+", "-", "×"],
        correctPoints: 20,
        penalty: 5
    }
};

export function initGame(container, updateScore) {
    currentContainer = container;
    scoreCallback = updateScore;

    resetValues();
    renderStartScreen();
    updateScoreDisplay();
}

function resetValues() {
    score = 0;
    questionCount = 0;
    correctAnswer = 0;
    timeLeft = levels[difficulty].time;
    gameOver = false;
    gameStarted = false;
    clearInterval(timer);
}

function renderStartScreen() {
    const level = levels[difficulty];

    currentContainer.innerHTML = `
        <div class="game-card math-game">
            <div class="game-title">🧠 Math Challenge</div>

            <p>Choose a difficulty level, then press Start.</p>

            <div class="math-level-box">
                <label for="mathDifficulty">Difficulty</label>
                <select id="mathDifficulty">
                    <option value="easy" ${difficulty === "easy" ? "selected" : ""}>
                        Easy: ${levelText("easy")}
                    </option>
                    <option value="normal" ${difficulty === "normal" ? "selected" : ""}>
                        Normal: ${levelText("normal")}
                    </option>
                    <option value="hard" ${difficulty === "hard" ? "selected" : ""}>
                        Hard: ${levelText("hard")}
                    </option>
                </select>
            </div>

            <div class="math-stats">
                <span>Questions: <strong>${level.questions}</strong></span>
                <span>Time: <strong>${level.time}</strong>s</span>
                <span>Level: <strong>${level.label}</strong></span>
            </div>

            <div class="math-actions">
                <button id="startMathBtn">Start Game</button>
            </div>

            <div class="math-feedback">
                Ready when you are.
            </div>
        </div>
    `;

    currentContainer.querySelector("#mathDifficulty").addEventListener("change", event => {
        difficulty = event.target.value;
        renderStartScreen();
    });

    currentContainer.querySelector("#startMathBtn").addEventListener("click", startGame);
}

function startGame() {
    resetValues();
    gameStarted = true;

    renderGame();
    updateScoreDisplay();
    generateQuestion();
    startTimer();

    playStart();
}

function renderGame() {
    const level = levels[difficulty];

    currentContainer.innerHTML = `
        <div class="game-card math-game">
            <div class="game-title">🧠 Math Challenge</div>

            <div class="math-stats">
                <span>Level: <strong>${level.label}</strong></span>
                <span>Question: <strong id="mathQuestionCount">0/${level.questions}</strong></span>
                <span>Time: <strong id="mathTimer">${level.time}</strong>s</span>
                <span>Score: <strong id="mathScore">0</strong></span>
            </div>

            <div class="math-question" id="mathQuestion">Loading...</div>

            <input 
                type="number" 
                id="mathAnswerInput" 
                placeholder="Enter answer"
                autocomplete="off"
            >

            <div class="math-actions">
                <button id="submitMathBtn">Submit</button>
                <button id="restartMathBtn" class="secondary">Restart</button>
            </div>

            <div class="math-feedback" id="mathFeedback">
                Solve as fast as you can!
            </div>

            <div id="mathResult" class="math-result hidden"></div>
        </div>
    `;

    currentContainer.querySelector("#submitMathBtn").addEventListener("click", checkAnswer);
    currentContainer.querySelector("#restartMathBtn").addEventListener("click", restartGame);

    currentContainer.querySelector("#mathAnswerInput").addEventListener("keydown", event => {
        if (event.key === "Enter") {
            checkAnswer();
        }
    });

    currentContainer.querySelector("#mathAnswerInput").focus();
}

function generateQuestion() {
    const level = levels[difficulty];

    if (questionCount >= level.questions) {
        finishGame(
            true,
            "🏆 You Win!",
            `You completed all ${level.questions} questions. Final score: ${score}.`
        );
        return;
    }

    questionCount++;

    const operator = level.operators[Math.floor(Math.random() * level.operators.length)];

    let num1 = randomNumber(level.min, level.max);
    let num2 = randomNumber(level.min, level.max);

    if (operator === "+") {
        correctAnswer = num1 + num2;
    }

    if (operator === "-") {
        if (num2 > num1) {
            [num1, num2] = [num2, num1];
        }

        correctAnswer = num1 - num2;
    }

    if (operator === "×") {
        num1 = randomNumber(level.min, Math.min(level.max, 12));
        num2 = randomNumber(level.min, Math.min(level.max, 12));
        correctAnswer = num1 * num2;
    }

    currentContainer.querySelector("#mathQuestion").textContent =
        `${num1} ${operator} ${num2} = ?`;

    currentContainer.querySelector("#mathQuestionCount").textContent =
        `${questionCount}/${level.questions}`;

    currentContainer.querySelector("#mathAnswerInput").value = "";
    currentContainer.querySelector("#mathAnswerInput").focus();
}

function checkAnswer() {
    if (gameOver || !gameStarted) return;

    const level = levels[difficulty];
    const input = currentContainer.querySelector("#mathAnswerInput");
    const userAnswer = Number(input.value);

    if (input.value.trim() === "") {
        playError();
        setFeedback("Please enter an answer.", "wrong");
        return;
    }

    if (userAnswer === correctAnswer) {
        const timeBonus = Math.max(1, Math.floor(timeLeft / 5));
        const points = level.correctPoints + timeBonus;

        score += points;
        playClick();

        setFeedback(`Correct! +${points} points`, "correct");
    } else {
        score = Math.max(0, score - level.penalty);
        playError();

        setFeedback(`Wrong! Correct answer was ${correctAnswer}.`, "wrong");
    }

    updateScoreDisplay();

    setTimeout(() => {
        if (!gameOver) {
            generateQuestion();
        }
    }, 600);
}

function startTimer() {
    clearInterval(timer);

    timer = setInterval(() => {
        if (gameOver) {
            clearInterval(timer);
            return;
        }

        timeLeft--;

        const timerEl = currentContainer.querySelector("#mathTimer");

        if (timerEl) {
            timerEl.textContent = timeLeft;
        }

        if (timeLeft <= 0) {
            finishGame(
                false,
                "💀 You Lose!",
                `Time is up. Final score: ${score}.`
            );
        }
    }, 1000);
}

function finishGame(isWin, title, message) {
    if (gameOver) return;

    gameOver = true;
    gameStarted = false;
    clearInterval(timer);

    if (isWin) {
        playWin();
    } else {
        playEnd();
    }

    const input = currentContainer.querySelector("#mathAnswerInput");
    const submitBtn = currentContainer.querySelector("#submitMathBtn");
    const resultBox = currentContainer.querySelector("#mathResult");

    if (input) input.disabled = true;
    if (submitBtn) submitBtn.disabled = true;

    resultBox.classList.remove("hidden");
    resultBox.className = `math-result ${isWin ? "win" : "lose"}`;

    resultBox.innerHTML = `
        <h3>${title}</h3>
        <p>${message}</p>

        <div class="math-result-actions">
            <button id="playAgainMathBtn" class="secondary">Play Again</button>
            <button id="finishMathBtn" class="danger">Stop & Leaderboard</button>
        </div>
    `;

    currentContainer
        .querySelector("#playAgainMathBtn")
        .addEventListener("click", restartGame);

    currentContainer
        .querySelector("#finishMathBtn")
        .addEventListener("click", () => {
            document.getElementById("stopGameBtn")?.click();
        });

    setFeedback(
        isWin ? "Excellent work!" : "Try again and beat your score!",
        isWin ? "correct" : "wrong"
    );

    updateScoreDisplay();
}

function restartGame() {
    resetValues();
    renderStartScreen();
    updateScoreDisplay();
}

function setFeedback(message, type = "") {
    const feedback = currentContainer.querySelector("#mathFeedback");

    if (!feedback) return;

    feedback.textContent = message;
    feedback.className = `math-feedback ${type}`;
}

function updateScoreDisplay() {
    const scoreEl = currentContainer?.querySelector("#mathScore");

    if (scoreEl) {
        scoreEl.textContent = score;
    }

    if (typeof scoreCallback === "function") {
        scoreCallback(score);
    }
}

function levelText(levelName) {
    const level = levels[levelName];

    return `${level.questions} questions, ${level.time}s`;
}

function randomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function stopGame() {
    clearInterval(timer);
    return score;
}