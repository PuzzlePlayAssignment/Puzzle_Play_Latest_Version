/* =========================================
   THEME.JS
   Light / dark mode with localStorage
========================================= */

import { STORAGE_KEYS, THEMES } from "./constants.js";

let currentTheme = THEMES.LIGHT;

export function initTheme() {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);

    currentTheme = savedTheme === THEMES.DARK ? THEMES.DARK : THEMES.LIGHT;

    applyTheme(currentTheme);
    updateThemeButton();
}

export function toggleTheme() {
    currentTheme = currentTheme === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK;

    applyTheme(currentTheme);
    localStorage.setItem(STORAGE_KEYS.THEME, currentTheme);
    updateThemeButton();
}

export function getCurrentTheme() {
    return currentTheme;
}

function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
}

function updateThemeButton() {
    const themeToggle = document.getElementById("themeToggle");

    if (!themeToggle) return;

    themeToggle.textContent = currentTheme === THEMES.DARK ? "☀️" : "🌙";
    themeToggle.title =
        currentTheme === THEMES.DARK
            ? "Switch to Light Mode"
            : "Switch to Dark Mode";

    themeToggle.onclick = toggleTheme;
}