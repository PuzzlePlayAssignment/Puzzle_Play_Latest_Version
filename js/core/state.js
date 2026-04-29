const appState = {
    playerName: null,
    currentGame: null,
    currentScore: 0,
    isGameRunning: false
};

export function getState() {
    return { ...appState };
}

export function setPlayerName(name) {
    appState.playerName = name;
}

export function setCurrentGame(gameName) {
    appState.currentGame = gameName;
}

export function setCurrentScore(score) {
    appState.currentScore = Number(score) || 0;
}

export function setGameRunning(value) {
    appState.isGameRunning = Boolean(value);
}

export function resetGameState() {
    appState.currentGame = null;
    appState.currentScore = 0;
    appState.isGameRunning = false;
}