/* =========================================
   CONSTANTS
========================================= */

export const STORAGE_KEYS = {
    PLAYER: "pph_player",
    THEME: "puzzleplay-theme",
    SOUND: "pph_sound_enabled",
    LEADERBOARD: "pph_leaderboard"
};

export const GAME_KEYS = {
    GUESS: "guess",
    MATH: "math",
    MEMORY: "memory",
    PATTERN: "pattern",
    CHESS: "chess"
};

export const GAME_TITLES = {
    guess: "🎯 Guess Game",
    math: "🧠 Math Challenge",
    memory: "🃏 Memory Game",
    pattern: "🌈 Pattern Game",
    chess: "♟ Chess Game"
};

export const GAME_NAMES = {
    guess: "Guess Game",
    math: "Math Challenge",
    memory: "Memory Game",
    pattern: "Pattern Game",
    chess: "Chess Game"
};

export const SCORE_RULES = {
    GUESS_CORRECT_BONUS: 50,
    GUESS_ATTEMPT_MULTIPLIER: 10,

    MATH_CORRECT: 10,
    MATH_WRONG_PENALTY: 3,

    MEMORY_MATCH: 15,
    MEMORY_MISMATCH_PENALTY: 2,

    PATTERN_CLICK: 5,
    PATTERN_LEVEL_BONUS: 10,

    CHESS_CAPTURE_MULTIPLIER: 1
};

export const LIMITS = {
    MAX_PLAYER_NAME_LENGTH: 15,
    MAX_LEADERBOARD_ENTRIES: 50,
    LEADERBOARD_DISPLAY_LIMIT: 20,

    GUESS_MIN: 1,
    GUESS_MAX: 100,
    GUESS_ATTEMPTS: 7,

    MATH_TIME_LIMIT: 30,
    MATH_MAX_QUESTIONS: 10,

    MEMORY_TIME_LIMIT: 60
};

export const THEMES = {
    LIGHT: "light",
    DARK: "dark"
};