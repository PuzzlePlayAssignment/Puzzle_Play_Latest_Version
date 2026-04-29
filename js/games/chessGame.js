import {
    playStart,
    playClick,
    playError,
    playWin,
    playEnd
} from "../utils/audioManager.js";

let board = [];
let selected = null;
let currentPlayer = "white";
let gameMode = "pvp";
let aiDifficulty = "easy";
let score = 0;
let gameOver = false;
let gameStarted = false;
let scoreCallback = null;
let currentContainer = null;

const depthMap = {
    easy: 1,
    normal: 2,
    hard: 3,
    insane: 4
};

const pieceValue = {
    p: 10,
    n: 30,
    b: 30,
    r: 50,
    q: 90,
    k: 900
};

const pieces = {
    r: "♜", n: "♞", b: "♝", q: "♛", k: "♚", p: "♟",
    R: "♖", N: "♘", B: "♗", Q: "♕", K: "♔", P: "♙"
};

export function initGame(container, updateScore) {
    currentContainer = container;
    scoreCallback = updateScore;

    resetGame();
    renderStartScreen();
    updateScoreDisplay();
}

function resetGame() {
    board = [
        ["r", "n", "b", "q", "k", "b", "n", "r"],
        ["p", "p", "p", "p", "p", "p", "p", "p"],
        ["", "", "", "", "", "", "", ""],
        ["", "", "", "", "", "", "", ""],
        ["", "", "", "", "", "", "", ""],
        ["", "", "", "", "", "", "", ""],
        ["P", "P", "P", "P", "P", "P", "P", "P"],
        ["R", "N", "B", "Q", "K", "B", "N", "R"]
    ];

    selected = null;
    currentPlayer = "white";
    score = 0;
    gameOver = false;
    gameStarted = false;
}

function renderStartScreen() {
    currentContainer.innerHTML = `
        <div class="game-card chess-container">
            <div class="game-title">♟️ Chess Battle</div>

            <p>Choose mode and press Start.</p>

            <div class="chess-controls">
                <div class="control-group">
                    <label for="mode">Mode</label>
                    <select id="mode">
                        <option value="pvp" ${gameMode === "pvp" ? "selected" : ""}>Player vs Player</option>
                        <option value="ai" ${gameMode === "ai" ? "selected" : ""}>Player vs AI</option>
                    </select>
                </div>

                <div class="control-group" id="difficultyGroup">
                    <label for="difficulty">AI Difficulty</label>
                    <select id="difficulty">
                        <option value="easy" ${aiDifficulty === "easy" ? "selected" : ""}>Easy</option>
                        <option value="normal" ${aiDifficulty === "normal" ? "selected" : ""}>Normal</option>
                        <option value="hard" ${aiDifficulty === "hard" ? "selected" : ""}>Hard</option>
                        <option value="insane" ${aiDifficulty === "insane" ? "selected" : ""}>Insane</option>
                    </select>
                </div>
            </div>

            <div class="chess-actions">
                <button id="startChessBtn">Start Game</button>
            </div>

            <div class="chess-status">Ready to play.</div>
        </div>
    `;

    currentContainer.querySelector("#mode").addEventListener("change", event => {
        gameMode = event.target.value;
        updateDifficultyControl();
    });

    currentContainer.querySelector("#difficulty").addEventListener("change", event => {
        aiDifficulty = event.target.value;
    });

    currentContainer.querySelector("#startChessBtn").addEventListener("click", startGame);

    updateDifficultyControl();
}

function startGame() {
    resetGame();
    gameStarted = true;

    renderGame();
    renderBoard();
    updateScoreDisplay();
    updateStatus();

    playStart();
}

function renderGame() {
    currentContainer.innerHTML = `
        <div class="game-card chess-container">
            <div class="game-title">♟️ Chess Battle</div>

            <div class="chess-controls">
                <div class="control-group">
                    <label>Mode</label>
                    <select id="mode">
                        <option value="pvp" ${gameMode === "pvp" ? "selected" : ""}>Player vs Player</option>
                        <option value="ai" ${gameMode === "ai" ? "selected" : ""}>Player vs AI</option>
                    </select>
                </div>

                <div class="control-group" id="difficultyGroup">
                    <label>AI Difficulty</label>
                    <select id="difficulty">
                        <option value="easy" ${aiDifficulty === "easy" ? "selected" : ""}>Easy</option>
                        <option value="normal" ${aiDifficulty === "normal" ? "selected" : ""}>Normal</option>
                        <option value="hard" ${aiDifficulty === "hard" ? "selected" : ""}>Hard</option>
                        <option value="insane" ${aiDifficulty === "insane" ? "selected" : ""}>Insane</option>
                    </select>
                </div>

                <button id="restartChessBtn" class="secondary">Restart</button>
            </div>

            <div class="game-score">
                Score: <span id="score">0</span>
            </div>

            <div class="chess-board-wrapper">
                <div class="chess-board" id="board"></div>
            </div>

            <div class="chess-status" id="status">White's Turn</div>

            <div id="chessResult" class="chess-result hidden"></div>
        </div>
    `;

    currentContainer.querySelector("#mode").addEventListener("change", event => {
        gameMode = event.target.value;
        restartGame();
    });

    currentContainer.querySelector("#difficulty").addEventListener("change", event => {
        aiDifficulty = event.target.value;
    });

    currentContainer.querySelector("#restartChessBtn").addEventListener("click", restartGame);

    updateDifficultyControl();
}

function restartGame() {
    resetGame();
    gameStarted = true;

    renderGame();
    renderBoard();
    updateScoreDisplay();
    updateStatus();

    playStart();
}

function updateDifficultyControl() {
    const difficulty = currentContainer?.querySelector("#difficulty");
    const difficultyGroup = currentContainer?.querySelector("#difficultyGroup");

    if (!difficulty || !difficultyGroup) return;

    const isAI = gameMode === "ai";

    difficulty.disabled = !isAI;
    difficultyGroup.classList.toggle("disabled", !isAI);
}

function renderBoard() {
    const boardEl = currentContainer.querySelector("#board");
    boardEl.innerHTML = "";
    boardEl.classList.toggle("game-over", gameOver);

    const checkedKing = getKingPosition(board, currentPlayer);

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const square = document.createElement("div");
            const piece = board[row][col];

            square.className = `chess-square ${(row + col) % 2 === 0 ? "light" : "dark"}`;
            square.dataset.row = row;
            square.dataset.col = col;

            if (selected && selected.row === row && selected.col === col) {
                square.classList.add("selected");
            }

            if (
                checkedKing &&
                checkedKing.row === row &&
                checkedKing.col === col &&
                isKingInCheck(board, currentPlayer)
            ) {
                square.classList.add("in-check");
            }

            if (piece) {
                const pieceColour = isWhite(piece) ? "white-piece" : "black-piece";
                square.innerHTML = `<span class="chess-piece ${pieceColour}">${pieces[piece]}</span>`;
            }

            square.addEventListener("click", () => handleClick(row, col));
            boardEl.appendChild(square);
        }
    }
}

function handleClick(row, col) {
    if (gameOver || !gameStarted) return;
    if (gameMode === "ai" && currentPlayer === "black") return;

    const piece = board[row][col];

    if (selected) {
        const legalMoves = getLegalMoves(board, selected.row, selected.col);
        const move = legalMoves.find(m => m.row === row && m.col === col);

        if (move) {
            playClick();
            makeMove(selected.row, selected.col, row, col);
            selected = null;
            renderBoard();
            checkGameState();

            if (!gameOver && gameMode === "ai" && currentPlayer === "black") {
                updateStatus("AI is thinking...");
                setTimeout(makeAiMove, 450);
            }

            return;
        }

        selected = null;
        playError();
        renderBoard();
        return;
    }

    if (!piece) return;

    if (getPiecePlayer(piece) !== currentPlayer) {
        playError();
        return;
    }

    selected = { row, col };
    playClick();
    renderBoard();
    highlightMoves(getLegalMoves(board, row, col));
}

function makeAiMove() {
    if (gameOver) return;

    const move = getBestMove(board, depthMap[aiDifficulty]);

    if (!move) {
        checkGameState();
        return;
    }

    makeMove(move.fr, move.fc, move.tr, move.tc);
    renderBoard();
    checkGameState();
}

function makeMove(fr, fc, tr, tc) {
    const movingPiece = board[fr][fc];
    const targetPiece = board[tr][tc];

    if (targetPiece) {
        score += calculateCaptureScore(targetPiece);
    }

    board[tr][tc] = movingPiece;
    board[fr][fc] = "";

    if (movingPiece === "P" && tr === 0) board[tr][tc] = "Q";
    if (movingPiece === "p" && tr === 7) board[tr][tc] = "q";

    currentPlayer = currentPlayer === "white" ? "black" : "white";
    updateScoreDisplay();
}

function checkGameState() {
    const inCheck = isKingInCheck(board, currentPlayer);
    const legalMoves = getAllLegalMoves(board, currentPlayer);

    if (legalMoves.length === 0 && inCheck) {
        const winner = currentPlayer === "white" ? "Black" : "White";
        const playerWins = gameMode === "ai" ? winner === "White" : true;

        finishGame(
            playerWins,
            `🏆 Checkmate! ${winner} Wins!`,
            `${winner} wins by checkmate. Final score: ${score}.`
        );
        return;
    }

    if (legalMoves.length === 0 && !inCheck) {
        finishGame(
            false,
            "🤝 Stalemate!",
            `No legal moves available. Final score: ${score}.`
        );
        return;
    }

    updateStatus(inCheck ? `${capitalize(currentPlayer)} is in check!` : null);
}

function finishGame(isWin, title, message) {
    if (gameOver) return;

    gameOver = true;
    selected = null;

    if (isWin) {
        playWin();
    } else {
        playEnd();
    }

    updateStatus(message);
    renderBoard();

    const resultBox = currentContainer.querySelector("#chessResult");

    resultBox.classList.remove("hidden");
    resultBox.className = `chess-result ${isWin ? "win" : "lose"}`;

    resultBox.innerHTML = `
        <h3>${title}</h3>
        <p>${message}</p>

        <div class="chess-result-actions">
            <button id="playAgainChessBtn" class="secondary">Play Again</button>
            <button id="finishChessBtn" class="danger">Stop & Leaderboard</button>
        </div>
    `;

    currentContainer.querySelector("#playAgainChessBtn").addEventListener("click", restartGame);

    currentContainer.querySelector("#finishChessBtn").addEventListener("click", () => {
        document.getElementById("stopGameBtn")?.click();
    });
}

function getLegalMoves(position, row, col) {
    const piece = position[row][col];
    if (!piece) return [];

    const player = getPiecePlayer(piece);
    const pseudoMoves = getPseudoMoves(position, row, col);

    return pseudoMoves.filter(move => {
        const copy = simulateMove(position, {
            fr: row,
            fc: col,
            tr: move.row,
            tc: move.col
        });

        return !isKingInCheck(copy, player);
    });
}

function getAllLegalMoves(position, player) {
    const moves = [];

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = position[row][col];

            if (!piece || getPiecePlayer(piece) !== player) continue;

            getLegalMoves(position, row, col).forEach(move => {
                moves.push({
                    fr: row,
                    fc: col,
                    tr: move.row,
                    tc: move.col
                });
            });
        }
    }

    return moves;
}

function isKingInCheck(position, player) {
    const king = getKingPosition(position, player);
    if (!king) return true;

    const enemy = player === "white" ? "black" : "white";

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = position[row][col];

            if (!piece || getPiecePlayer(piece) !== enemy) continue;

            const moves = getPseudoMoves(position, row, col, true);

            if (moves.some(move => move.row === king.row && move.col === king.col)) {
                return true;
            }
        }
    }

    return false;
}

function getKingPosition(position, player) {
    const kingPiece = player === "white" ? "K" : "k";

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            if (position[row][col] === kingPiece) {
                return { row, col };
            }
        }
    }

    return null;
}

function getBestMove(position, depth) {
    let bestScore = -Infinity;
    let bestMove = null;

    const moves = getAllLegalMoves(position, "black");

    for (const move of moves) {
        const newBoard = simulateMove(position, move);
        const moveScore = minimax(newBoard, depth - 1, false);

        if (moveScore > bestScore) {
            bestScore = moveScore;
            bestMove = move;
        }
    }

    return bestMove;
}

function minimax(position, depth, maximizing) {
    if (depth <= 0) return evaluate(position);

    const player = maximizing ? "black" : "white";
    const moves = getAllLegalMoves(position, player);

    if (moves.length === 0) {
        if (isKingInCheck(position, player)) {
            return maximizing ? -9999 : 9999;
        }

        return evaluate(position);
    }

    if (maximizing) {
        let maxEval = -Infinity;

        for (const move of moves) {
            maxEval = Math.max(
                maxEval,
                minimax(simulateMove(position, move), depth - 1, false)
            );
        }

        return maxEval;
    }

    let minEval = Infinity;

    for (const move of moves) {
        minEval = Math.min(
            minEval,
            minimax(simulateMove(position, move), depth - 1, true)
        );
    }

    return minEval;
}

function evaluate(position) {
    let total = 0;

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = position[row][col];

            if (!piece) continue;

            const value = pieceValue[piece.toLowerCase()] || 0;
            total += isWhite(piece) ? -value : value;
        }
    }

    return total;
}

function simulateMove(position, move) {
    const copy = position.map(row => [...row]);

    copy[move.tr][move.tc] = copy[move.fr][move.fc];
    copy[move.fr][move.fc] = "";

    return copy;
}

function getPseudoMoves(position, row, col, forAttack = false) {
    const piece = position[row][col];
    if (!piece) return [];

    const whitePiece = isWhite(piece);
    const type = piece.toLowerCase();
    const moves = [];

    const inside = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;

    const canMoveTo = (r, c) => {
        if (!inside(r, c)) return false;
        if (!position[r][c]) return true;
        return whitePiece !== isWhite(position[r][c]);
    };

    const addLinearMoves = directions => {
        for (const [dr, dc] of directions) {
            let r = row + dr;
            let c = col + dc;

            while (inside(r, c)) {
                if (!position[r][c]) {
                    moves.push({ row: r, col: c });
                } else {
                    if (whitePiece !== isWhite(position[r][c])) {
                        moves.push({ row: r, col: c });
                    }
                    break;
                }

                r += dr;
                c += dc;
            }
        }
    };

    switch (type) {
        case "p": {
            const dir = whitePiece ? -1 : 1;

            if (forAttack) {
                [[dir, -1], [dir, 1]].forEach(([dr, dc]) => {
                    const r = row + dr;
                    const c = col + dc;
                    if (inside(r, c)) moves.push({ row: r, col: c });
                });
                break;
            }

            if (inside(row + dir, col) && !position[row + dir][col]) {
                moves.push({ row: row + dir, col });

                const startRow = whitePiece ? 6 : 1;
                if (
                    row === startRow &&
                    inside(row + 2 * dir, col) &&
                    !position[row + 2 * dir][col]
                ) {
                    moves.push({ row: row + 2 * dir, col });
                }
            }

            [[dir, -1], [dir, 1]].forEach(([dr, dc]) => {
                const r = row + dr;
                const c = col + dc;

                if (
                    inside(r, c) &&
                    position[r][c] &&
                    whitePiece !== isWhite(position[r][c])
                ) {
                    moves.push({ row: r, col: c });
                }
            });
            break;
        }

        case "r":
            addLinearMoves([[1, 0], [-1, 0], [0, 1], [0, -1]]);
            break;

        case "b":
            addLinearMoves([[1, 1], [1, -1], [-1, 1], [-1, -1]]);
            break;

        case "q":
            addLinearMoves([
                [1, 0], [-1, 0], [0, 1], [0, -1],
                [1, 1], [1, -1], [-1, 1], [-1, -1]
            ]);
            break;

        case "n":
            [
                [2, 1], [2, -1], [-2, 1], [-2, -1],
                [1, 2], [1, -2], [-1, 2], [-1, -2]
            ].forEach(([dr, dc]) => {
                const r = row + dr;
                const c = col + dc;
                if (canMoveTo(r, c)) moves.push({ row: r, col: c });
            });
            break;

        case "k":
            [
                [1, 0], [-1, 0], [0, 1], [0, -1],
                [1, 1], [1, -1], [-1, 1], [-1, -1]
            ].forEach(([dr, dc]) => {
                const r = row + dr;
                const c = col + dc;
                if (canMoveTo(r, c)) moves.push({ row: r, col: c });
            });
            break;
    }

    return moves;
}

function calculateCaptureScore(piece) {
    const value = pieceValue[piece.toLowerCase()] || 0;
    return currentPlayer === "white" ? value : gameMode === "pvp" ? value : -Math.floor(value / 2);
}

function updateScoreDisplay() {
    const scoreEl = currentContainer?.querySelector("#score");

    if (scoreEl) {
        scoreEl.textContent = score;
    }

    if (typeof scoreCallback === "function") {
        scoreCallback(score);
    }
}

function updateStatus(customText = null) {
    const status = currentContainer?.querySelector("#status");

    if (!status) return;

    status.textContent = customText || `${capitalize(currentPlayer)}'s Turn`;
}

function highlightMoves(moves) {
    const squares = currentContainer.querySelectorAll(".chess-square");

    squares.forEach(square => {
        const row = Number(square.dataset.row);
        const col = Number(square.dataset.col);

        if (moves.some(move => move.row === row && move.col === col)) {
            square.classList.add("highlight");
        }
    });
}

function isWhite(piece) {
    return piece === piece.toUpperCase();
}

function getPiecePlayer(piece) {
    return isWhite(piece) ? "white" : "black";
}

function capitalize(word) {
    return word.charAt(0).toUpperCase() + word.slice(1);
}

export function stopGame() {
    return score;
}
