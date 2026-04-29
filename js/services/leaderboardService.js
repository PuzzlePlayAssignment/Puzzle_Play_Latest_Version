import {
    getLeaderboard,
    saveData,
    clearLeaderboard as clearStoredLeaderboard
} from "../core/storage.js";

const LEADERBOARD_KEY = "pph_leaderboard";
const MAX_ENTRIES = 50;

/* ================= SAVE SCORE ================= */

export function addScore(player, game, score) {
    if (!player || !game) return;

    const leaderboard = getLeaderboard();

    const newEntry = {
        id: crypto.randomUUID(),
        player: player.trim(),
        game: formatGameName(game),
        score: Number(score) || 0,
        date: new Date().toLocaleString()
    };

    leaderboard.push(newEntry);

    const sortedLeaderboard = leaderboard
        .sort((a, b) => b.score - a.score)
        .slice(0, MAX_ENTRIES);

    saveData(LEADERBOARD_KEY, sortedLeaderboard);
}

/* ================= GET SCORES ================= */

export function getAllScores() {
    return getLeaderboard().sort((a, b) => b.score - a.score);
}

export function getScoresByGame(gameName) {
    return getAllScores().filter(entry => {
        return entry.game === formatGameName(gameName);
    });
}

export function getTopScores(limit = 10) {
    return getAllScores().slice(0, limit);
}

/* ================= CLEAR SCORES ================= */

export function clearScores() {
    clearStoredLeaderboard();
}

/* ================= STATS ================= */

export function getBestScoreForGame(gameName) {
    const scores = getScoresByGame(gameName);

    if (scores.length === 0) return 0;

    return scores[0].score;
}

export function getPlayerBestScore(playerName, gameName) {
    const scores = getScoresByGame(gameName).filter(entry => {
        return entry.player.toLowerCase() === playerName.toLowerCase();
    });

    if (scores.length === 0) return 0;

    return scores[0].score;
}

/* ================= HELPERS ================= */

export function formatGameName(gameName) {
    const names = {
        guess: "Guess Game",
        math: "Math Challenge",
        memory: "Memory Game",
        pattern: "Pattern Game",
        chess: "Chess Game"
    };

    return names[gameName] || gameName;
}