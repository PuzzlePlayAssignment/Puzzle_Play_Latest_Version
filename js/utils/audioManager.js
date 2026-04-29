/* =========================================
   AUDIO MANAGER
   Sound effects + background music
========================================= */

const SOUND_KEY = "pph_sound_enabled";
const VOLUME_KEY = "pph_audio_volume";
const MUSIC_KEY = "pph_music_enabled";

let soundEnabled = true;
let musicEnabled = true;
let volume = 0.4;

const audioCache = {};
let backgroundMusic = null;

/* ================= INIT ================= */

export function initAudio() {
    const savedSound = localStorage.getItem(SOUND_KEY);
    const savedMusic = localStorage.getItem(MUSIC_KEY);
    const savedVolume = localStorage.getItem(VOLUME_KEY);

    soundEnabled = savedSound !== null ? savedSound === "true" : true;
    musicEnabled = savedMusic !== null ? savedMusic === "true" : true;
    volume = savedVolume !== null ? Number(savedVolume) : 0.4;

    setupBackgroundMusic();
    setupVolumeSlider();
    updateSoundIcon();
}

/* ================= BACKGROUND MUSIC ================= */

function setupBackgroundMusic() {
    backgroundMusic = new Audio("assets/sounds/background.mp3");
    backgroundMusic.loop = true;
    backgroundMusic.volume = volume * 0.45;

    if (musicEnabled && soundEnabled) {
        startBackgroundMusic();
    }
}

export function startBackgroundMusic() {
    if (!backgroundMusic || !soundEnabled || !musicEnabled) return;

    backgroundMusic.play().catch(() => {
        // Browser may block autoplay until user clicks
    });
}

export function stopBackgroundMusic() {
    if (!backgroundMusic) return;

    backgroundMusic.pause();
    backgroundMusic.currentTime = 0;
}

export function pauseBackgroundMusic() {
    if (backgroundMusic) {
        backgroundMusic.pause();
    }
}

export function resumeBackgroundMusic() {
    startBackgroundMusic();
}

/* ================= TOGGLE SOUND ================= */

export function toggleSound() {
    soundEnabled = !soundEnabled;

    localStorage.setItem(SOUND_KEY, soundEnabled);
    updateSoundIcon();

    if (soundEnabled) {
        playClick();
        startBackgroundMusic();
    } else {
        stopAllSounds();
        pauseBackgroundMusic();
    }
}

function updateSoundIcon() {
    const btn = document.getElementById("soundToggle");

    if (!btn) return;

    btn.textContent = soundEnabled ? "🔊" : "🔇";
    btn.title = soundEnabled ? "Sound ON" : "Sound OFF";
}

/* ================= VOLUME ================= */

function setupVolumeSlider() {
    const slider = document.getElementById("volumeSlider");

    if (!slider) return;

    slider.value = volume;

    slider.addEventListener("input", event => {
        setVolume(Number(event.target.value));
    });
}

export function setVolume(value) {
    volume = Math.min(1, Math.max(0, value));

    localStorage.setItem(VOLUME_KEY, volume);

    Object.values(audioCache).forEach(audio => {
        audio.volume = volume;
    });

    if (backgroundMusic) {
        backgroundMusic.volume = volume * 0.45;
    }
}

export function getVolume() {
    return volume;
}

/* ================= SOUND EFFECTS ================= */

export function playClick() {
    playSound("click");
}

export function playButton() {
    playSound("click");
}

export function playSuccess() {
    playSound("success");
}

export function playError() {
    playSound("error");
}

export function playWin() {
    playSound("win");
}

export function playStart() {
    playSound("start");
    startBackgroundMusic();
}

export function playEnd() {
    playSound("end");
}

/* ================= CORE SOUND PLAYER ================= */

function playSound(type) {
    if (!soundEnabled) return;

    const src = getSoundFile(type);

    try {
        let audio = audioCache[type];

        if (!audio) {
            audio = new Audio(src);
            audio.volume = volume;
            audioCache[type] = audio;
        }

        audio.currentTime = 0;
        audio.play().catch(() => {});
    } catch (error) {
        console.warn(`Audio failed: ${type}`, error);
    }
}

function stopAllSounds() {
    Object.values(audioCache).forEach(audio => {
        audio.pause();
        audio.currentTime = 0;
    });
}

/* ================= FILE MAP ================= */

function getSoundFile(type) {
    const sounds = {
        click: "assets/sounds/click.mp3",
        success: "assets/sounds/success.mp3",
        error: "assets/sounds/error.mp3",
        win: "assets/sounds/win.mp3",
        start: "assets/sounds/start.mp3",
        end: "assets/sounds/lose.mp3"
    };

    return sounds[type] || sounds.click;
}