/* =========================================
   HELPERS
========================================= */

/* ================= RANDOM ================= */

export function randomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function randomItem(array) {
    if (!Array.isArray(array) || array.length === 0) return null;

    return array[Math.floor(Math.random() * array.length)];
}

export function shuffle(array) {
    return [...array]
        .map(value => ({ value, sort: Math.random() }))
        .sort((a, b) => a.sort - b.sort)
        .map(item => item.value);
}

/* ================= DOM ================= */

export function getElement(selector) {
    return document.querySelector(selector);
}

export function getElements(selector) {
    return document.querySelectorAll(selector);
}

export function showElement(element) {
    if (element) {
        element.classList.remove("hidden");
    }
}

export function hideElement(element) {
    if (element) {
        element.classList.add("hidden");
    }
}

export function setText(selector, text) {
    const element = getElement(selector);

    if (element) {
        element.textContent = text;
    }
}

export function clearHTML(selector) {
    const element = getElement(selector);

    if (element) {
        element.innerHTML = "";
    }
}

/* ================= VALIDATION ================= */

export function isValidPlayerName(name) {
    return typeof name === "string" && name.trim().length > 0;
}

export function cleanPlayerName(name, maxLength = 15) {
    return String(name)
        .trim()
        .slice(0, maxLength);
}

/* ================= SECURITY ================= */

export function escapeHTML(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

/* ================= FORMAT ================= */

export function capitalize(word) {
    if (!word) return "";

    return word.charAt(0).toUpperCase() + word.slice(1);
}

export function formatDate(date = new Date()) {
    return new Date(date).toLocaleString();
}

export function formatGameName(gameName) {
    const names = {
        guess: "Guess Game",
        math: "Math Challenge",
        memory: "Memory Game",
        pattern: "Pattern Game",
        chess: "Chess Game"
    };

    return names[gameName] || capitalize(gameName);
}

/* ================= SCORE ================= */

export function clampScore(score) {
    return Math.max(0, Number(score) || 0);
}