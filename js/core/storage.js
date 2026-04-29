const STORAGE_KEYS = {
    PLAYER: "pph_player",
    THEME: "puzzleplay-theme",
    LEADERBOARD: "pph_leaderboard"
};

const MAX_LEADERBOARD_ENTRIES = 50;

export function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

export function loadData(key, fallback = null) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : fallback;
    } catch (error) {
        console.warn(`Storage error for key: ${key}`);
        localStorage.removeItem(key);
        return fallback;
    }
}

/* ================= PLAYER ================= */

export function savePlayerName(name) {
    if (!name || typeof name !== "string") return;

    const cleanName = name.trim();

    if (cleanName.length === 0) return;

    localStorage.setItem(STORAGE_KEYS.PLAYER, cleanName);
}

export function getPlayerName() {
    return localStorage.getItem(STORAGE_KEYS.PLAYER);
}

export function removePlayerName() {
    localStorage.removeItem(STORAGE_KEYS.PLAYER);
}

/* ================= THEME ================= */

export function saveTheme(theme) {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
}

export function getTheme() {
    return localStorage.getItem(STORAGE_KEYS.THEME) || "light";
}

/* ================= LEADERBOARD ================= */

export function getLeaderboard() {
    return loadData(STORAGE_KEYS.LEADERBOARD, []);
}

export function saveScore(player, game, score) {
    if (!player || !game) return;

    const leaderboard = getLeaderboard();

    const entry = {
        player: player.trim(),
        game: formatGameName(game),
        score: Number(score) || 0,
        date: new Date().toLocaleString()
    };

    leaderboard.push(entry);
    leaderboard.sort((a, b) => b.score - a.score);

    saveData(
        STORAGE_KEYS.LEADERBOARD,
        leaderboard.slice(0, MAX_LEADERBOARD_ENTRIES)
    );
}

export function clearLeaderboard() {
    localStorage.removeItem(STORAGE_KEYS.LEADERBOARD);
}

export function getLeaderboardByGame(gameName) {
    return getLeaderboard().filter(entry => entry.game === formatGameName(gameName));
}

export function getTopPlayers(limit = 5) {
    return getLeaderboard().slice(0, limit);
}

function formatGameName(gameName) {
    const names = {
        guess: "Guess Game",
        math: "Math Challenge",
        memory: "Memory Game",
        pattern: "Pattern Game",
        chess: "Chess Game"
    };

    return names[gameName] || gameName;
}